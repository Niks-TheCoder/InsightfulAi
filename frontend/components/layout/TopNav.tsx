"use client";

import { useState, useRef, useEffect } from "react";
import { Sun, Moon, Bell, ChevronDown, User, Building2 } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { cn } from "@/lib/utils";

function useDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return { open, setOpen, ref };
}

export function TopNav() {
  const { theme, toggleTheme } = useTheme();
  const workspace = useDropdown();
  const profile = useDropdown();
  const notifications = useDropdown();

  return (
    <header className="flex h-16 items-center justify-between border-b border-border bg-card px-6">
      {/* Left: Workspace Selector */}
      <div className="relative" ref={workspace.ref}>
        <button
          onClick={() => workspace.setOpen((o) => !o)}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800 transition-colors"
        >
          <Building2 className="h-4 w-4" />
          Default Workspace
          <ChevronDown className="h-3 w-3 opacity-60" />
        </button>
        {workspace.open && (
          <div className="absolute left-0 top-full z-50 mt-1 w-56 rounded-lg border border-border bg-card shadow-lg">
            <div className="p-3 text-center text-sm text-muted-foreground">
              No other workspaces yet
            </div>
          </div>
        )}
      </div>

      {/* Right: Controls */}
      <div className="flex items-center gap-2">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="rounded-lg p-2 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800 transition-colors"
          aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
        >
          {theme === "light" ? (
            <Moon className="h-4 w-4" />
          ) : (
            <Sun className="h-4 w-4" />
          )}
        </button>

        {/* Notification Bell */}
        <div className="relative" ref={notifications.ref}>
          <button
            onClick={() => notifications.setOpen((o) => !o)}
            className="rounded-lg p-2 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
          </button>
          {notifications.open && (
            <div className="absolute right-0 top-full z-50 mt-1 w-72 rounded-lg border border-border bg-card shadow-lg">
              <div className="border-b border-border px-4 py-3">
                <p className="text-sm font-medium text-foreground">Notifications</p>
              </div>
              <div className="p-4 text-center text-sm text-muted-foreground">
                No notifications yet
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="relative" ref={profile.ref}>
          <button
            onClick={() => profile.setOpen((o) => !o)}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800 transition-colors"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-950">
              <User className="h-4 w-4 text-primary-600 dark:text-primary-400" />
            </div>
            <ChevronDown className="h-3 w-3 opacity-60" />
          </button>
          {profile.open && (
            <div className="absolute right-0 top-full z-50 mt-1 w-56 rounded-lg border border-border bg-card shadow-lg">
              <div className="border-b border-border px-4 py-3">
                <p className="text-sm font-medium text-foreground">Account</p>
                <p className="text-xs text-muted-foreground">user@example.com</p>
              </div>
              <div className="p-1">
                <button
                  className="w-full rounded-md px-3 py-2 text-left text-sm text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-800 transition-colors opacity-50 cursor-not-allowed"
                  disabled
                  title="Available after authentication is set up in Phase 2"
                >
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
