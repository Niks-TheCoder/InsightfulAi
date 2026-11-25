import { Lightbulb } from "lucide-react";

export default function InsightsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">AI Insights</h1>
        <p className="text-sm text-muted-foreground">AI-generated business intelligence from your data.</p>
      </div>
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-20 text-center">
        <Lightbulb className="mb-4 h-10 w-10 text-muted-foreground" />
        <h2 className="text-lg font-medium text-foreground">AI insights coming in Phase 7</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Automated business explanations, recommendations, and executive summaries will appear here.
        </p>
      </div>
    </div>
  );
}
