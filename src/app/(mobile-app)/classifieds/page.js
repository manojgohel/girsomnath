"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { ClassifiedCardSkeleton, ClassifiedsListSkeleton } from "@/components/page-skeletons";
import {
  Megaphone,
  MapPin,
  Plus,
  Search,
  X,
  Loader2,
  FileQuestion,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CLASSIFIEDS_MENU } from "@/lib/constants";
import { useTaluka } from "@/components/taluka-provider";
import { useLanguage } from "@/components/language-provider";
import { getApprovedClassifiedsAction } from "@/actions/classified-actions";

function ClassifiedsContent() {
  const searchParams = useSearchParams();
  const paramCat = searchParams.get("category");
  const paramQ = searchParams.get("q");
  const { selectedTaluka } = useTaluka();
  const { isGujarati, t } = useLanguage();

  const [customSearch, setCustomSearch] = useState(null);
  const [customCategory, setCustomCategory] = useState(null);
  const [page, setPage] = useState(1);

  const search = customSearch ?? (paramQ || "");
  const selectedCategory = customCategory ?? paramCat ?? "all";

  const { data = { items: [], total: 0, totalPages: 1 }, isPending } = useQuery({
    queryKey: ["classifieds", page, search, selectedCategory, selectedTaluka],
    queryFn: () =>
      getApprovedClassifiedsAction({
        page,
        limit: 10,
        search,
        category: selectedCategory === "all" ? "All" : selectedCategory,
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

  return (
    <div className="flex flex-col space-y-3.5 px-3.5 py-2">
      <PageHeader
        title={t("classifieds", "title", "Classified Ads")}
        description={t("classifieds", "subtitle", "Local jobs, properties, services, and community notices.")}
        icon={Megaphone}
        action={
          <Button
            nativeButton={false}
            render={<Link href="/classifieds/new" />}
            size="sm"
            className="h-8.5 rounded-full px-3.5 text-xs font-semibold bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 shadow-sm gap-1"
          >
            <Plus className="size-3.5" /> {t("classifieds", "postAd", "+ Post Ad")}
          </Button>
        }
      />

      <div className="flex w-full items-center gap-2.5 overflow-x-auto py-1 no-scrollbar -mx-3.5 px-3.5">
        {CLASSIFIEDS_MENU.map((item) => {
          const Icon = item.icon;
          const isSelected =
            selectedCategory?.toLowerCase() === item.id.toLowerCase() ||
            (item.id.toLowerCase() === "all" && (!selectedCategory || selectedCategory.toLowerCase() === "all"));
          const label = isGujarati
            ? item.id === "all"
              ? "બધા"
              : item.id === "jobs"
              ? "નોકરીઓ"
              : item.id === "real-estate"
              ? "મકાન / જમીન"
              : item.id === "services"
              ? "સેવાઓ"
              : item.id === "notices"
              ? "સૂચનાઓ"
              : item.label
            : item.label;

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
          placeholder={t("classifieds", "searchPlaceholder", "Search jobs, real estate or services...")}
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
          <span>{isGujarati ? `${data.total} જાહેરાતો દર્શાવે છે` : `Showing ${data.total} Ads`}</span>
        </span>
        {(selectedCategory !== "all" || search) && (
          <button
            type="button"
            onClick={() => {
              setCustomCategory("all");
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
        <div className="space-y-2.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <ClassifiedCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          {data.items.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border/80 bg-muted/20 p-8 text-center space-y-2">
              <FileQuestion className="size-8 mx-auto text-muted-foreground/60" />
              <p className="text-xs font-semibold text-foreground">No classified ads found</p>
              <p className="text-[11px] text-muted-foreground">
                Try adjusting your search or category filter.
              </p>
            </div>
          )}

        {data.items.map((ad) => (
          <Link
            key={ad.id}
            href={`/classifieds/${ad.slug || ad.id}`}
            className="group flex items-stretch overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs transition-all hover:border-primary/40 hover:bg-muted/30 active:scale-[0.99]"
          >
            <div className="relative w-24 shrink-0 overflow-hidden bg-muted/40">
              <Image
                src={ad.image || "/images/classifieds/job-accountant.svg"}
                alt={ad.title}
                fill
                sizes="(max-width: 640px) 96px, 96px"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
                unoptimized={ad.image?.includes("res.cloudinary.com")}
              />
            </div>

            <div className="flex flex-1 flex-col justify-between p-3 min-w-0">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center justify-between gap-1.5 text-[10px]">
                  <Badge
                    variant="outline"
                    className="px-1.5 py-0 text-[9px] font-medium border-border/70 bg-muted/40"
                  >
                    {ad.category}
                  </Badge>
                  <Badge variant="secondary" className="px-1.5 py-0 text-[9px] font-semibold">
                    {ad.tag}
                  </Badge>
                </div>

                <h2 className="text-xs font-bold leading-snug text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                  {ad.title}
                </h2>
              </div>

              <div className="pt-2 space-y-1 border-t border-border/40 mt-1.5">
                {ad.compensation && (
                  <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 truncate">
                    {ad.compensation}
                  </div>
                )}
                <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                  <span className="flex items-center gap-1 truncate">
                    <MapPin className="size-3 shrink-0 text-muted-foreground/75" />
                    <span className="truncate">{ad.location}</span>
                  </span>
                  {ad.poster && (
                    <span className="truncate max-w-[120px] text-foreground/80 font-medium">
                      {ad.poster}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Link>
        ))}
        </div>
      )}

      {data.totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <Button
            size="sm"
            variant="outline"
            disabled={page <= 1 || isPending}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="h-8 rounded-xl text-xs"
          >
            Previous
          </Button>
          <span className="text-xs text-muted-foreground">
            Page {page} of {data.totalPages}
          </span>
          <Button
            size="sm"
            variant="outline"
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

export default function ClassifiedsPage() {
  return (
    <Suspense fallback={<ClassifiedsListSkeleton />}>
      <ClassifiedsContent />
    </Suspense>
  );
}
