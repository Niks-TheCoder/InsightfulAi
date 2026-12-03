"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { BarChart3, LineChart, TableProperties } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Analysis, AnalysisChart } from "@/types/api";

const ReactECharts = dynamic(() => import("echarts-for-react"), { ssr: false });

function chartOptions(chart: AnalysisChart) {
  const isLine = chart.type === "line";
  return {
    animationDuration: 350,
    tooltip: { trigger: "axis" },
    grid: { left: 48, right: 24, top: 28, bottom: 56 },
    xAxis: {
      type: "category" as const,
      data: chart.labels,
      axisLabel: { rotate: chart.labels.length > 6 ? 25 : 0, hideOverlap: true },
    },
    yAxis: { type: "value" as const, min: 0 },
    series: [
      {
        type: isLine ? ("line" as const) : ("bar" as const),
        data: chart.values,
        smooth: isLine,
        showSymbol: isLine,
        itemStyle: { color: "#4f46e5", borderRadius: isLine ? 0 : [5, 5, 0, 0] },
        areaStyle: isLine ? { opacity: 0.08 } : undefined,
      },
    ],
  };
}

export function AnalysisViewer({ analysis }: { analysis: Analysis }) {
  const { overview, columns, charts, correlations, insights, ai_insight: aiInsight } =
    analysis.result;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-foreground">{analysis.name}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Analysis results and visual summaries for the selected dataset.
        </p>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="Analysis summary">
        {[
          ["Rows analyzed", overview.row_count.toLocaleString()],
          ["Columns", String(overview.column_count)],
          ["Numeric columns", String(overview.numeric_columns)],
          ["Categorical columns", String(overview.categorical_columns)],
        ].map(([label, value]) => (
          <Card key={label}>
            <CardContent className="pt-5">
              <p className="text-xs font-medium text-muted-foreground">{label}</p>
              <p className="mt-2 text-2xl font-semibold text-foreground">{value}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LineChart className="h-4 w-4 text-primary-600" aria-hidden="true" />
            Findings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {insights.map((insight) => (
              <li key={insight} className="flex gap-2 text-sm leading-6 text-foreground">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-500" />
                {insight}
              </li>
            ))}
          </ul>
          {aiInsight && (
            <div className="mt-4 rounded-lg border border-primary-200 bg-primary-50/60 p-4 text-sm leading-6 text-foreground dark:border-primary-800 dark:bg-primary-900/20">
              <p className="mb-1 font-semibold">AI interpretation</p>
              <p className="whitespace-pre-wrap">{aiInsight}</p>
            </div>
          )}
          <Link
            href="/insights"
            className="mt-4 inline-flex text-sm font-medium text-primary-700 hover:underline dark:text-primary-300"
          >
            Generate or review AI insights
          </Link>
        </CardContent>
      </Card>

      <section className="grid gap-4 lg:grid-cols-2" aria-label="Analysis visualizations">
        {charts.map((chart) => (
          <Card key={`${chart.title}-${chart.type}`}>
            <CardHeader className="pb-0">
              <CardTitle className="flex items-center gap-2 text-sm">
                <BarChart3 className="h-4 w-4 text-primary-600" aria-hidden="true" />
                {chart.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-1">
              <ReactECharts
                option={chartOptions(chart)}
                notMerge
                lazyUpdate
                style={{ height: 300, width: "100%" }}
              />
            </CardContent>
          </Card>
        ))}
        {charts.length === 0 && (
          <Card className="lg:col-span-2">
            <CardContent className="py-8 text-center text-sm text-muted-foreground">
              No chartable columns were detected. Review the column profile below.
            </CardContent>
          </Card>
        )}
      </section>

      {correlations.columns.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Numeric correlations</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="py-2 pr-3 font-medium">Column</th>
                  {correlations.columns.map((column) => (
                    <th key={column} className="px-3 py-2 text-right font-medium">{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {correlations.values.map((row, rowIndex) => (
                  <tr key={correlations.columns[rowIndex]} className="border-b border-border/70 last:border-0">
                    <th className="py-2 pr-3 font-medium text-foreground">
                      {correlations.columns[rowIndex]}
                    </th>
                    {row.map((value, columnIndex) => (
                      <td key={correlations.columns[columnIndex]} className="px-3 py-2 text-right text-muted-foreground">
                        {value === null ? "—" : value.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TableProperties className="h-4 w-4 text-primary-600" aria-hidden="true" />
            Column profile
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs text-muted-foreground">
                <th className="py-2 pr-4 font-medium">Column</th>
                <th className="py-2 pr-4 font-medium">Type</th>
                <th className="py-2 pr-4 font-medium">Missing</th>
                <th className="py-2 pr-4 font-medium">Unique</th>
                <th className="py-2 font-medium">Summary</th>
              </tr>
            </thead>
            <tbody>
              {columns.map((column) => (
                <tr key={column.name} className="border-b border-border/70 last:border-0">
                  <td className="py-2.5 pr-4 font-medium text-foreground">{column.name}</td>
                  <td className="py-2.5 pr-4 capitalize text-muted-foreground">{column.type}</td>
                  <td className="py-2.5 pr-4 text-muted-foreground">
                    {column.missing.toLocaleString()} ({column.missing_percent}%)
                  </td>
                  <td className="py-2.5 pr-4 text-muted-foreground">{column.unique.toLocaleString()}</td>
                  <td className="py-2.5 text-muted-foreground">
                    {column.summary
                      ? `min ${column.summary.min ?? "—"} · avg ${column.summary.mean?.toFixed(2) ?? "—"} · max ${column.summary.max ?? "—"}`
                      : column.top_values?.slice(0, 3).map((item) => item.value).join(", ") || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
