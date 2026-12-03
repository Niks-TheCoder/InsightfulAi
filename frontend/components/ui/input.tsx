import * as React from "react";
import { cn } from "@/lib/utils";

export const inputStyles =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary-400 focus:ring-4 focus:ring-primary-100/70 disabled:cursor-not-allowed disabled:opacity-60 dark:focus:border-primary-700 dark:focus:ring-primary-900/40";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input ref={ref} className={cn(inputStyles, className)} {...props} />
  )
);
Input.displayName = "Input";
