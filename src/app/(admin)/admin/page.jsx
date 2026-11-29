"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Users,
  PhoneCall,
  Calendar,
  ShoppingBag,
  Megaphone,
  Compass,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Clock,
  CheckCircle2,
  Phone,
  UserCheck,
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getAdminDashboardStatsAction } from "@/actions/user-actions";
import { SIGHTS_DATA } from "@/lib/sights-data";

const DEFAULT_STATS = {
  users: { total: 0, admins: 0 },
  directory: { total: 0, pending: 0, approved: 0 },
  events: { total: 0, pending: 0, approved: 0 },
  market: { total: 0, pending: 0, approved: 0 },
  classifieds: { total: 0, pending: 0, approved: 0 },
  totalPending: 0,
};

function AdminDashboardContent() {
  const { data: result } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: getAdminDashboardStatsAction,
  });

  const stats = result?.stats || DEFAULT_STATS;
  const recentUsers = result?.recentUsers || [];

  const cards = [
    {
      title: "Registered Citizens",
      total: stats.users.total,
      pending: 0,
      subtext: `${stats.users.admins} admin(s) configured`,
      href: "/admin/users",
      icon: Users,
      color: "text-purple-600 bg-purple-500/10 border-purple-500/20",
    },
    {
      title: "Directory Listings",
      total: stats.directory.total,
      pending: stats.directory.pending,
      subtext: `${stats.directory.approved} approved merchants`,
      href: "/admin/directory",
      icon: PhoneCall,
      color: "text-blue-600 bg-blue-500/10 border-blue-500/20",
    },
    {
      title: "Events & Festivals",
      total: stats.events.total,
      pending: stats.events.pending,
      subtext: `${stats.events.approved} approved gatherings`,
      href: "/admin/events",
      icon: Calendar,
      color: "text-amber-600 bg-amber-500/10 border-amber-500/20",
    },
    {
      title: "Marketplace Listings",
      total: stats.market.total,
      pending: stats.market.pending,
      subtext: `${stats.market.approved} approved items`,
      href: "/admin/marketplace",
      icon: ShoppingBag,
      color: "text-emerald-600 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      title: "Classified Ads",
      total: stats.classifieds.total,
      pending: stats.classifieds.pending,
      subtext: `${stats.classifieds.approved} approved ads`,
      href: "/admin/classifieds",
      icon: Megaphone,
      color: "text-rose-600 bg-rose-500/10 border-rose-500/20",
    },
    {
      title: "Top Sights & Heritage",
      total: SIGHTS_DATA.length,
      pending: 0,
      subtext: "Somnath, Gir Safari, Beaches",
      href: "/sights",
      icon: Compass,
      color: "text-cyan-600 bg-cyan-500/10 border-cyan-500/20",
    },
  ];

  return (
    <SidebarProvider defaultOpen={true}>
      <AdminAppSidebar />
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem className="hidden md:block">
                  <BreadcrumbLink href="/admin">Gir Somnath District</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator className="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage>Admin Dashboard</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>

        <div className="flex flex-1 flex-col gap-4 p-4">
          {stats.totalPending > 0 && (
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 p-4">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <AlertCircle className="size-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    {stats.totalPending} Item(s) Pending Approval
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Submissions awaiting verification across directory, events, market & classifieds.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {stats.directory.pending > 0 && (
                  <Button size="sm" variant="outline" render={<Link href="/admin/directory" />} className="h-8 text-xs rounded-lg">
                    Directory ({stats.directory.pending})
                  </Button>
                )}
                {stats.events.pending > 0 && (
                  <Button size="sm" variant="outline" render={<Link href="/admin/events" />} className="h-8 text-xs rounded-lg">
                    Events ({stats.events.pending})
                  </Button>
                )}
                {stats.market.pending > 0 && (
                  <Button size="sm" variant="outline" render={<Link href="/admin/marketplace" />} className="h-8 text-xs rounded-lg">
                    Market ({stats.market.pending})
                  </Button>
                )}
                {stats.classifieds.pending > 0 && (
                  <Button size="sm" variant="outline" render={<Link href="/admin/classifieds" />} className="h-8 text-xs rounded-lg">
                    Classifieds ({stats.classifieds.pending})
                  </Button>
                )}
              </div>
            </div>
          )}

          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.title}
                  href={card.href}
                  className="group relative rounded-2xl border border-border bg-card p-4 shadow-xs transition-all hover:border-primary/50 hover:shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-muted-foreground">
                        {card.title}
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-foreground">
                          {card.total}
                        </span>
                        {card.pending > 0 && (
                          <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30 text-[10px] font-bold">
                            {card.pending} pending
                          </Badge>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-1">
                        {card.subtext}
                      </p>
                    </div>

                    <div className={`size-10 rounded-xl border flex items-center justify-center shrink-0 ${card.color}`}>
                      <Icon className="size-5" />
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-1 text-[11px] font-semibold text-primary group-hover:translate-x-1 transition-transform">
                    <span>Manage section</span>
                    <ArrowRight className="size-3" />
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-foreground">
                    Recently Registered Users
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Latest citizens and accounts created on Gir Somnath portal.
                  </p>
                </div>
                <Button size="sm" variant="outline" render={<Link href="/admin/users" />} className="h-8 text-xs rounded-lg">
                  View All Users
                </Button>
              </div>

              {recentUsers.length === 0 ? (
                <div className="py-6 text-center text-xs text-muted-foreground">
                  No users registered yet.
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {recentUsers.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between py-2.5 hover:bg-muted/30 px-2 rounded-xl transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="size-8 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-xs">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-foreground">
                            {user.name}
                          </div>
                          <div className="flex items-center gap-1 text-[11px] text-muted-foreground font-mono">
                            <Phone className="size-2.5" />
                            <span>+91 {user.phone}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {user.role === "admin" ? (
                          <Badge className="bg-purple-600/15 text-purple-700 dark:text-purple-400 border-purple-600/30 text-[10px] font-bold">
                            <ShieldCheck className="size-3 mr-1" /> Admin
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-muted-foreground text-[10px]">
                            <UserCheck className="size-3 mr-1" /> Citizen
                          </Badge>
                        )}
                        <span className="text-[10px] text-muted-foreground hidden sm:inline">
                          {new Date(user.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-border bg-card p-4 shadow-xs space-y-3">
              <div>
                <h2 className="text-sm font-bold text-foreground">
                  District Portal Overview
                </h2>
                <p className="text-xs text-muted-foreground">
                  System status and taluka jurisdiction.
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40 border border-border/60">
                  <span className="text-muted-foreground">Jurisdiction</span>
                  <span className="font-semibold text-foreground">Gir Somnath District</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40 border border-border/60">
                  <span className="text-muted-foreground">Talukas Covered</span>
                  <span className="font-semibold text-foreground">6 (Veraval HQ)</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40 border border-border/60">
                  <span className="text-muted-foreground">PWA & Caching</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="size-3" /> Active
                  </span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-muted/40 border border-border/60">
                  <span className="text-muted-foreground">Admin Session</span>
                  <span className="font-semibold text-foreground flex items-center gap-1">
                    <ShieldCheck className="size-3 text-purple-600" /> Authenticated
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-border">
                <Button
                  render={<Link href="/" target="_blank" />}
                  variant="outline"
                  className="w-full text-xs rounded-xl h-9 font-semibold gap-1.5"
                >
                  <span>Open Citizen Portal Front</span>
                  <ArrowRight className="size-3" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-xs text-muted-foreground">
          Loading dashboard...
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
