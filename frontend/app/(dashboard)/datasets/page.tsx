import { Database } from "lucide-react";

export default function DatasetsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">My Datasets</h1>
        <p className="text-sm text-muted-foreground">Manage your uploaded business data files.</p>
      </div>
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-20 text-center">
        <Database className="mb-4 h-10 w-10 text-muted-foreground" />
        <h2 className="text-lg font-medium text-foreground">No datasets yet</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Uploaded datasets will appear here after Phase 3 is implemented.
        </p>
      </div>
    </div>
  );
}
