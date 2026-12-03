export interface User {
  id: string;
  email: string;
  organization_id: string;
}

export interface DatasetColumn {
  name: string;
  type: "numeric" | "categorical" | "datetime" | string;
  missing: number;
  missing_percent: number;
  unique: number;
  summary?: {
    min: number | null;
    max: number | null;
    mean: number | null;
    median: number | null;
  };
  top_values?: Array<{ value: string; count: number }>;
}

export interface Dataset {
  id: string;
  original_filename: string;
  file_size: number;
  file_type: string;
  row_count: number;
  column_count: number;
  profile: {
    row_count: number;
    column_count: number;
    columns: DatasetColumn[];
  };
  column_mapping: Record<string, string>;
  created_at: string;
}

export interface DatasetPreview {
  columns: string[];
  rows: Array<Record<string, string | number | boolean | null>>;
  row_count: number;
}

export interface AnalysisChart {
  type: "bar" | "line" | string;
  title: string;
  labels: string[];
  values: number[];
}

export interface AnalysisResult {
  overview: {
    row_count: number;
    column_count: number;
    numeric_columns: number;
    categorical_columns: number;
  };
  columns: DatasetColumn[];
  charts: AnalysisChart[];
  correlations: {
    columns: string[];
    values: Array<Array<number | null>>;
  };
  insights: string[];
  ai_insight?: string;
}

export interface Analysis {
  id: string;
  dataset_id: string;
  name: string;
  result: AnalysisResult;
  created_at: string;
}

export interface AnalysisRequest {
  dataset_id: string;
  name: string;
}

export interface Insight {
  analysis_id: string;
  insight: string;
}

export interface Report {
  id: string;
  analysis_id: string;
  title: string;
  created_at: string;
}
