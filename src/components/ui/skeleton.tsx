import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-lg bg-gradient-to-r from-surface-raised via-border to-surface-raised bg-[length:800px_100%]",
        "animate-shimmer",
        className
      )}
      {...props}
    />
  );
}
