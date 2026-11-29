"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ShoppingBag,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Trash2,
  Edit,
  ExternalLink,
  Loader2,
  MapPin,
  Tag,
  Phone,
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
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { ImageUpload } from "@/components/image-upload";
import { TagInput } from "@/components/ui/tag-input";
import {
  getAllMarketAdminAction,
  updateMarketItemStatusAction,
  deleteMarketItemAction,
  createMarketItemAction,
  updateMarketItemAction,
  resolveMarketSlugForTitleAction,
  checkMarketSlugAvailabilityAction,
} from "@/actions/market-actions";
import { TALUKAS, MARKET_TYPES, MARKET_CATEGORIES } from "@/lib/constants";

export default function AdminMarketplacePage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [type, setType] = useState("all");
  const [category, setCategory] = useState("all");

  const [editItem, setEditItem] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [checkingSlug, setCheckingSlug] = useState(false);
  const [slugStatus, setSlugStatus] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    type: "Rent",
    category: "Agro Machinery",
    price: "",
    location: "Kodinar",
    taluka: "Kodinar",
    seller: "",
    phone: "",
    whatsapp: "",
    email: "",
    description: "",
    features: [],
    images: [],
    status: "approved",
  });

  const { data = { items: [], total: 0, totalPages: 1, page: 1 }, isPending } = useQuery({
    queryKey: ["admin-market", page, search, status, type, category],
    queryFn: () =>
      getAllMarketAdminAction({
        page,
        limit: 10,
        search,
        status,
        type,
        category,
      }),
  });

  const handleStatusChange = async (id, newStatus) => {
    setActionLoading(true);
    await updateMarketItemStatusAction(id, newStatus);
    queryClient.invalidateQueries({ queryKey: ["admin-market"] });
    setActionLoading(false);
  };

  const handleDelete = async (id, title) => {
    if (confirm(`Are you sure you want to delete item "${title}"?`)) {
      setActionLoading(true);
      await deleteMarketItemAction(id);
      queryClient.invalidateQueries({ queryKey: ["admin-market"] });
      setActionLoading(false);
    }
  };

  const handleEdit = (item) => {
    setEditItem(item);
    setFormData({
      title: item.title,
      slug: item.slug || "",
      type: item.type || "Rent",
      category: item.category || "Agro Machinery",
      price: item.price || "",
      location: item.location || "",
      taluka: item.taluka || "Veraval",
      seller: item.seller || "",
      phone: item.phone || "",
      whatsapp: item.whatsapp || "",
      email: item.email || "",
      description: item.description || "",
      features: Array.isArray(item.features) ? item.features : [],
      images: Array.isArray(item.gallery) && item.gallery.length > 0 ? item.gallery : [item.image].filter(Boolean),
      status: item.status || "approved",
    });
    setSlugStatus("available");
  };

  const handleNewCreate = () => {
    setEditItem(null);
    setFormData({
      title: "",
      slug: "",
      type: "Rent",
      category: "Agro Machinery",
      price: "",
      location: "Veraval",
      taluka: "Veraval",
      seller: "",
      phone: "",
      whatsapp: "",
      email: "",
      description: "",
      features: [],
      images: [],
      status: "approved",
    });
    setSlugStatus(null);
    setIsCreateOpen(true);
  };

  const handleTitleBlur = async () => {
    if (!formData.title.trim() || formData.slug) return;
    setCheckingSlug(true);
    const res = await resolveMarketSlugForTitleAction(
      formData.title,
      editItem?.id || null
    );
    setFormData((prev) => ({ ...prev, slug: res.slug }));
    setSlugStatus(res.isUnique ? "available" : "assigned-nanoid");
    setCheckingSlug(false);
  };

  const handleSlugBlur = async () => {
    if (!formData.slug.trim()) return;
    setCheckingSlug(true);
    const res = await checkMarketSlugAvailabilityAction(
      formData.slug,
      editItem?.id || null
    );
    if (res.available) {
      setSlugStatus("available");
    } else {
      setFormData((prev) => ({ ...prev, slug: res.suggestedSlug }));
      setSlugStatus("assigned-nanoid");
    }
    setCheckingSlug(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      if (editItem) {
        await updateMarketItemAction(editItem.id, formData);
        setEditItem(null);
      } else {
        await createMarketItemAction(formData, { fromAdmin: true });
        setIsCreateOpen(false);
      }
      queryClient.invalidateQueries({ queryKey: ["admin-market"] });
    } catch (err) {
      alert(err.message || "Operation failed");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <SidebarProvider defaultOpen={true}>
      <AdminAppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center justify-between border-b px-4 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href="/admin">Admin</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage>Marketplace Moderation</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <Button
            size="sm"
            onClick={handleNewCreate}
            className="h-8.5 rounded-xl text-xs font-semibold gap-1.5 shadow-xs"
          >
            <Plus className="size-3.5" /> Post Item
          </Button>
        </header>

        <div className="flex flex-1 flex-col gap-4 p-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl border bg-card p-3.5 shadow-xs">
              <span className="text-[11px] font-medium text-muted-foreground uppercase">
                Total Listings
              </span>
              <div className="text-xl font-bold mt-0.5 text-foreground">{data.total}</div>
            </div>
            <div className="rounded-2xl border bg-card p-3.5 shadow-xs">
              <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400 uppercase">
                Pending Approval
              </span>
              <div className="text-xl font-bold mt-0.5 text-foreground">
                {data.items.filter((i) => i.status === "pending").length} (this page)
              </div>
            </div>
            <div className="rounded-2xl border bg-card p-3.5 shadow-xs">
              <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 uppercase">
                Active Approved
              </span>
              <div className="text-xl font-bold mt-0.5 text-foreground">
                {data.items.filter((i) => i.status === "approved").length} (this page)
              </div>
            </div>
            <div className="rounded-2xl border bg-card p-3.5 shadow-xs">
              <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400 uppercase">
                Rejected
              </span>
              <div className="text-xl font-bold mt-0.5 text-foreground">
                {data.items.filter((i) => i.status === "rejected").length} (this page)
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-card p-3.5 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row items-center gap-2.5">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search listings by title, seller, phone, location..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="h-9 pl-9 text-xs rounded-xl bg-muted/20"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <select
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    setPage(1);
                  }}
                  className="h-9 rounded-xl border border-input bg-background px-2.5 text-xs font-medium text-foreground"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending Approval</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>

                <select
                  value={type}
                  onChange={(e) => {
                    setType(e.target.value);
                    setPage(1);
                  }}
                  className="h-9 rounded-xl border border-input bg-background px-2.5 text-xs font-medium text-foreground"
                >
                  <option value="all">All Types</option>
                  {MARKET_TYPES.map((t) => {
                    const id = typeof t === "object" ? t.id : t;
                    const name = typeof t === "object" ? t.name : t;
                    return (
                      <option key={id} value={name}>
                        For {name}
                      </option>
                    );
                  })}
                </select>

                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setPage(1);
                  }}
                  className="h-9 rounded-xl border border-input bg-background px-2.5 text-xs font-medium text-foreground max-w-[140px] truncate"
                >
                  <option value="all">All Categories</option>
                  {MARKET_CATEGORIES.map((c) => {
                    const id = typeof c === "object" ? c.id : c;
                    const name = typeof c === "object" ? c.name : c;
                    return (
                      <option key={id} value={name}>
                        {name}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-border/80">
              <table className="w-full text-left text-xs">
                <thead className="bg-muted/40 text-[11px] font-semibold text-muted-foreground uppercase border-b">
                  <tr>
                    <th className="py-2.5 px-3">Item / Image</th>
                    <th className="py-2.5 px-3">Type & Price</th>
                    <th className="py-2.5 px-3">Location</th>
                    <th className="py-2.5 px-3">Seller</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {isPending && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-muted-foreground">
                        <Loader2 className="size-5 animate-spin mx-auto mb-1.5 text-primary" />
                        Loading marketplace listings...
                      </td>
                    </tr>
                  )}

                  {!isPending && data.items.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-muted-foreground">
                        No marketplace items found matching current filters.
                      </td>
                    </tr>
                  )}

                  {!isPending &&
                    data.items.map((item) => (
                      <tr key={item.id} className="hover:bg-muted/20 transition-colors">
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-2.5 min-w-[220px]">
                            <div className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-muted/40 border">
                              <Image
                                src={item.image || "/images/market/tractor.svg"}
                                alt={item.title}
                                fill
                                sizes="40px"
                                className="object-cover"
                                unoptimized={item.image?.includes("res.cloudinary.com")}
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-foreground truncate max-w-[200px]" title={item.title}>
                                {item.title}
                              </div>
                              <div className="text-[10px] text-muted-foreground font-mono flex items-center gap-1">
                                <span>/market/{item.slug}</span>
                                <Link
                                  href={`/market/${item.slug}`}
                                  target="_blank"
                                  className="text-primary hover:underline inline-flex items-center"
                                >
                                  <ExternalLink className="size-2.5 ml-0.5" />
                                </Link>
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <div className="font-bold text-emerald-600 dark:text-emerald-400">
                            {item.price}
                          </div>
                          <Badge variant="outline" className="text-[9px] mt-0.5">
                            For {item.type}
                          </Badge>
                        </td>

                        <td className="py-2.5 px-3">
                          <div className="text-foreground font-medium truncate max-w-[120px]">
                            {item.location}
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            {item.taluka}
                          </div>
                        </td>

                        <td className="py-2.5 px-3">
                          <div className="text-foreground font-medium truncate max-w-[120px]">
                            {item.seller || "Direct Owner"}
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            {item.phone}
                          </div>
                        </td>

                        <td className="py-2.5 px-3 whitespace-nowrap">
                          {item.status === "approved" && (
                            <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 text-[10px] gap-1 font-semibold">
                              <CheckCircle2 className="size-3" /> Approved
                            </Badge>
                          )}
                          {item.status === "pending" && (
                            <Badge className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 text-[10px] gap-1 font-semibold">
                              <Clock className="size-3" /> Pending
                            </Badge>
                          )}
                          {item.status === "rejected" && (
                            <Badge className="bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20 text-[10px] gap-1 font-semibold">
                              <XCircle className="size-3" /> Rejected
                            </Badge>
                          )}
                        </td>

                        <td className="py-2.5 px-3 text-right whitespace-nowrap">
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
                                <CheckCircle2 className="size-3.5" />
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
                                className="size-7 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-lg"
                              >
                                <XCircle className="size-3.5" />
                              </Button>
                            )}
                            <Button
                              size="icon-xs"
                              variant="ghost"
                              title="Edit"
                              aria-label="Edit"
                              disabled={actionLoading}
                              onClick={() => handleEdit(item)}
                              className="size-7 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg"
                            >
                              <Edit className="size-3.5" />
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
                {editItem ? "Edit Marketplace Item" : "Publish New Item"}
              </SheetTitle>
              <SheetDescription className="text-xs">
                {editItem
                  ? "Update marketplace item information, pricing, gallery photos, and status."
                  : "Create and publish a verified marketplace item directly from admin."}
              </SheetDescription>
            </SheetHeader>

            <form onSubmit={handleSave} className="space-y-4 py-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Item Title *</label>
                <Input
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  onBlur={handleTitleBlur}
                  placeholder="e.g. John Deere Tractor 5050D with Rotavator"
                  className="h-9 rounded-xl text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-foreground flex items-center gap-1">
                    <Link2 className="size-3 text-primary" /> URL Slug
                  </label>
                  {checkingSlug ? (
                    <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <Loader2 className="size-2.5 animate-spin" /> Checking...
                    </span>
                  ) : slugStatus === "available" ? (
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                      ✓ Available
                    </span>
                  ) : slugStatus === "assigned-nanoid" ? (
                    <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">
                      ✓ Made unique
                    </span>
                  ) : null}
                </div>
                <div className="flex items-center rounded-xl border border-input bg-muted/20 px-3">
                  <span className="text-xs font-mono text-muted-foreground select-none">
                    /market/
                  </span>
                  <input
                    value={formData.slug}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                      })
                    }
                    onBlur={handleSlugBlur}
                    placeholder="tractor-5050d-rotavator"
                    className="h-9 w-full bg-transparent text-xs text-foreground outline-hidden pl-1 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Listing Type *</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="h-9 w-full rounded-xl border border-input bg-card px-3 text-xs"
                  >
                    {MARKET_TYPES.map((t) => {
                      const id = typeof t === "object" ? t.id : t;
                      const name = typeof t === "object" ? t.name : t;
                      return (
                        <option key={id} value={name}>
                          For {name}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="h-9 w-full rounded-xl border border-input bg-card px-3 text-xs"
                  >
                    {MARKET_CATEGORIES.map((c) => {
                      const id = typeof c === "object" ? c.id : c;
                      const name = typeof c === "object" ? c.name : c;
                      return (
                        <option key={id} value={name}>
                          {name}
                        </option>
                      );
                    })}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Price / Rent *</label>
                  <Input
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="e.g. ₹ 1,400 / day or ₹ 25 Lakh"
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
                    {TALUKAS.map((t) => (
                      <option key={t.id} value={t.name}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Location / Area *</label>
                <Input
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g. Kodinar GIDC / Market Yard"
                  className="h-9 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Seller Name *</label>
                  <Input
                    required
                    value={formData.seller}
                    onChange={(e) => setFormData({ ...formData, seller: e.target.value })}
                    placeholder="e.g. Patel Agro Rentals"
                    className="h-9 rounded-xl text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Phone Number *</label>
                  <Input
                    required
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="e.g. +91 98790 11223"
                    className="h-9 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">WhatsApp Number</label>
                  <Input
                    type="tel"
                    value={formData.whatsapp}
                    onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                    placeholder="e.g. 919879011223"
                    className="h-9 rounded-xl text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Status *</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="h-9 w-full rounded-xl border border-input bg-card px-3 text-xs"
                  >
                    <option value="approved">Approved</option>
                    <option value="pending">Pending</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Description *</label>
                <Textarea
                  required
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detailed specifications, warranty, registration, condition..."
                  className="rounded-xl text-xs resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Key Features</label>
                <TagInput
                  value={formData.features}
                  onChange={(tags) => setFormData({ ...formData, features: tags })}
                  placeholder="e.g. 50 HP Engine, 42-Blade Rotavator"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Marketplace Photos & Equipment Views
                </label>
                <ImageUpload
                  value={formData.images}
                  onChange={(urls) => setFormData({ ...formData, images: urls })}
                  multiple={true}
                  maxFiles={6}
                  folder="girsomnath/market"
                  label="Upload Item Photos"
                  description="Upload up to 6 high-resolution pictures"
                />
              </div>

              <SheetFooter className="px-0 pt-3 border-t">
                <Button
                  type="submit"
                  disabled={actionLoading}
                  className="w-full h-10 rounded-xl text-xs font-bold gap-1.5"
                >
                  {actionLoading && <Loader2 className="size-3.5 animate-spin" />}
                  {editItem ? "Save Changes" : "Publish Item"}
                </Button>
              </SheetFooter>
            </form>
          </SheetContent>
        </Sheet>
      </SidebarInset>
    </SidebarProvider>
  );
}
