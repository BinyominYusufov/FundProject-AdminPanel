import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "~/shared/lib/cn";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold leading-4 transition-colors focus:outline-none",
  {
    variants: {
      variant: {
        default: "border-transparent bg-emerald-500 text-white",
        secondary: "border-transparent bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300",
        destructive: "border-transparent bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400",
        outline: "border-gray-200 dark:border-slate-600 text-gray-700 dark:text-slate-300",
        success: "border-transparent bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
        warning: "border-transparent bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400",
        info: "border-transparent bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
