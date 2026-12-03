import json
import logging
from typing import Any
from uuid import UUID

import httpx
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.core.config import settings
from app.core.database import get_db
from app.models import Analysis, User

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/insights", tags=["AI insights"])


class InsightResponse(BaseModel):
    analysis_id: UUID
    insight: str


def _safe_profile(result: dict[str, Any]) -> dict[str, Any]:
    return {
        "overview": result.get("overview", {}),
        "columns": [
            {
                key: value
                for key, value in column.items()
                if key != "top_values"
            }
            for column in result.get("columns", [])
        ],
        "built_in_insights": result.get("insights", []),
    }


@router.get("", response_model=list[InsightResponse])
def list_insights(
    limit: int = Query(default=50, ge=1, le=100),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[InsightResponse]:
    analyses = db.scalars(
        select(Analysis)
        .where(Analysis.organization_id == user.organization_id)
        .order_by(Analysis.created_at.desc())
        .limit(limit)
    )
    return [
        InsightResponse(analysis_id=analysis.id, insight=analysis.result["ai_insight"])
        for analysis in analyses
        if analysis.result.get("ai_insight")
    ]


@router.post("/{analysis_id}", response_model=InsightResponse)
async def generate_insight(
    analysis_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> InsightResponse:
    if not settings.OPENAI_API_KEY:
        raise HTTPException(
            status_code=503,
            detail="AI insights are not configured. Set OPENAI_API_KEY in the backend environment.",
        )
    analysis = db.scalar(
        select(Analysis).where(
            Analysis.id == analysis_id,
            Analysis.organization_id == user.organization_id,
        )
    )
    if analysis is None:
        raise HTTPException(status_code=404, detail="Analysis not found")

    prompt_data = _safe_profile(analysis.result)
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                f"{settings.OPENAI_BASE_URL.rstrip('/')}/chat/completions",
                headers={"Authorization": f"Bearer {settings.OPENAI_API_KEY}"},
                json={
                    "model": settings.OPENAI_MODEL,
                    "messages": [
                        {
                            "role": "system",
                            "content": (
                                "Explain the supplied aggregate dataset profile in concise, "
                                "plain language. Do not invent causes or facts. Identify "
                                "meaningful patterns, data quality concerns, and caveats."
                            ),
                        },
                        {
                            "role": "user",
                            "content": json.dumps(prompt_data, ensure_ascii=True),
                        },
                    ],
                    "temperature": 0.2,
                    "max_tokens": 600,
                },
            )
            response.raise_for_status()
            content = response.json()["choices"][0]["message"]["content"]
            if not isinstance(content, str) or not content.strip():
                raise ValueError("The AI provider returned an empty insight")
    except httpx.TimeoutException as exc:
        raise HTTPException(status_code=504, detail="AI insight generation timed out") from exc
    except httpx.HTTPStatusError as exc:
        logger.warning("AI provider returned HTTP %s", exc.response.status_code)
        raise HTTPException(status_code=502, detail="AI provider rejected the insight request") from exc
    except (httpx.RequestError, KeyError, IndexError, TypeError, ValueError) as exc:
        logger.exception("AI insight generation failed")
        raise HTTPException(status_code=502, detail="Could not generate an AI insight") from exc

    analysis.result = {**analysis.result, "ai_insight": content.strip()}
    db.commit()
    return InsightResponse(analysis_id=analysis.id, insight=content.strip())
