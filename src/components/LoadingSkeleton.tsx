import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-md bg-muted", className)} />;
}

export function StatsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading wardrobe summary" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="rounded-xl border border-border bg-card p-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-3 h-8 w-16" />
        </div>
      ))}
      <span className="sr-only">Loading wardrobe summary…</span>
    </div>
  );
}

export function WardrobeGridSkeleton() {
  return (
    <div role="status" aria-label="Loading wardrobe" className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="rounded-xl border border-border bg-card p-3">
          <Skeleton className="aspect-[3/4] w-full rounded-md" />
          <Skeleton className="mt-3 h-4 w-3/4" />
          <Skeleton className="mt-2 h-3 w-1/2" />
        </div>
      ))}
      <span className="sr-only">Loading wardrobe…</span>
    </div>
  );
}

export function CardsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div role="status" aria-label="Loading outfits" className="grid gap-4 lg:grid-cols-2">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="rounded-xl border border-border bg-card p-4">
          <Skeleton className="h-3 w-2/3" />
          <Skeleton className="mt-2 h-3 w-1/3" />
          <div className="mt-4 flex gap-3">
            {Array.from({ length: 3 }, (_, imageIndex) => (
              <Skeleton key={imageIndex} className="aspect-[3/4] w-20 shrink-0" />
            ))}
          </div>
          <Skeleton className="mt-4 h-8 w-28" />
        </div>
      ))}
      <span className="sr-only">Loading outfits…</span>
    </div>
  );
}

export function StylistSkeleton() {
  return (
    <div role="status" aria-label="Loading outfit suggestions" className="mt-6 space-y-6">
      {[0, 1, 2].map((index) => (
        <div key={index} className="rounded-xl border border-border bg-card p-4">
          <Skeleton className="h-3 w-1/3" />
          <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
            {[0, 1, 2, 3].map((imageIndex) => (
              <Skeleton key={imageIndex} className="aspect-[3/4] w-full" />
            ))}
          </div>
          <Skeleton className="mt-4 h-4 w-2/3" />
          <span className="sr-only">Loading outfit suggestions…</span>
        </div>
      ))}
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div role="status" aria-label="Loading style preferences" className="mt-8 rounded-xl border border-border bg-card p-5 sm:p-6">
      {[0, 1, 2, 3].map((section) => (
        <div key={section} className="mb-7">
          <Skeleton className="h-4 w-36" />
          <div className="mt-3 flex flex-wrap gap-2">
            {[0, 1, 2, 3, 4].map((item) => (
              <Skeleton key={item} className="h-10 w-20 rounded-full" />
            ))}
          </div>
        </div>
      ))}
      <span className="sr-only">Loading style preferences…</span>
    </div>
  );
}