import io
import json
import math
import os
import re
import uuid
from pathlib import Path
from typing import Any
from zipfile import BadZipFile, ZipFile

import numpy as np
import pandas as pd
from fastapi import HTTPException, UploadFile, status
from openpyxl.utils.exceptions import InvalidFileException

from app.core.config import settings
from app.models import Dataset

ALLOWED_EXTENSIONS = {".csv", ".xlsx"}
MAX_PREVIEW_ROWS = 25
MAX_DATASET_COLUMNS = 300


def _safe_filename(filename: str) -> str:
    basename = filename.replace("\\", "/").split("/")[-1]
    sanitized = re.sub(r"[\x00-\x1f\x7f]", "", basename).strip()
    return sanitized[:255] or "dataset"


def _python_value(value: Any) -> Any:
    if value is None or pd.isna(value):
        return None
    if isinstance(value, pd.Timestamp):
        return value.isoformat()
    if isinstance(value, np.generic):
        value = value.item()
    if isinstance(value, float) and not math.isfinite(value):
        return None
    if isinstance(value, (str, int, float, bool)):
        return value
    return str(value)


def coerce_datetime_columns(frame: pd.DataFrame) -> pd.DataFrame:
    for column in frame.columns:
        name = str(column).lower()
        if not any(token in name for token in ("date", "time", "timestamp")):
            continue
        series = frame[column]
        non_null_count = int(series.notna().sum())
        if non_null_count == 0 or pd.api.types.is_numeric_dtype(series):
            continue
        try:
            parsed = pd.to_datetime(series, errors="coerce", format="mixed", utc=True)
        except (TypeError, ValueError):
            continue
        if int(parsed.notna().sum()) / non_null_count >= 0.8:
            frame[column] = parsed
    return frame


def _read_frame(contents: bytes, extension: str, *, preview: bool = False) -> pd.DataFrame:
    row_limit = MAX_PREVIEW_ROWS if preview else settings.MAX_DATASET_ROWS + 1
    try:
        if extension == ".csv":
            frame = pd.read_csv(io.BytesIO(contents), encoding="utf-8-sig", nrows=row_limit)
        else:
            with ZipFile(io.BytesIO(contents)) as workbook:
                total_uncompressed_size = sum(item.file_size for item in workbook.infolist())
                if total_uncompressed_size > 250_000_000:
                    raise HTTPException(
                        status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                        detail="The uncompressed XLSX workbook is too large to process",
                    )
            frame = pd.read_excel(
                io.BytesIO(contents),
                engine="openpyxl",
                nrows=row_limit,
            )
    except (
        UnicodeDecodeError,
        pd.errors.ParserError,
        ValueError,
        BadZipFile,
        InvalidFileException,
        OSError,
    ) as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="The file could not be read as a valid CSV or XLSX dataset",
        ) from exc
    if frame.empty or len(frame.columns) == 0:
        raise HTTPException(
            status_code=400,
            detail="The dataset must contain a header and at least one data row",
        )
    coerce_datetime_columns(frame)
    if not preview and len(frame) > settings.MAX_DATASET_ROWS:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Datasets are limited to {settings.MAX_DATASET_ROWS} rows",
        )
    if len(frame.columns) > MAX_DATASET_COLUMNS:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Datasets are limited to {MAX_DATASET_COLUMNS} columns",
        )
    return frame


def _profile(frame: pd.DataFrame) -> dict[str, Any]:
    columns = []
    for column in frame.columns:
        series = frame[column]
        kind = (
            "numeric"
            if pd.api.types.is_numeric_dtype(series)
            else "datetime"
            if pd.api.types.is_datetime64_any_dtype(series)
            else "categorical"
        )
        item: dict[str, Any] = {
            "name": str(column),
            "type": kind,
            "missing": int(series.isna().sum()),
            "missing_percent": round(float(series.isna().mean() * 100), 2),
            "unique": int(series.nunique(dropna=True)),
        }
        if kind == "numeric":
            numeric = pd.to_numeric(series, errors="coerce").dropna()
            if not numeric.empty:
                item["summary"] = {
                    "min": _python_value(numeric.min()),
                    "max": _python_value(numeric.max()),
                    "mean": _python_value(numeric.mean()),
                    "median": _python_value(numeric.median()),
                }
        else:
            counts = series.dropna().astype(str).value_counts().head(5)
            item["top_values"] = [
                {"value": str(value), "count": int(count)}
                for value, count in counts.items()
            ]
        columns.append(item)
    return {
        "row_count": int(len(frame)),
        "column_count": int(len(frame.columns)),
        "columns": columns,
    }


async def read_upload(file: UploadFile) -> tuple[bytes, str, str, pd.DataFrame]:
    original_filename = _safe_filename(file.filename or "")
    extension = Path(original_filename).suffix.lower()
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=415, detail="Only CSV and XLSX files are supported")
    contents = await file.read(settings.MAX_UPLOAD_BYTES + 1)
    if not contents:
        raise HTTPException(status_code=400, detail="The uploaded file is empty")
    if len(contents) > settings.MAX_UPLOAD_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Files are limited to {settings.MAX_UPLOAD_BYTES // 1_000_000} MB",
        )
    frame = _read_frame(contents, extension)
    return contents, original_filename, extension, frame


def persist_upload(contents: bytes, extension: str) -> str:
    directory = Path(settings.UPLOAD_DIR)
    directory.mkdir(parents=True, exist_ok=True)
    storage_name = f"{uuid.uuid4().hex}{extension}"
    destination = directory / storage_name
    temporary = directory / f".{storage_name}.tmp"
    try:
        temporary.write_bytes(contents)
        os.replace(temporary, destination)
    except OSError:
        temporary.unlink(missing_ok=True)
        raise
    return storage_name


def remove_upload(storage_name: str) -> None:
    path = Path(settings.UPLOAD_DIR) / storage_name
    path.unlink(missing_ok=True)


def load_dataset_frame(dataset: Dataset, *, preview: bool = False) -> pd.DataFrame:
    path = Path(settings.UPLOAD_DIR) / dataset.storage_name
    try:
        contents = path.read_bytes()
    except OSError as exc:
        raise HTTPException(status_code=410, detail="The stored dataset file is unavailable") from exc
    return _read_frame(contents, dataset.file_type, preview=preview)


def preview_dataset(dataset: Dataset) -> dict[str, Any]:
    frame = load_dataset_frame(dataset, preview=True)
    rows = [
        {str(key): _python_value(value) for key, value in row.items()}
        for row in frame.to_dict(orient="records")
    ]
    return {
        "columns": [str(column) for column in frame.columns],
        "rows": rows,
        "row_count": dataset.row_count,
    }


def profile_dataframe(frame: pd.DataFrame) -> dict[str, Any]:
    return _profile(frame)
