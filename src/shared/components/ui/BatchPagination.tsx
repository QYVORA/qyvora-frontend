import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from './Button';

interface BatchPaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (newPage: number) => void;
  className?: string;
}

export const BatchPagination: React.FC<BatchPaginationProps> = ({
  page,
  totalPages,
  onPageChange,
  className = '',
}) => {

  if (totalPages <= 1) return null;

  return (
    <div className={`flex items-center justify-center gap-3 pt-4 shrink-0 ${className}`}>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={() => onPageChange(Math.max(0, page - 1))}
        disabled={page === 0}
        aria-label="Previous batch"
        icon={<ChevronLeft aria-hidden="true" />}
        className="min-h-[44px] whitespace-nowrap rounded-xl text-xs font-bold"
      >
        Prev
      </Button>

      <div className="flex items-center gap-1.5 px-2 py-1 rounded-xl bg-bg-card border border-border/20">
        {Array.from({ length: totalPages }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onPageChange(i)}
            aria-label={`Go to batch ${i + 1}`}
            aria-current={i === page ? 'page' : undefined}
            className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full transition-colors duration-[var(--dur-base)] ease-[var(--ease-smooth)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              i === page
                ? 'bg-accent'
                : 'bg-text-muted/30 hover:bg-text-muted/60'
            }`}
          />
        ))}
      </div>

      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={() => onPageChange(Math.min(totalPages - 1, page + 1))}
        disabled={page >= totalPages - 1}
        aria-label="Next batch"
        trailingIcon={<ChevronRight aria-hidden="true" />}
        className="min-h-[44px] whitespace-nowrap rounded-xl text-xs font-bold"
      >
        Next
      </Button>
    </div>
  );
};

export default BatchPagination;