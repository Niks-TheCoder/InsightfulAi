"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth/AuthProvider";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopNav } from "@/components/layout/TopNav";
import { useRouter } from "next/navigation";

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const router = useRouter();
  const { user, isLoading, error, refreshUser } = useAuth();

  useEffect(() => {
    if (!isLoading && !error && !user) {
      router.replace("/login");
    }
  }, [error, isLoading, router, user]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-3 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Checking your session...
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="max-w-md text-center">
          <h1 className="text-lg font-semibold text-foreground">Could not verify your session</h1>
          <p role="alert" className="mt-2 text-sm text-muted-foreground">{error.message}</p>
          <Button className="mt-5" variant="outline" onClick={() => void refreshUser()}>
            Try again
          </Button>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Redirecting to sign in...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background lg:flex">
      {mobileNavOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="fixed inset-0 z-40 bg-neutral-950/40 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}
      <Sidebar
        mobileOpen={mobileNavOpen}
        onNavigate={() => setMobileNavOpen(false)}
      />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <TopNav onMenuClick={() => setMobileNavOpen(true)} />
        <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 py-6 transition-colors duration-200 sm:px-6 sm:py-8 lg:px-10 lg:py-9">
          {children}
        </main>
        <footer className="px-4 pb-5 text-center sm:px-6 lg:px-10">
          <p className="text-xs text-muted-foreground/80">
            © {new Date().getFullYear()} InsightFlow AI
          </p>
        </footer>
      </div>
    </div>
  );
}
