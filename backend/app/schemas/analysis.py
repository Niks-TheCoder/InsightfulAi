from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class AnalysisRequest(BaseModel):
    dataset_id: UUID
    name: str = Field(default="Dataset analysis", min_length=1, max_length=255)


class AnalysisResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    dataset_id: UUID
    name: str
    result: dict[str, Any]
    created_at: datetime
