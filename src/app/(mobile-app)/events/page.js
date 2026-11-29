"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { EventCardSkeleton, EventsListSkeleton } from "@/components/page-skeletons";
import {
  Calendar,
  MapPin,
  Plus,
  Search,
  X,
  Clock,
  Loader2,
  CalendarDays,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EVENTS_MENU } from "@/lib/constants";
import { useTaluka } from "@/components/taluka-provider";
import { useLanguage } from "@/components/language-provider";
import { getApprovedEventsAction } from "@/actions/event-actions";

function EventsContent() {
  const searchParams = useSearchParams();
  const paramTag = searchParams.get("tag");
  const paramQ = searchParams.get("q");
  const { selectedTaluka } = useTaluka();
  const { isGujarati, t } = useLanguage();

  const [customSearch, setCustomSearch] = useState(null);
  const [customTag, setCustomTag] = useState(null);
  const [page, setPage] = useState(1);

  const search = customSearch ?? (paramQ || "");
  const selectedTag = customTag ?? paramTag ?? "all";

  const { data = { items: [], total: 0, totalPages: 1 }, isPending } = useQuery({
    queryKey: ["events", page, search, selectedTag, selectedTaluka],
    queryFn: () =>
      getApprovedEventsAction({
        page,
        limit: 10,
        search,
        tag: selectedTag === "all" ? "All" : selectedTag,
        taluka: selectedTaluka,
      }),
  });

  const handleTagClick = (tagId) => {
    setCustomTag(tagId);
    setPage(1);
  };

  const handleSearchChange = (val) => {
    setCustomSearch(val);
    setPage(1);
  };

  return (
    <div className="flex flex-col space-y-3.5 px-3.5 py-2">
      <PageHeader
        title={t("events", "title", "Events")}
        description={t("events", "subtitle", "Cultural festivals, exhibitions, agro meets, and local gatherings.")}
        icon={Calendar}
        action={
          <Button
            nativeButton={false}
            render={<Link href="/events/new" />}
            size="sm"
            className="h-8.5 rounded-full px-3.5 text-xs font-semibold bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 shadow-sm gap-1"
          >
            <Plus className="size-3.5" /> {t("events", "addEvent", "+ Submit Event")}
          </Button>
        }
      />

      <div className="flex w-full items-center gap-2.5 overflow-x-auto py-1 no-scrollbar -mx-3.5 px-3.5">
        {EVENTS_MENU.map((item) => {
          const Icon = item.icon;
          const isSelected =
            selectedTag?.toLowerCase() === item.id.toLowerCase() ||
            (item.id.toLowerCase() === "all" && (!selectedTag || selectedTag.toLowerCase() === "all"));
          const label = isGujarati
            ? item.id === "all"
              ? "બધા"
              : item.id === "festival"
              ? "ઉત્સવો"
              : item.id === "cultural"
              ? "સાંસ્કૃતિક"
              : item.id === "religious"
              ? "ધાર્મિક"
              : item.id === "agro"
              ? "કૃષિ મેળો"
              : item.label
            : item.label;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleTagClick(item.id)}
              className={`group flex shrink-0 items-center gap-2.5 rounded-2xl border px-3 py-2 transition-all duration-150 active:scale-95 ${
                isSelected
                  ? "border-zinc-900 bg-zinc-100 dark:border-zinc-200 dark:bg-zinc-800/80 shadow-xs ring-1 ring-zinc-900/10 dark:ring-zinc-100/10"
                  : "border-border/60 bg-card hover:border-border hover:bg-muted/30 shadow-2xs"
              }`}
            >
              <div
                className={`flex size-8 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105 ${item.iconBg}`}
              >
                <Icon className="size-4.5 stroke-[2.2]" />
              </div>
              <span
                className={`whitespace-nowrap text-xs font-semibold pr-0.5 ${
                  isSelected ? "text-foreground font-bold" : "text-foreground/90"
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
        <Input
          type="search"
          placeholder={t("events", "searchPlaceholder", "Search events, venues or themes...")}
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="h-10 pl-10 pr-9 rounded-2xl bg-card text-xs shadow-xs border-border/80 placeholder:text-muted-foreground/75 focus-visible:bg-card focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 transition-all"
        />
        {search && (
          <button
            type="button"
            onClick={() => handleSearchChange("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5 rounded-full"
            aria-label="Clear search"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      <div className="flex items-center justify-between text-[11px] text-muted-foreground px-0.5 pt-0.5">
        <span className="flex items-center gap-1.5">
          {isPending && <Loader2 className="size-3 animate-spin text-primary" />}
          <span>{isGujarati ? `${data.total} કાર્યક્રમો દર્શાવે છે` : `Showing ${data.total} Events`}</span>
        </span>
        {(selectedTag !== "all" || search) && (
          <button
            type="button"
            onClick={() => {
              setCustomTag("all");
              setCustomSearch("");
              setPage(1);
            }}
            className="text-primary font-medium hover:underline"
          >
            {t("common", "showAll", "Show All")}
          </button>
        )}
      </div>

      {isPending && data.items.length === 0 ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <EventCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {data.items.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border/80 bg-muted/20 p-8 text-center space-y-2">
              <CalendarDays className="size-8 mx-auto text-muted-foreground/60" />
              <p className="text-xs font-semibold text-foreground">No events found</p>
              <p className="text-[11px] text-muted-foreground">
                Try adjusting your search or category filter.
              </p>
            </div>
          )}

        {data.items.map((event) => (
          <Link
            key={event.id}
            href={`/events/${event.slug || event.id}`}
            className="group flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs transition-all hover:border-primary/40 hover:bg-muted/30"
          >
            <div className="relative aspect-[16/7] w-full overflow-hidden bg-muted/40">
              <Image
                src={event.image || "/images/events/beach-fest.svg"}
                alt={event.title}
                fill
                sizes="(max-width: 640px) 100vw, 420px"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                unoptimized={event.image?.includes("res.cloudinary.com")}
              />
              <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                <Badge
                  variant="secondary"
                  className="bg-background/90 backdrop-blur-xs text-[10px] font-semibold border-border/60"
                >
                  {event.category}
                </Badge>
                <Badge
                  variant="outline"
                  className="bg-background/90 backdrop-blur-xs text-[10px] font-semibold border-border/60"
                >
                  {event.tag}
                </Badge>
              </div>
              <div className="absolute bottom-2.5 right-2.5">
                <Badge variant="default" className="text-[10px] font-bold shadow-xs">
                  {event.price}
                </Badge>
              </div>
            </div>

            <div className="p-3.5 space-y-2">
              <h2 className="text-sm font-bold text-foreground leading-snug group-hover:text-primary transition-colors">
                {event.title}
              </h2>

              {event.description && (
                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                  {event.description}
                </p>
              )}

              <div className="grid grid-cols-2 gap-1.5 text-[11px] text-muted-foreground pt-1.5 border-t border-border/50">
                <span className="flex items-center gap-1 truncate font-medium text-foreground/85">
                  <Calendar className="size-3 text-primary shrink-0" />
                  <span className="truncate">{event.date}</span>
                </span>
                {event.time && (
                  <span className="flex items-center gap-1 truncate">
                    <Clock className="size-3 text-muted-foreground/75 shrink-0" />
                    <span className="truncate">{event.time}</span>
                  </span>
                )}
                <span className="col-span-2 flex items-center gap-1 truncate">
                  <MapPin className="size-3 text-primary shrink-0" />
                  <span className="truncate">{event.location}</span>
                </span>
              </div>

              {event.highlights && event.highlights.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {event.highlights.slice(0, 3).map((hl, i) => (
                    <span
                      key={i}
                      className="text-[10px] bg-muted/60 text-muted-foreground px-2 py-0.5 rounded-md font-medium"
                    >
                      {hl}
                    </span>
                  ))}
                  {event.highlights.length > 3 && (
                    <span className="text-[10px] text-muted-foreground py-0.5">
                      +{event.highlights.length - 3} more
                    </span>
                  )}
                </div>
              )}
            </div>
          </Link>
        ))}
        </div>
      )}

      {data.totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1 || isPending}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="h-8 rounded-xl text-xs"
          >
            Previous
          </Button>
          <span className="text-xs text-muted-foreground">
            Page {data.page} of {data.totalPages}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page >= data.totalPages || isPending}
            onClick={() => setPage((p) => p + 1)}
            className="h-8 rounded-xl text-xs"
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}

export default function EventsPage() {
  return (
    <Suspense fallback={<EventsListSkeleton />}>
      <EventsContent />
    </Suspense>
  );
}
