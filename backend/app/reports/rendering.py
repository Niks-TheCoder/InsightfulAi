from html import escape
from io import BytesIO
from typing import Any

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


def render_pdf(title: str, filename: str, result: dict[str, Any]) -> bytes:
    output = BytesIO()
    document = SimpleDocTemplate(
        output,
        pagesize=letter,
        rightMargin=0.65 * inch,
        leftMargin=0.65 * inch,
        topMargin=0.65 * inch,
        bottomMargin=0.65 * inch,
    )
    styles = getSampleStyleSheet()
    styles["Title"].alignment = TA_CENTER
    story = [
        Paragraph(escape(title), styles["Title"]),
        Spacer(1, 8),
        Paragraph(f"Dataset: {escape(filename)}", styles["BodyText"]),
        Spacer(1, 14),
    ]

    overview = result.get("overview", {})
    story.append(
        Paragraph(
            "Rows: "
            f"{escape(str(overview.get('row_count', 0)))}"
            " &nbsp;&nbsp; Columns: "
            f"{escape(str(overview.get('column_count', 0)))}",
            styles["BodyText"],
        )
    )
    story.extend([Spacer(1, 14), Paragraph("Column profile", styles["Heading2"])])

    table_data = [["Column", "Type", "Missing", "Unique"]]
    for column in result.get("columns", []):
        table_data.append(
            [
                Paragraph(escape(str(column.get("name", ""))), styles["BodyText"]),
                escape(str(column.get("type", ""))),
                escape(str(column.get("missing", 0))),
                escape(str(column.get("unique", 0))),
            ]
        )
    table = Table(table_data, repeatRows=1, colWidths=[3.1 * inch, 1.2 * inch, 1.0 * inch, 1.0 * inch])
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#eaf0f8")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#172033")),
                ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#cbd5e1")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("PADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    story.extend([table, Spacer(1, 14), Paragraph("Insights", styles["Heading2"])])
    insights = list(result.get("insights", []))
    if result.get("ai_insight"):
        insights.append(result["ai_insight"])
    for insight in insights:
        story.append(Paragraph(f"&bull; {escape(str(insight))}", styles["BodyText"]))
        story.append(Spacer(1, 4))

    for chart in result.get("charts", []):
        story.extend(
            [
                Spacer(1, 10),
                Paragraph(escape(str(chart.get("title", "Chart"))), styles["Heading3"]),
            ]
        )
        chart_data = [["Label", "Value"]]
        chart_data.extend(
            [
                Paragraph(escape(str(label)), styles["BodyText"]),
                escape(str(value)),
            ]
            for label, value in zip(chart.get("labels", []), chart.get("values", []))
        )
        chart_table = Table(chart_data, repeatRows=1, colWidths=[5.3 * inch, 1.0 * inch])
        chart_table.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#eaf0f8")),
                    ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#cbd5e1")),
                    ("VALIGN", (0, 0), (-1, -1), "TOP"),
                    ("PADDING", (0, 0), (-1, -1), 5),
                ]
            )
        )
        story.append(chart_table)

    document.build(story)
    return output.getvalue()
