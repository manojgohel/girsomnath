"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { DirectoryCardSkeleton, DirectoryListSkeleton } from "@/components/page-skeletons";
import {
  Search,
  X,
  PhoneCall,
  MapPin,
  Plus,
  Calculator,
  Scale,
  CheckCircle2,
  Clock,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DIRECTORY_CATEGORIES } from "@/lib/constants";
import { useTaluka } from "@/components/taluka-provider";
import { useLanguage } from "@/components/language-provider";
import { getApprovedDirectoryAction } from "@/actions/directory-actions";

function DirectoryContent() {
  const searchParams = useSearchParams();
  const paramCategory = searchParams.get("category");
  const paramTaluka = searchParams.get("taluka");
  const paramQ = searchParams.get("q");
  const { selectedTaluka: contextTaluka } = useTaluka();
  const { isGujarati, t } = useLanguage();

  const [customSearch, setCustomSearch] = useState(null);
  const [customCategory, setCustomCategory] = useState(null);
  const [page, setPage] = useState(1);

  const search = customSearch ?? (paramQ || "");
  const selectedCategory = customCategory ?? paramCategory ?? "All";
  const selectedTaluka = paramTaluka || contextTaluka || "All Talukas";

  const { data = { items: [], total: 0, totalPages: 1 }, isPending } = useQuery({
    queryKey: ["directory", page, search, selectedCategory, selectedTaluka],
    queryFn: () =>
      getApprovedDirectoryAction({
        page,
        limit: 8,
        search,
        category: selectedCategory,
        taluka: selectedTaluka,
      }),
  });

  const handleCategoryClick = (catId) => {
    setCustomCategory(catId);
    setPage(1);
  };

  const handleSearchChange = (val) => {
    setCustomSearch(val);
    setPage(1);
  };

  const hasActiveFilters =
    search ||
    (selectedCategory && selectedCategory !== "All" && selectedCategory !== "All Categories") ||
    (selectedTaluka && selectedTaluka !== "All Talukas");

  return (
    <div className="flex flex-col space-y-3.5 px-3.5 py-2">
      <PageHeader
        title={t("directory", "title", "Directory")}
        description={t("directory", "subtitle", "Local businesses, professionals, utilities, and services across Gir Somnath.")}
        icon={PhoneCall}
        action={
          <Button
            nativeButton={false}
            render={<Link href="/directory/new" />}
            size="sm"
            className="h-8.5 rounded-full px-3.5 text-xs font-semibold bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 shadow-sm gap-1"
          >
            <Plus className="size-3.5" /> {t("directory", "addListing", "+ Add Contact")}
          </Button>
        }
      />

      <div className="flex w-full items-center gap-2.5 overflow-x-auto py-1 no-scrollbar -mx-3.5 px-3.5">
        {DIRECTORY_CATEGORIES.map((item) => {
          const Icon = item.icon;
          const isSelected =
            selectedCategory?.toLowerCase() === item.id.toLowerCase() ||
            selectedCategory?.toLowerCase() === item.label?.toLowerCase() ||
            (item.id.toLowerCase() === "all" && (!selectedCategory || selectedCategory.toLowerCase() === "all" || selectedCategory === "All Categories"));
          const catLabel = t("directoryCategories", item.id, item.label);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleCategoryClick(item.id)}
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
                {catLabel}
              </span>
            </button>
          );
        })}
      </div>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
        <Input
          type="search"
          placeholder={t("directory", "searchPlaceholder", "Search business, professional, or service...")}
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
          {isGujarati ? `${data.total} સંપર્કોમાંથી ${data.items.length} દર્શાવે છે` : `Showing ${data.items.length} of ${data.total} Listings`}
          {isPending && <Loader2 className="size-3 animate-spin text-primary" />}
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => {
              setCustomSearch("");
              setCustomCategory("All");
              setPage(1);
            }}
            className="text-primary font-medium hover:underline"
          >
            {t("common", "showAll", "Clear Filters")}
          </button>
        )}
      </div>

      {isPending && data.items.length === 0 ? (
        <div className="space-y-2.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <DirectoryCardSkeleton key={i} />
          ))}
        </div>
      ) : data.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-8 text-center bg-card/50">
          <p className="text-xs font-semibold text-muted-foreground">No approved listings found</p>
          <p className="text-[11px] text-muted-foreground/80 mt-1">
            Try adjusting your search or category filters.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {data.items.map((item) => (
            <Link
              key={item.id}
              href={`/directory/${item.slug || item.id}`}
              className="group flex items-stretch overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs transition-all hover:border-primary/40 hover:bg-muted/30 active:scale-[0.99]"
            >
              <div className="relative w-24 shrink-0 overflow-hidden bg-muted/40">
                <Image
                  src={item.image || "/images/directory/shops.svg"}
                  alt={item.name}
                  fill
                  sizes="(max-width: 640px) 96px, 96px"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <div className="flex flex-1 items-center p-3 min-w-0">
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h3 className="text-sm font-bold text-foreground leading-snug truncate group-hover:text-primary transition-colors">
                      {item.name}
                    </h3>
                    {item.verified && (
                      <CheckCircle2 className="size-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge variant="outline" className="px-1.5 py-0 text-[9px] font-medium border-border/70 bg-muted/40">
                      {item.category}
                    </Badge>
                    <span className="text-[11px] text-muted-foreground flex items-center gap-0.5">
                      <MapPin className="size-3 text-muted-foreground/75 shrink-0" /> {item.town || item.taluka}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[10px] text-muted-foreground/85 pt-0.5">
                    <span className="flex items-center gap-1 truncate">
                      <Clock className="size-3 shrink-0" /> {item.timing || "09:00 AM - 07:00 PM"}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {data.totalPages > 1 && (
        <div className="flex items-center justify-between pt-3 pb-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1 || isPending}
            className="h-8 rounded-xl px-2.5 text-xs gap-1 border-border/80"
          >
            <ChevronLeft className="size-3.5" /> {t("common", "previous", "Previous")}
          </Button>

          <span className="text-xs font-medium text-muted-foreground">
            {t("common", "page", "Page")} {data.page} {t("common", "of", "of")} {data.totalPages}
          </span>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
            disabled={page >= data.totalPages || isPending}
            className="h-8 rounded-xl px-2.5 text-xs gap-1 border-border/80"
          >
            {t("common", "next", "Next")} <ChevronRight className="size-3.5" />
          </Button>
        </div>
      )}
    </div>
  );
}

export default function DirectoryPage() {
  return (
    <Suspense fallback={<DirectoryListSkeleton />}>
      <DirectoryContent />
    </Suspense>
  );
}
