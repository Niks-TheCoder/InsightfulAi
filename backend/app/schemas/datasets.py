from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class DatasetResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    original_filename: str
    file_size: int
    file_type: str
    row_count: int
    column_count: int
    profile: dict[str, Any]
    column_mapping: dict[str, str]
    created_at: datetime


class DatasetPreview(BaseModel):
    columns: list[str]
    rows: list[dict[str, Any]]
    row_count: int


class ColumnMappingRequest(BaseModel):
    column_mapping: dict[str, str] = Field(default_factory=dict)
