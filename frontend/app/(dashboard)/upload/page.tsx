import { Upload } from "lucide-react";

export default function UploadPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Upload Data</h1>
        <p className="text-sm text-muted-foreground">Upload Excel or CSV files for analysis.</p>
      </div>
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-20 text-center">
        <Upload className="mb-4 h-10 w-10 text-muted-foreground" />
        <h2 className="text-lg font-medium text-foreground">File upload coming in Phase 3</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Drag-and-drop upload for .xlsx, .xls, and .csv files will be available here.
        </p>
      </div>
    </div>
  );
}
