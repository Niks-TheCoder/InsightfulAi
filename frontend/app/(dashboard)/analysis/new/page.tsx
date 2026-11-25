import { PlusCircle } from "lucide-react";

export default function NewAnalysisPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Create Analysis</h1>
        <p className="text-sm text-muted-foreground">Start a new business intelligence analysis.</p>
      </div>
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-20 text-center">
        <PlusCircle className="mb-4 h-10 w-10 text-muted-foreground" />
        <h2 className="text-lg font-medium text-foreground">Analysis creation coming in Phase 5</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Select a dataset and choose business requirements to generate insights.
        </p>
      </div>
    </div>
  );
}
