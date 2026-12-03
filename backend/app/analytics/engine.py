from typing import Any

import numpy as np
import pandas as pd

from app.services.datasets import profile_dataframe


def build_analysis(frame: pd.DataFrame) -> dict[str, Any]:
    profile = profile_dataframe(frame)
    charts: list[dict[str, Any]] = []
    numeric_columns = [
        column for column in frame.columns if pd.api.types.is_numeric_dtype(frame[column])
    ]
    datetime_columns = [
        column for column in frame.columns if pd.api.types.is_datetime64_any_dtype(frame[column])
    ]
    categorical_columns = [
        column
        for column in frame.columns
        if column not in numeric_columns and column not in datetime_columns
    ]

    for column in numeric_columns[:10]:
        values = pd.to_numeric(frame[column], errors="coerce").dropna()
        if values.empty:
            continue
        counts, edges = np.histogram(values, bins=min(10, max(1, values.nunique())))
        charts.append(
            {
                "type": "bar",
                "title": f"Distribution of {column}",
                "labels": [
                    f"{edges[index]:.3g}–{edges[index + 1]:.3g}"
                    for index in range(len(counts))
                ],
                "values": [int(count) for count in counts],
            }
        )

    for date_column in datetime_columns[:3]:
        for numeric_column in numeric_columns[:5]:
            series = frame[[date_column, numeric_column]].dropna()
            if len(series) < 2 or series[date_column].nunique() < 2:
                continue
            periods = series[date_column].dt.tz_localize(None).dt.to_period("M").astype(str)
            grouped = (
                series.assign(_period=periods)
                .groupby("_period")[numeric_column]
                .mean()
                .tail(24)
            )
            charts.append(
                {
                    "type": "line",
                    "title": f"{numeric_column} over {date_column}",
                    "labels": [str(label) for label in grouped.index],
                    "values": [float(value) for value in grouped.values],
                }
            )

    for column in categorical_columns[:10]:
        counts = frame[column].dropna().astype(str).value_counts().head(10)
        if counts.empty:
            continue
        charts.append(
            {
                "type": "bar",
                "title": f"Top values in {column}",
                "labels": [str(value) for value in counts.index],
                "values": [int(count) for count in counts.values],
            }
        )

    correlations: dict[str, Any] = {"columns": [], "values": []}
    if len(numeric_columns) >= 2:
        selected = numeric_columns[:20]
        matrix = frame[selected].corr(numeric_only=True).replace(
            [np.inf, -np.inf], np.nan
        )
        correlations = {
            "columns": [str(column) for column in matrix.columns],
            "values": [
                [None if pd.isna(value) else round(float(value), 4) for value in row]
                for row in matrix.to_numpy()
            ],
        }

    insights: list[str] = []
    missing_columns = [
        column["name"]
        for column in profile["columns"]
        if column["missing"] > 0
    ]
    if missing_columns:
        insights.append(
            f"{len(missing_columns)} column(s) contain missing values: "
            + ", ".join(missing_columns[:5])
        )
    if numeric_columns:
        insights.append(f"Found {len(numeric_columns)} numeric column(s) suitable for trend analysis.")
    if categorical_columns:
        insights.append(
            f"Found {len(categorical_columns)} categorical or date-like column(s) suitable for grouping."
        )
    if not insights:
        insights.append("No missing values were detected in this dataset.")

    return {
        "overview": {
            "row_count": int(len(frame)),
            "column_count": int(len(frame.columns)),
            "numeric_columns": len(numeric_columns),
            "categorical_columns": len(categorical_columns),
        },
        "columns": profile["columns"],
        "charts": charts,
        "correlations": correlations,
        "insights": insights,
    }
