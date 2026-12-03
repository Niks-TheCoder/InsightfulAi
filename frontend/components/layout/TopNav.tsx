"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, ChevronDown, LogOut, Menu, Moon, Settings, Sun } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { useTheme } from "@/components/ThemeProvider";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface TopNavProps {
  onMenuClick: () => void;
}

export function TopNav({ onMenuClick }: TopNavProps) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const router = useRouter();
  const [logoutError, setLogoutError] = useState("");
  const initials = user?.email.slice(0, 2).toUpperCase() ?? "IF";

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
      router.replace("/login");
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "Could not sign out");
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-[68px] shrink-0 items-center justify-between border-b border-border/80 bg-card/90 px-4 backdrop-blur-xl sm:px-6 lg:px-9">
      <div className="flex min-w-0 items-center gap-2 sm:gap-4">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label="Open navigation menu"
          onClick={onMenuClick}
        >
          <Menu className="h-[18px] w-[18px]" />
        </Button>
        <div className="flex items-center gap-2.5 rounded-lg px-2.5 py-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-border bg-card shadow-sm">
            <Building2 className="h-3.5 w-3.5 text-primary-600 dark:text-primary-300" />
          </span>
          <span className="hidden max-w-[190px] truncate text-[13px] font-semibold text-foreground sm:inline">
            My workspace
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-lg text-neutral-500 hover:text-foreground"
              aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
              onClick={toggleTheme}
            >
              {theme === "light" ? (
                <Moon className="h-[17px] w-[17px]" />
              ) : (
                <Sun className="h-[17px] w-[17px]" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          </TooltipContent>
        </Tooltip>

        <span className="mx-1 hidden h-7 w-px bg-border sm:block" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="h-10 gap-2 rounded-lg px-1.5 text-left hover:bg-muted sm:px-2"
              aria-label="Open account menu"
            >
              <Avatar initials={initials} className="h-8 w-8" />
              <span className="hidden min-w-0 sm:block">
                <span className="block text-xs font-semibold leading-4 text-foreground">
                  Account
                </span>
                <span className="block max-w-[160px] truncate text-[10px] leading-4 text-muted-foreground">
                  {user?.email}
                </span>
              </span>
              <ChevronDown className="hidden h-3.5 w-3.5 text-muted-foreground sm:block" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel className="px-3 py-2.5 normal-case tracking-normal">
              <span className="flex items-center gap-2.5">
                <Avatar initials={initials} className="h-9 w-9" />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-foreground">Signed in</span>
                  <span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">
                    {user?.email}
                  </span>
                </span>
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/settings">
                <Settings className="h-4 w-4" />
                Account settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={(event) => {
                event.preventDefault();
                void handleLogout();
              }}
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </DropdownMenuItem>
            {logoutError && (
              <p role="alert" className="px-3 py-2 text-xs text-error-700 dark:text-error-500">
                {logoutError}
              </p>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
