"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { KeyRound, Save, ShieldCheck, UserRound } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";

export default function SettingsPage() {
  const { user, updateAccount } = useAuth();
  const [email, setEmail] = useState(user?.email ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [formError, setFormError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setEmail(user?.email ?? "");
  }, [user?.email]);

  const updateMutation = useMutation({
    mutationFn: updateAccount,
    onSuccess: () => {
      setCurrentPassword("");
      setNewPassword("");
      setSaved(true);
      setFormError("");
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    setSaved(false);
    if (!currentPassword) {
      setFormError("Enter your current password to confirm account changes.");
      return;
    }

    const nextEmail = email.trim();
    if ((!nextEmail || nextEmail === user?.email) && !newPassword) {
      setFormError("Change your email or enter a new password.");
      return;
    }
    updateMutation.mutate({
      current_password: currentPassword,
      ...(nextEmail && nextEmail !== user?.email ? { email: nextEmail } : {}),
      ...(newPassword ? { new_password: newPassword } : {}),
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Preferences"
        title="Settings"
        description="Manage your account credentials and server-side AI configuration."
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserRound className="h-4 w-4 text-primary-600" aria-hidden="true" />
            Account
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Signed in as {user?.email}. Verify your current password to change your email or password.
          </p>
        </CardHeader>
        <CardContent>
          <form className="max-w-xl space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-1.5">
              <label htmlFor="account-email" className="text-sm font-medium text-foreground">Email</label>
              <Input
                id="account-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="current-password" className="text-sm font-medium text-foreground">
                Current password
              </label>
              <Input
                id="current-password"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="new-password" className="text-sm font-medium text-foreground">
                New password <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                minLength={12}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                aria-describedby="new-password-hint"
              />
              <p id="new-password-hint" className="text-xs text-muted-foreground">
                If changing it, use at least 12 characters.
              </p>
            </div>
            {(formError || updateMutation.error) && (
              <p role="alert" className="text-sm text-error-700 dark:text-error-500">
                {formError || updateMutation.error?.message}
              </p>
            )}
            {saved && (
              <p role="status" className="text-sm text-success-700">Account settings saved.</p>
            )}
            <Button type="submit" disabled={updateMutation.isPending}>
              <Save className="h-4 w-4" aria-hidden="true" />
              {updateMutation.isPending ? "Saving..." : "Save account settings"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-primary-600" aria-hidden="true" />
            AI insights
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm leading-6 text-muted-foreground">
            OpenAI insights are optional. Configure <code>OPENAI_API_KEY</code> in the backend&apos;s local
            <code> .env</code> file, then restart the backend. The key is kept server-side and is never
            displayed in this browser.
          </p>
          <div className="flex items-start gap-2 rounded-lg bg-muted/50 p-3 text-xs leading-5 text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success-700" aria-hidden="true" />
            Only aggregate profiles and column names are sent to the configured model when you request an insight.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
