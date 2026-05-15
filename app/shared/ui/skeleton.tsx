import { cn } from "~/shared/lib/cn";

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-gray-100 dark:bg-slate-700", className)}
      {...props}
    />
  );
}

export { Skeleton };
