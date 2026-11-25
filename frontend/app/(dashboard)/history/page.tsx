import { History } from "lucide-react";

export default function HistoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Analysis History</h1>
        <p className="text-sm text-muted-foreground">Reopen and review your previous analyses.</p>
      </div>
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-20 text-center">
        <History className="mb-4 h-10 w-10 text-muted-foreground" />
        <h2 className="text-lg font-medium text-foreground">No history yet</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Saved analyses and their configurations will be listed here.
        </p>
      </div>
    </div>
  );
}
