import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";

export function DirectoryCardSkeleton() {
  return (
    <Card className="flex items-stretch overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs p-0">
      <Skeleton className="w-24 shrink-0 rounded-none bg-muted/60" />
      <div className="flex flex-1 flex-col justify-center p-3 space-y-2 min-w-0">
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-3/5 rounded-md" />
          <Skeleton className="size-3.5 rounded-full" />
        </div>
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-4 w-20 rounded-md" />
          <Skeleton className="h-3 w-28 rounded-md" />
        </div>
        <div className="flex items-center justify-between pt-1">
          <Skeleton className="h-3 w-24 rounded-md" />
          <Skeleton className="h-6 w-16 rounded-xl" />
        </div>
      </div>
    </Card>
  );
}

export function DirectoryListSkeleton({ count = 5 }) {
  return (
    <div className="flex flex-col space-y-3.5 px-3.5 py-2 animate-pulse">
      <div className="space-y-1">
        <Skeleton className="h-6 w-48 rounded-lg" />
        <Skeleton className="h-3 w-64 rounded-md" />
      </div>

      <Skeleton className="h-10 w-full rounded-2xl" />

      <div className="flex gap-1.5 overflow-hidden py-1">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-7 w-20 shrink-0 rounded-xl" />
        ))}
      </div>

      <div className="flex items-center justify-between pt-1">
        <Skeleton className="h-3 w-32 rounded-md" />
      </div>

      <div className="space-y-2.5">
        {Array.from({ length: count }).map((_, i) => (
          <DirectoryCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function EventCardSkeleton() {
  return (
    <Card className="overflow-hidden border-border/80 bg-card shadow-xs rounded-2xl p-0">
      <Skeleton className="relative aspect-[16/8] sm:aspect-[16/7] w-full rounded-b-none" />
      <div className="p-3.5 space-y-2.5">
        <div className="space-y-1">
          <Skeleton className="h-4 w-4/5 rounded-md" />
          <Skeleton className="h-3 w-2/5 rounded-md" />
        </div>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Skeleton className="h-8 rounded-xl" />
          <Skeleton className="h-8 rounded-xl" />
        </div>
        <div className="flex items-center justify-between pt-1.5 border-t border-border/60">
          <Skeleton className="h-3 w-24 rounded-md" />
          <Skeleton className="h-7 w-20 rounded-xl" />
        </div>
      </div>
    </Card>
  );
}

export function EventsListSkeleton({ count = 4 }) {
  return (
    <div className="flex flex-col space-y-3.5 px-3.5 py-2 animate-pulse">
      <div className="space-y-1">
        <Skeleton className="h-6 w-48 rounded-lg" />
        <Skeleton className="h-3 w-64 rounded-md" />
      </div>

      <Skeleton className="h-10 w-full rounded-2xl" />

      <div className="flex gap-1.5 overflow-hidden py-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-7 w-24 shrink-0 rounded-xl" />
        ))}
      </div>

      <div className="flex items-center justify-between pt-1">
        <Skeleton className="h-3 w-32 rounded-md" />
      </div>

      <div className="space-y-3">
        {Array.from({ length: count }).map((_, i) => (
          <EventCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function MarketCardSkeleton() {
  return (
    <Card className="overflow-hidden border-border/80 bg-card shadow-xs rounded-2xl p-0">
      <Skeleton className="relative aspect-[16/9] w-full rounded-b-none" />
      <div className="p-3.5 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <Skeleton className="h-4 w-3/5 rounded-md" />
          <Skeleton className="h-5 w-16 rounded-lg" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-3 w-24 rounded-md" />
          <Skeleton className="h-3 w-28 rounded-md" />
        </div>
        <div className="flex items-center justify-between pt-1.5 border-t border-border/60">
          <Skeleton className="h-3 w-20 rounded-md" />
          <Skeleton className="h-7 w-24 rounded-xl" />
        </div>
      </div>
    </Card>
  );
}

export function MarketListSkeleton({ count = 4 }) {
  return (
    <div className="flex flex-col space-y-3.5 px-3.5 py-2 animate-pulse">
      <div className="space-y-1">
        <Skeleton className="h-6 w-48 rounded-lg" />
        <Skeleton className="h-3 w-64 rounded-md" />
      </div>

      <Skeleton className="h-10 w-full rounded-2xl" />

      <div className="grid grid-cols-3 gap-1.5 py-1">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-8 rounded-xl" />
        ))}
      </div>

      <div className="flex items-center justify-between pt-1">
        <Skeleton className="h-3 w-32 rounded-md" />
      </div>

      <div className="space-y-3">
        {Array.from({ length: count }).map((_, i) => (
          <MarketCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function ClassifiedCardSkeleton() {
  return (
    <Card className="overflow-hidden border-border/80 bg-card shadow-xs rounded-2xl p-0">
      <Skeleton className="relative aspect-[16/9] w-full rounded-b-none" />
      <div className="p-3.5 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <Skeleton className="h-4 w-3/5 rounded-md" />
          <Skeleton className="h-5 w-14 rounded-lg" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-3 w-20 rounded-md" />
          <Skeleton className="h-3 w-28 rounded-md" />
        </div>
        <div className="flex items-center justify-between pt-1.5 border-t border-border/60">
          <Skeleton className="h-3 w-24 rounded-md" />
          <Skeleton className="h-7 w-20 rounded-xl" />
        </div>
      </div>
    </Card>
  );
}

export function ClassifiedsListSkeleton({ count = 4 }) {
  return (
    <div className="flex flex-col space-y-3.5 px-3.5 py-2 animate-pulse">
      <div className="space-y-1">
        <Skeleton className="h-6 w-48 rounded-lg" />
        <Skeleton className="h-3 w-64 rounded-md" />
      </div>

      <Skeleton className="h-10 w-full rounded-2xl" />

      <div className="flex gap-1.5 overflow-hidden py-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-7 w-20 shrink-0 rounded-xl" />
        ))}
      </div>

      <div className="flex items-center justify-between pt-1">
        <Skeleton className="h-3 w-32 rounded-md" />
      </div>

      <div className="space-y-3">
        {Array.from({ length: count }).map((_, i) => (
          <ClassifiedCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function ItemDetailSkeleton() {
  return (
    <div className="flex flex-col space-y-3.5 px-3.5 py-2 animate-pulse">
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-32 rounded-lg" />
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-5 w-16 rounded-md" />
          <Skeleton className="size-8 rounded-full" />
        </div>
      </div>

      <Card className="overflow-hidden border-border/80 bg-card shadow-xs rounded-2xl p-0">
        <Skeleton className="relative aspect-[16/8] sm:aspect-[16/7] w-full rounded-b-none" />
        <div className="p-4 space-y-3">
          <div className="space-y-1.5">
            <Skeleton className="h-6 w-4/5 rounded-md" />
            <Skeleton className="h-3.5 w-2/5 rounded-md" />
          </div>

          <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-muted/30 border border-border/60">
            <Skeleton className="h-8 rounded-xl" />
            <Skeleton className="h-8 rounded-xl" />
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/60">
            <Skeleton className="h-10 rounded-xl" />
            <Skeleton className="h-10 rounded-xl" />
          </div>
        </div>
      </Card>

      <Card className="border-border/80 bg-card p-4 shadow-xs space-y-2.5">
        <Skeleton className="h-4 w-32 rounded-md" />
        <Skeleton className="h-3 w-full rounded-md" />
        <Skeleton className="h-3 w-5/6 rounded-md" />
        <Skeleton className="h-3 w-4/6 rounded-md" />
      </Card>

      <Card className="border-border/80 bg-card p-4 shadow-xs space-y-2.5">
        <Skeleton className="h-4 w-40 rounded-md" />
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Skeleton className="h-8 rounded-xl" />
          <Skeleton className="h-8 rounded-xl" />
          <Skeleton className="h-8 rounded-xl" />
          <Skeleton className="h-8 rounded-xl" />
        </div>
      </Card>
    </div>
  );
}

export function DirectoryItemDetailSkeleton() {
  return (
    <div className="flex flex-col space-y-3.5 px-3.5 py-2 animate-pulse">
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-32 rounded-lg" />
        <div className="flex items-center gap-1.5">
          <Skeleton className="size-8 rounded-full" />
          <Skeleton className="size-8 rounded-full" />
        </div>
      </div>

      <Card className="overflow-hidden border-border/80 bg-card p-4 shadow-xs space-y-3.5">
        <div className="flex items-start gap-3.5">
          <Skeleton className="size-16 rounded-2xl shrink-0" />
          <div className="space-y-1.5 min-w-0 flex-1">
            <Skeleton className="h-5 w-3/4 rounded-md" />
            <Skeleton className="h-3.5 w-1/3 rounded-md" />
            <Skeleton className="h-3.5 w-1/2 rounded-md" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/60">
          <Skeleton className="h-10 rounded-xl" />
          <Skeleton className="h-10 rounded-xl" />
        </div>
      </Card>

      <Card className="border-border/80 bg-card p-4 shadow-xs space-y-3">
        <Skeleton className="h-4 w-40 rounded-md" />
        <div className="space-y-2.5">
          <Skeleton className="h-4 w-1/2 rounded-md" />
          <Skeleton className="h-4 w-2/3 rounded-md" />
          <Skeleton className="h-4 w-1/3 rounded-md" />
          <Skeleton className="h-8 w-full rounded-md" />
        </div>
      </Card>
    </div>
  );
}
