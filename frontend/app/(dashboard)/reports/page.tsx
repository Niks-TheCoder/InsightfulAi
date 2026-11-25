import { FileText } from "lucide-react";

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Reports</h1>
        <p className="text-sm text-muted-foreground">View and download generated business reports.</p>
      </div>
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-20 text-center">
        <FileText className="mb-4 h-10 w-10 text-muted-foreground" />
        <h2 className="text-lg font-medium text-foreground">No reports yet</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          PDF and Excel exports of your analyses will be available here in Phase 9.
        </p>
      </div>
    </div>
  );
}
