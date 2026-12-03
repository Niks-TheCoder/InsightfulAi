import * as React from "react";
import { cn } from "@/lib/utils";

interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  initials: string;
}

export function Avatar({ initials, className, ...props }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-primary-100 bg-primary-50 text-xs font-semibold tracking-wide text-primary-700 dark:border-primary-800 dark:bg-primary-900/40 dark:text-primary-200",
        className
      )}
      {...props}
    >
      {initials}
    </span>
  );
}
