from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class ReportRequest(BaseModel):
    analysis_id: UUID
    title: str = Field(default="Analysis report", min_length=1, max_length=255)


class ReportResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    analysis_id: UUID
    title: str
    created_at: datetime
