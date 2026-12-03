"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AuthPanel } from "@/components/auth/AuthPanel";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function RegisterPage() {
  const router = useRouter();
  const { user, isLoading, register } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      router.replace("/overview");
    }
  }, [router, user]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register({ email, password });
      router.replace("/overview");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not create account");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthPanel
      title="Create your account"
      description="Set up your workspace to upload and analyze your data."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-primary-700 hover:underline dark:text-primary-300">
            Sign in
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-1.5">
          <label htmlFor="email" className="text-sm font-medium text-foreground">
            Email
          </label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="password" className="text-sm font-medium text-foreground">
            Password
          </label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            minLength={12}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-describedby="password-hint"
          />
          <p id="password-hint" className="text-xs text-muted-foreground">
            Use at least 12 characters.
          </p>
        </div>
        {error && <p role="alert" className="text-sm text-error-700 dark:text-error-500">{error}</p>}
        <Button type="submit" className="w-full" disabled={submitting || isLoading}>
          {submitting ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthPanel>
  );
}
