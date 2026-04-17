import React from 'react';
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Composite skeleton components that mirror actual page layouts,
 * giving users a meaningful loading preview instead of a blank spinner.
 */

/** Matches a stat card widget (icon + title + big number + subtitle) */
export function StatCardSkeleton() {
  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm space-y-3">
      <div className="flex justify-between items-center">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-5 w-5 rounded-full" />
      </div>
      <Skeleton className="h-9 w-20" />
      <Skeleton className="h-3 w-32" />
    </div>
  );
}

/** Matches a table row with configurable column count */
export function TableRowSkeleton({ cols = 3 }: { cols?: number }) {
  return (
    <tr className="border-b">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="py-3 px-4">
          <Skeleton className="h-4 w-full max-w-[180px]" />
        </td>
      ))}
    </tr>
  );
}

/** Matches a store browsing card */
export function StoreCardSkeleton() {
  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm space-y-3">
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-1/2" />
      <div className="flex items-center gap-2 mt-2">
        <Skeleton className="h-4 w-4 rounded-full" />
        <Skeleton className="h-4 w-12" />
      </div>
      <Skeleton className="h-9 w-full mt-4 rounded-md" />
    </div>
  );
}

/** A chart placeholder used while recharts data is loading */
export function ChartSkeleton({ height = 260 }: { height?: number }) {
  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm">
      <Skeleton className="h-4 w-40 mb-4" />
      <Skeleton style={{ height }} className="w-full rounded-lg" />
    </div>
  );
}
