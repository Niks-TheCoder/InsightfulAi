import { LayoutDashboard } from "lucide-react";
import { HealthWidget } from "@/components/health/HealthWidget";

export default function OverviewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Overview</h1>
        <p className="text-sm text-muted-foreground">Your workspace at a glance.</p>
      </div>

      {/* Backend health status */}
      <HealthWidget />

      {/* Empty state for future content */}
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-20 text-center">
        <LayoutDashboard className="mb-4 h-10 w-10 text-muted-foreground" />
        <h2 className="text-lg font-medium text-foreground">No data yet</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload a dataset to see your overview metrics here.
        </p>
      </div>
    </div>
  );
}
