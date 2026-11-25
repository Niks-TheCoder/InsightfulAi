import { Settings } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground">Manage your account, workspace, and preferences.</p>
      </div>
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-20 text-center">
        <Settings className="mb-4 h-10 w-10 text-muted-foreground" />
        <h2 className="text-lg font-medium text-foreground">Settings coming in Phase 2</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          User profile, organization management, and role permissions will be configurable here.
        </p>
      </div>
    </div>
  );
}
