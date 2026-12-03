import logging
from pathlib import Path
from uuid import UUID

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.core.database import get_db
from app.models import Dataset, User
from app.schemas.datasets import ColumnMappingRequest, DatasetPreview, DatasetResponse
from app.services.datasets import (
    load_dataset_frame,
    persist_upload,
    preview_dataset,
    profile_dataframe,
    read_upload,
    remove_upload,
)

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/datasets", tags=["datasets"])


def _get_dataset(db: Session, user: User, dataset_id: UUID) -> Dataset:
    dataset = db.scalar(
        select(Dataset).where(
            Dataset.id == dataset_id,
            Dataset.organization_id == user.organization_id,
        )
    )
    if dataset is None:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return dataset


@router.post("", response_model=DatasetResponse, status_code=status.HTTP_201_CREATED)
async def upload_dataset(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Dataset:
    contents, original_filename, extension, frame = await read_upload(file)
    storage_name = persist_upload(contents, extension)
    dataset = Dataset(
        organization_id=user.organization_id,
        created_by_id=user.id,
        original_filename=original_filename,
        storage_name=storage_name,
        file_size=len(contents),
        file_type=extension,
        row_count=len(frame),
        column_count=len(frame.columns),
        profile=profile_dataframe(frame),
        column_mapping={},
    )
    db.add(dataset)
    try:
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        try:
            remove_upload(storage_name)
        except OSError:
            logger.exception("Could not remove file after a failed dataset insert")
        raise
    db.refresh(dataset)
    return dataset


@router.get("", response_model=list[DatasetResponse])
def list_datasets(
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[Dataset]:
    return list(
        db.scalars(
            select(Dataset)
            .where(Dataset.organization_id == user.organization_id)
            .order_by(Dataset.created_at.desc())
            .limit(limit)
            .offset(offset)
        )
    )


@router.get("/{dataset_id}", response_model=DatasetResponse)
def get_dataset(
    dataset_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Dataset:
    return _get_dataset(db, user, dataset_id)


@router.get("/{dataset_id}/preview", response_model=DatasetPreview)
def get_dataset_preview(
    dataset_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> dict:
    return preview_dataset(_get_dataset(db, user, dataset_id))


@router.get("/{dataset_id}/profile", response_model=DatasetResponse)
def get_dataset_profile(
    dataset_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Dataset:
    return _get_dataset(db, user, dataset_id)


@router.patch("/{dataset_id}/mapping", response_model=DatasetResponse)
def update_column_mapping(
    dataset_id: UUID,
    payload: ColumnMappingRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Dataset:
    dataset = _get_dataset(db, user, dataset_id)
    available_columns = {column["name"] for column in dataset.profile["columns"]}
    invalid_columns = set(payload.column_mapping) - available_columns
    if invalid_columns:
        raise HTTPException(
            status_code=422,
            detail=f"Unknown source columns: {', '.join(sorted(invalid_columns))}",
        )
    mapping = {
        source.strip(): target.strip()
        for source, target in payload.column_mapping.items()
        if source.strip() and target.strip()
    }
    mapped_columns = [mapping.get(column, column) for column in available_columns]
    if len(set(mapped_columns)) != len(mapped_columns):
        raise HTTPException(
            status_code=422,
            detail="Mapped column names must be unique",
        )
    dataset.column_mapping = mapping
    db.commit()
    db.refresh(dataset)
    return dataset


@router.delete("/{dataset_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_dataset(
    dataset_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> None:
    dataset = _get_dataset(db, user, dataset_id)
    storage_name = dataset.storage_name
    db.delete(dataset)
    db.commit()
    try:
        remove_upload(storage_name)
    except OSError as exc:
        logger.exception("Could not remove deleted dataset file %s", storage_name)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Dataset was removed, but its stored file could not be cleaned up",
        ) from exc


@router.get("/{dataset_id}/download")
def download_dataset(
    dataset_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    from fastapi.responses import FileResponse

    dataset = _get_dataset(db, user, dataset_id)
    path = Path(settings.UPLOAD_DIR) / dataset.storage_name
    if not path.is_file():
        raise HTTPException(status_code=410, detail="The stored dataset file is unavailable")
    return FileResponse(
        path,
        filename=dataset.original_filename,
        media_type="text/csv" if dataset.file_type == ".csv" else "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    )
