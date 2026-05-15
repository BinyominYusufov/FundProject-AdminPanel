import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./button";

interface PaginationProps {
  page: number;
  onPageChange: (page: number) => void;
  totalPages?: number;
  hasNext?: boolean;
  hasPrev?: boolean;
  disabled?: boolean;
}

export function Pagination({
  page,
  totalPages,
  hasNext,
  hasPrev,
  onPageChange,
  disabled,
}: PaginationProps) {
  const linkMode = hasNext !== undefined || hasPrev !== undefined;
  const canPrev = linkMode ? !!hasPrev : page > 1;
  const canNext = linkMode ? !!hasNext : typeof totalPages === "number" && page < totalPages;

  if (!linkMode && (!totalPages || totalPages <= 1)) return null;
  if (linkMode && !canPrev && !canNext) return null;

  return (
    <div className="flex items-center justify-between border-t border-gray-100 px-5 py-3 dark:border-slate-700/60">
      <p className="text-[13px] text-gray-500 dark:text-slate-400">
        {linkMode || !totalPages ? `Page ${page}` : `Page ${page} of ${totalPages}`}
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={!canPrev || disabled}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!canNext || disabled}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
