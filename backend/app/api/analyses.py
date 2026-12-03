from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.analytics.engine import build_analysis
from app.api.dependencies import get_current_user
from app.core.database import get_db
from app.models import Analysis, Dataset, User
from app.schemas.analysis import AnalysisRequest, AnalysisResponse
from app.services.datasets import load_dataset_frame

router = APIRouter(prefix="/analyses", tags=["analysis"])


def _get_analysis(db: Session, user: User, analysis_id: UUID) -> Analysis:
    analysis = db.scalar(
        select(Analysis).where(
            Analysis.id == analysis_id,
            Analysis.organization_id == user.organization_id,
        )
    )
    if analysis is None:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return analysis


@router.post("", response_model=AnalysisResponse, status_code=status.HTTP_201_CREATED)
def create_analysis(
    payload: AnalysisRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Analysis:
    dataset = db.scalar(
        select(Dataset).where(
            Dataset.id == payload.dataset_id,
            Dataset.organization_id == user.organization_id,
        )
    )
    if dataset is None:
        raise HTTPException(status_code=404, detail="Dataset not found")

    frame = load_dataset_frame(dataset)
    if dataset.column_mapping:
        frame = frame.rename(columns=dataset.column_mapping)
    result = build_analysis(frame)
    analysis = Analysis(
        organization_id=user.organization_id,
        dataset_id=dataset.id,
        created_by_id=user.id,
        name=payload.name.strip(),
        result=result,
    )
    db.add(analysis)
    db.commit()
    db.refresh(analysis)
    return analysis


@router.get("", response_model=list[AnalysisResponse])
def list_analyses(
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[Analysis]:
    return list(
        db.scalars(
            select(Analysis)
            .where(Analysis.organization_id == user.organization_id)
            .order_by(Analysis.created_at.desc())
            .limit(limit)
            .offset(offset)
        )
    )


@router.get("/{analysis_id}", response_model=AnalysisResponse)
def get_analysis(
    analysis_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Analysis:
    return _get_analysis(db, user, analysis_id)


@router.delete("/{analysis_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_analysis(
    analysis_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> None:
    analysis = _get_analysis(db, user, analysis_id)
    db.delete(analysis)
    db.commit()
