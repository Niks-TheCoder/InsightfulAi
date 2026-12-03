from html import escape
from typing import Literal
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.core.database import get_db
from app.models import Analysis, Dataset, Report, User
from app.reports.rendering import render_pdf
from app.schemas.reports import ReportRequest, ReportResponse

router = APIRouter(prefix="/reports", tags=["reports"])


def _get_report(db: Session, user: User, report_id: UUID) -> Report:
    report = db.scalar(
        select(Report).where(
            Report.id == report_id,
            Report.organization_id == user.organization_id,
        )
    )
    if report is None:
        raise HTTPException(status_code=404, detail="Report not found")
    return report


def _render_report(title: str, filename: str, result: dict) -> str:
    overview = result.get("overview", {})
    column_rows = "".join(
        "<tr>"
        f"<td>{escape(str(column.get('name', '')))}</td>"
        f"<td>{escape(str(column.get('type', '')))}</td>"
        f"<td>{escape(str(column.get('missing', 0)))}</td>"
        f"<td>{escape(str(column.get('unique', 0)))}</td>"
        "</tr>"
        for column in result.get("columns", [])
    )
    insight_items = "".join(
        f"<li>{escape(str(insight))}</li>"
        for insight in result.get("insights", [])
    )
    ai_insight = result.get("ai_insight")
    if ai_insight:
        insight_items += f"<li>{escape(str(ai_insight))}</li>"
    chart_sections = []
    for chart in result.get("charts", []):
        chart_rows = "".join(
            "<tr>"
            f"<td>{escape(str(label))}</td>"
            f"<td>{escape(str(value))}</td>"
            "</tr>"
            for label, value in zip(chart.get("labels", []), chart.get("values", []))
        )
        chart_sections.append(
            f"<h3>{escape(str(chart.get('title', 'Chart')))}</h3>"
            "<table><thead><tr><th>Label</th><th>Value</th></tr></thead>"
            f"<tbody>{chart_rows}</tbody></table>"
        )
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(title)}</title>
<style>
body{{font:16px/1.5 system-ui,sans-serif;max-width:960px;margin:40px auto;padding:0 20px;color:#172033}}
h1,h2{{color:#14213d}}table{{border-collapse:collapse;width:100%}}
th,td{{border:1px solid #d5dbe5;padding:8px;text-align:left}}
th{{background:#f2f5f9}}.summary{{display:flex;gap:24px}}
</style>
</head>
<body>
<h1>{escape(title)}</h1>
<p>Dataset: {escape(filename)}</p>
<section class="summary">
<p>Rows: {escape(str(overview.get('row_count', 0)))}</p>
<p>Columns: {escape(str(overview.get('column_count', 0)))}</p>
</section>
<h2>Column profile</h2>
<table><thead><tr><th>Column</th><th>Type</th><th>Missing</th><th>Unique</th></tr></thead>
<tbody>{column_rows}</tbody></table>
<h2>Insights</h2><ul>{insight_items}</ul>
<h2>Chart data</h2>{''.join(chart_sections)}
</body>
</html>"""


@router.post("", response_model=ReportResponse, status_code=status.HTTP_201_CREATED)
def create_report(
    payload: ReportRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Report:
    analysis = db.scalar(
        select(Analysis).where(
            Analysis.id == payload.analysis_id,
            Analysis.organization_id == user.organization_id,
        )
    )
    if analysis is None:
        raise HTTPException(status_code=404, detail="Analysis not found")
    dataset = db.scalar(select(Dataset).where(Dataset.id == analysis.dataset_id))
    if dataset is None:
        raise HTTPException(status_code=404, detail="Dataset not found")

    title = payload.title.strip()
    report = Report(
        organization_id=user.organization_id,
        analysis_id=analysis.id,
        created_by_id=user.id,
        title=title,
        html_content=_render_report(title, dataset.original_filename, analysis.result),
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report


@router.get("", response_model=list[ReportResponse])
def list_reports(
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[Report]:
    return list(
        db.scalars(
            select(Report)
            .where(Report.organization_id == user.organization_id)
            .order_by(Report.created_at.desc())
            .limit(limit)
            .offset(offset)
        )
    )


@router.get("/{report_id}", response_model=ReportResponse)
def get_report(
    report_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Report:
    return _get_report(db, user, report_id)


@router.get("/{report_id}/download")
def download_report(
    report_id: UUID,
    format: Literal["html", "pdf"] = Query(default="html"),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> Response:
    report = _get_report(db, user, report_id)
    extension = format
    content = report.html_content
    media_type = "text/html; charset=utf-8"
    if format == "pdf":
        analysis = db.scalar(select(Analysis).where(Analysis.id == report.analysis_id))
        dataset = (
            db.scalar(select(Dataset).where(Dataset.id == analysis.dataset_id))
            if analysis is not None
            else None
        )
        if analysis is None or dataset is None:
            raise HTTPException(status_code=404, detail="Report analysis is unavailable")
        content = render_pdf(report.title, dataset.original_filename, analysis.result)
        media_type = "application/pdf"
    filename = f"insightflow-report-{report.id}.{extension}"
    return Response(
        content=content,
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.delete("/{report_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_report(
    report_id: UUID,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
) -> None:
    report = _get_report(db, user, report_id)
    db.delete(report)
    db.commit()
