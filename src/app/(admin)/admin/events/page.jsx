"use client";

import { useState, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Calendar,
  Search,
  Plus,
  Trash2,
  Pencil,
  CheckCircle2,
  Clock,
  XCircle,
  MapPin,
  Loader2,
  AlertCircle,
  Sparkles,
  Users,
  Eye,
  Check,
  X,
  Link2,
} from "lucide-react";
import { AdminAppSidebar } from "@/components/admin-app-sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  TALUKAS as TALUKA_OPTIONS,
  EVENT_TAGS,
  EVENT_CATEGORIES,
  STATUS_FILTERS,
} from "@/lib/constants";
import { ImageUpload } from "@/components/image-upload";
import { TagInput } from "@/components/ui/tag-input";
import { DateRangeInput } from "@/components/date-range-input";
import { TimeRangeInput } from "@/components/time-range-input";
import {
  getAllEventsAdminAction,
  updateEventStatusAction,
  updateEventItemAction,
  createEventAction,
  deleteEventAction,
  resolveEventSlugForTitleAction,
  checkEventSlugAvailabilityAction,
} from "@/actions/event-actions";

function AdminEventsContent() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [tag, setTag] = useState("All");
  const [category, setCategory] = useState("All");

  const [editItem, setEditItem] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [checkingSlug, setCheckingSlug] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    category: "Community & Culture",
    tag: "Festival",
    date: "",
    time: "",
    location: "",
    taluka: "Veraval",
    price: "Free Entry",
    organizer: "",
    phone: "",
    whatsapp: "",
    email: "",
    description: "",
    highlights: [],
    images: [],
    status: "approved",
  });

  const {
    data = {
      items: [],
      total: 0,
      totalPages: 1,
      stats: { total: 0, approved: 0, pending: 0, rejected: 0 },
    },
    isPending,
  } = useQuery({
    queryKey: ["admin-events", page, search, status, tag, category],
    queryFn: () =>
      getAllEventsAdminAction({
        page,
        limit: 10,
        search,
        status,
        tag,
        category,
      }),
  });

  const handleStatusChange = async (id, newStatus) => {
    setActionLoading(true);
    await updateEventStatusAction(id, newStatus);
    queryClient.invalidateQueries({ queryKey: ["admin-events"] });
    setActionLoading(false);
  };

  const handleDelete = async (id, title) => {
    if (confirm(`Are you sure you want to delete event "${title}"?`)) {
      setActionLoading(true);
      await deleteEventAction(id);
      queryClient.invalidateQueries({ queryKey: ["admin-events"] });
      setActionLoading(false);
    }
  };

  const handleEdit = (item) => {
    setEditItem(item);
    setFormData({
      title: item.title,
      slug: item.slug || "",
      category: item.category || "Community & Culture",
      tag: item.tag || "Festival",
      date: item.date || "",
      time: item.time || "",
      location: item.location || "",
      taluka: item.taluka || "Veraval",
      price: item.price || "Free Entry",
      organizer: item.organizer || "",
      phone: item.phone || "",
      whatsapp: item.whatsapp || "",
      email: item.email || "",
      description: item.description || "",
      highlights: Array.isArray(item.highlights)
        ? item.highlights
        : item.highlights
        ? item.highlights.split(",").map((s) => s.trim()).filter(Boolean)
        : [],
      images: Array.isArray(item.gallery) && item.gallery.length > 0
        ? item.gallery
        : item.image
        ? [item.image]
        : [],
      status: item.status || "approved",
    });
  };

  const handleOpenCreate = () => {
    setEditItem(null);
    setFormData({
      title: "",
      slug: "",
      category: "Community & Culture",
      tag: "Festival",
      date: "",
      time: "",
      location: "",
      taluka: "Veraval",
      price: "Free Entry",
      organizer: "",
      phone: "",
      whatsapp: "",
      email: "",
      description: "",
      highlights: [],
      images: [],
      status: "approved",
    });
    setIsCreateOpen(true);
  };

  const handleTitleBlur = async () => {
    if (!formData.title.trim() || formData.slug) return;
    setCheckingSlug(true);
    const res = await resolveEventSlugForTitleAction(formData.title, editItem?.id);
    setFormData((prev) => ({ ...prev, slug: res.slug }));
    setCheckingSlug(false);
  };

  const handleSlugBlur = async () => {
    if (!formData.slug.trim()) return;
    setCheckingSlug(true);
    const res = await checkEventSlugAvailabilityAction(formData.slug, editItem?.id);
    if (!res.available) {
      setFormData((prev) => ({ ...prev, slug: res.suggestedSlug }));
    }
    setCheckingSlug(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    if (editItem) {
      await updateEventItemAction(editItem.id, {
        ...formData,
        gallery: formData.images,
        image: formData.images[0] || "/images/events/beach-fest.svg",
      });
      setEditItem(null);
    } else {
      await createEventAction(
        {
          ...formData,
          gallery: formData.images,
          image: formData.images[0] || "/images/events/beach-fest.svg",
        },
        { fromAdmin: true }
      );
      setIsCreateOpen(false);
    }

    queryClient.invalidateQueries({ queryKey: ["admin-events"] });
    setActionLoading(false);
  };

  return (
    <SidebarProvider defaultOpen={true}>
      <AdminAppSidebar />
      <SidebarInset className="bg-muted/15 flex flex-col min-h-screen">
        <header className="flex h-16 shrink-0 items-center justify-between border-b bg-background px-4">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href="/admin">Dashboard</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage>Events</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <Button
            onClick={handleOpenCreate}
            size="sm"
            className="h-9 rounded-xl text-xs font-semibold gap-1.5 shadow-xs"
          >
            <Plus className="size-4" /> Publish Event
          </Button>
        </header>

        <div className="flex-1 space-y-4 p-4 md:p-6 max-w-7xl w-full mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-2xs space-y-1">
              <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                Total Events
              </span>
              <p className="text-2xl font-black text-foreground">{data.stats?.total || 0}</p>
            </div>
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 shadow-2xs space-y-1">
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                <CheckCircle2 className="size-3.5" /> Approved
              </span>
              <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {data.stats?.approved || 0}
              </p>
            </div>
            <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 shadow-2xs space-y-1">
              <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1">
                <Clock className="size-3.5" /> Pending
              </span>
              <p className="text-2xl font-black text-amber-600 dark:text-amber-400">
                {data.stats?.pending || 0}
              </p>
            </div>
            <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4 shadow-2xs space-y-1">
              <span className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 uppercase tracking-wider flex items-center gap-1">
                <XCircle className="size-3.5" /> Rejected
              </span>
              <p className="text-2xl font-black text-rose-600 dark:text-rose-400">
                {data.stats?.rejected || 0}
              </p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground pointer-events-none" />
              <Input
                placeholder="Search event title, venue, organizer, phone..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="h-10 pl-10 rounded-xl bg-card border-border/80 text-xs shadow-2xs"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                className="h-10 rounded-xl border border-input bg-card px-3 text-xs font-medium text-foreground outline-hidden focus:ring-2 focus:ring-ring"
              >
                {STATUS_FILTERS.map((s) => (
                  <option key={s.id} value={s.id === "all" ? "All" : s.id}>
                    {s.label}
                  </option>
                ))}
              </select>

              <select
                value={tag}
                onChange={(e) => {
                  setTag(e.target.value);
                  setPage(1);
                }}
                className="h-10 rounded-xl border border-input bg-card px-3 text-xs font-medium text-foreground outline-hidden focus:ring-2 focus:ring-ring"
              >
                <option value="All">All Tags</option>
                {EVENT_TAGS.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </select>

              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                className="h-10 rounded-xl border border-input bg-card px-3 text-xs font-medium text-foreground outline-hidden focus:ring-2 focus:ring-ring"
              >
                <option value="All">All Categories</option>
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted/40 border-b text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  <tr>
                    <th className="p-3.5 pl-4">Event & Title</th>
                    <th className="p-3.5">Schedule</th>
                    <th className="p-3.5">Venue & Taluka</th>
                    <th className="p-3.5">Tag & Category</th>
                    <th className="p-3.5">Passes</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 pr-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {isPending && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-muted-foreground">
                        <Loader2 className="size-5 animate-spin mx-auto mb-1 text-primary" />
                        Loading events...
                      </td>
                    </tr>
                  )}

                  {!isPending && data.items.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-muted-foreground">
                        No events found matching current criteria.
                      </td>
                    </tr>
                  )}

                  {!isPending &&
                    data.items.map((item) => (
                      <tr key={item.id} className="hover:bg-muted/20 transition-colors">
                        <td className="p-3.5 pl-4">
                          <div className="flex items-center gap-3">
                            <div className="relative size-11 rounded-xl overflow-hidden bg-muted/40 border shrink-0">
                              <Image
                                src={item.image || "/images/events/beach-fest.svg"}
                                alt={item.title}
                                fill
                                className="object-cover"
                                unoptimized={item.image?.includes("res.cloudinary.com")}
                              />
                            </div>
                            <div className="min-w-0 max-w-[200px]">
                              <p className="font-bold text-foreground truncate">{item.title}</p>
                              <span className="text-[10px] text-muted-foreground font-mono truncate block">
                                /{item.slug}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="p-3.5">
                          <p className="font-semibold text-foreground truncate">{item.date}</p>
                          {item.time && (
                            <span className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
                              <Clock className="size-3 text-muted-foreground/70" />
                              {item.time}
                            </span>
                          )}
                        </td>
                        <td className="p-3.5">
                          <p className="font-medium text-foreground truncate max-w-[160px]">
                            {item.location}
                          </p>
                          <span className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                            <MapPin className="size-2.5 text-primary" />
                            {item.taluka}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <div className="flex flex-col gap-1 items-start">
                            <Badge variant="outline" className="text-[10px] py-0 px-1.5">
                              {item.tag}
                            </Badge>
                            <span className="text-[10px] text-muted-foreground truncate max-w-[120px]">
                              {item.category}
                            </span>
                          </div>
                        </td>
                        <td className="p-3.5 font-semibold text-foreground text-[11px]">
                          {item.price}
                        </td>
                        <td className="p-3.5">
                          <Badge
                            variant={
                              item.status === "approved"
                                ? "default"
                                : item.status === "rejected"
                                ? "destructive"
                                : "secondary"
                            }
                            className={`text-[10px] capitalize px-2 py-0.5 ${
                              item.status === "approved"
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20"
                                : item.status === "pending"
                                ? "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/20"
                                : ""
                            }`}
                          >
                            {item.status}
                          </Badge>
                        </td>
                        <td className="p-3.5 pr-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            {item.status !== "approved" && (
                              <Button
                                size="icon-xs"
                                variant="ghost"
                                title="Approve"
                                aria-label="Approve"
                                disabled={actionLoading}
                                onClick={() => handleStatusChange(item.id, "approved")}
                                className="size-7 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg"
                              >
                                <Check className="size-3.5" />
                              </Button>
                            )}

                            {item.status !== "rejected" && (
                              <Button
                                size="icon-xs"
                                variant="ghost"
                                title="Reject"
                                aria-label="Reject"
                                disabled={actionLoading}
                                onClick={() => handleStatusChange(item.id, "rejected")}
                                className="size-7 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg"
                              >
                                <X className="size-3.5" />
                              </Button>
                            )}

                            <Button
                              size="icon-xs"
                              variant="ghost"
                              title="Edit"
                              aria-label="Edit"
                              onClick={() => handleEdit(item)}
                              className="size-7 text-muted-foreground hover:text-foreground rounded-lg"
                            >
                              <Pencil className="size-3.5" />
                            </Button>

                            <Button
                              size="icon-xs"
                              variant="ghost"
                              title="Delete"
                              aria-label="Delete"
                              disabled={actionLoading}
                              onClick={() => handleDelete(item.id, item.title)}
                              className="size-7 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            {data.totalPages > 1 && (
              <div className="flex items-center justify-between p-3.5 border-t bg-muted/10 text-xs text-muted-foreground">
                <span>
                  Page {data.page} of {data.totalPages} ({data.total} total)
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={page <= 1 || isPending}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="h-8 rounded-xl text-xs"
                  >
                    Previous
                  </Button>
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
              </div>
            )}
          </div>
        </div>

        <Sheet
          open={!!editItem || isCreateOpen}
          onOpenChange={(open) => {
            if (!open) {
              setEditItem(null);
              setIsCreateOpen(false);
            }
          }}
        >
          <SheetContent side="right" className="w-full sm:max-w-xl overflow-y-auto p-4 sm:p-6">
            <SheetHeader className="px-0 pb-4 border-b">
              <SheetTitle className="text-base font-bold">
                {editItem ? "Edit Event" : "Publish New Event"}
              </SheetTitle>
              <SheetDescription className="text-xs">
                {editItem
                  ? "Update event schedule, venue, banner, or publication status."
                  : "Create and publish a new event directly to the district portal."}
              </SheetDescription>
            </SheetHeader>

            <form onSubmit={handleSave} className="space-y-4 py-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Event Title *</label>
                <Input
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  onBlur={handleTitleBlur}
                  placeholder="e.g. Somnath Beach Festival & Carnival"
                  className="h-9 rounded-xl text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-foreground flex items-center gap-1">
                    <Link2 className="size-3 text-primary" /> URL Slug *
                  </label>
                  {checkingSlug && (
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <Loader2 className="size-2.5 animate-spin" /> Verifying...
                    </span>
                  )}
                </div>
                <div className="flex items-center rounded-xl border border-input bg-card px-3 text-xs text-muted-foreground focus-within:ring-2 focus-within:ring-ring">
                  <span className="select-none text-[11px]">/events/</span>
                  <input
                    type="text"
                    required
                    value={formData.slug}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                      })
                    }
                    onBlur={handleSlugBlur}
                    placeholder="somnath-beach-fest"
                    className="h-9 w-full bg-transparent text-xs text-foreground outline-hidden pl-1 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="h-9 w-full rounded-xl border border-input bg-card px-3 text-xs"
                  >
                    {EVENT_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Tag *</label>
                  <select
                    value={formData.tag}
                    onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
                    className="h-9 w-full rounded-xl border border-input bg-card px-3 text-xs"
                  >
                    {EVENT_TAGS.map((t) => (
                      <option key={t.id} value={t.name}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Dates (From - To) *</label>
                  <DateRangeInput
                    required
                    value={formData.date}
                    onChange={(val) => setFormData({ ...formData, date: val })}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Timings (From - To)</label>
                  <TimeRangeInput
                    value={formData.time}
                    onChange={(val) => setFormData({ ...formData, time: val })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Venue & Location *</label>
                  <Input
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Chowpatty Promenade, Veraval"
                    className="h-9 rounded-xl text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Taluka *</label>
                  <select
                    value={formData.taluka}
                    onChange={(e) => setFormData({ ...formData, taluka: e.target.value })}
                    className="h-9 w-full rounded-xl border border-input bg-card px-3 text-xs"
                  >
                    {TALUKA_OPTIONS.map((t) => (
                      <option key={t.id} value={t.name}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Organizer</label>
                  <Input
                    value={formData.organizer}
                    onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
                    placeholder="Tourism & Cultural Samiti"
                    className="h-9 rounded-xl text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Passes / Entry Fee</label>
                  <Input
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="Free Entry"
                    className="h-9 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Phone</label>
                  <Input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 2876 231200"
                    className="h-9 rounded-xl text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">WhatsApp</label>
                  <Input
                    type="tel"
                    value={formData.whatsapp}
                    onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                    placeholder="912876231200"
                    className="h-9 rounded-xl text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Publication Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="h-9 w-full rounded-xl border border-input bg-card px-2 text-xs font-semibold"
                  >
                    <option value="approved">Approved</option>
                    <option value="pending">Pending</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Description</label>
                <Textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Overview of the event, key attractions, schedule details..."
                  className="rounded-xl text-xs resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Highlights & Key Attractions
                </label>
                <TagInput
                  value={formData.highlights}
                  onChange={(tags) => setFormData({ ...formData, highlights: tags })}
                  placeholder="Live Music, Food Stalls, Handicrafts"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Event Banner & Photos
                </label>
                <ImageUpload
                  value={formData.images}
                  onChange={(urls) => setFormData({ ...formData, images: urls })}
                  multiple={true}
                  maxFiles={6}
                  folder="girsomnath/events"
                  label="Upload Event Banner & Photos"
                />
              </div>

              <SheetFooter className="px-0 pt-4">
                <Button
                  type="submit"
                  disabled={actionLoading}
                  className="w-full h-10 rounded-xl text-xs font-bold gap-1.5"
                >
                  {actionLoading && <Loader2 className="size-4 animate-spin" />}
                  {editItem ? "Save Changes" : "Publish Event"}
                </Button>
              </SheetFooter>
            </form>
          </SheetContent>
        </Sheet>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default function AdminEventsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-xs text-muted-foreground">
          Loading events manager...
        </div>
      }
    >
      <AdminEventsContent />
    </Suspense>
  );
}
