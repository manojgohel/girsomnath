"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Calendar,
  ShoppingBag,
  Megaphone,
  PhoneCall,
  Compass,
  MapPin,
  ShieldAlert,
  ChevronRight,
  Sparkles,
  ExternalLink,
  Phone,
  ArrowUpRight,
  SunMedium,
  Search,
  ArrowRight
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PwaInstallBanner } from "@/components/pwa-install-banner";
import { useLanguage } from "@/components/language-provider";
import { useQuery } from "@tanstack/react-query";
import { getCurrentUserAction } from "@/actions/auth-actions";
import { SIGHTS_DATA } from "@/lib/sights-data";
import {
  TALUKAS,
  CULTURAL_STATS,
  EMERGENCY_NUMBERS,
} from "@/lib/constants";

export default function Home() {
  const router = useRouter();
  const { isGujarati, t } = useLanguage();
  const [quickQuery, setQuickQuery] = useState("");

  const { data: user } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUserAction,
  });

  const handleSearch = (e) => {
    e.preventDefault();
    if (!quickQuery.trim()) return;
    router.push(`/directory?q=${encodeURIComponent(quickQuery.trim())}`);
  };

  const QUICK_ACTIONS = [
    {
      label: isGujarati ? "ડિરેક્ટરી" : "Directory",
      sub: isGujarati ? "સંપર્ક નંબર" : "Contacts",
      icon: PhoneCall,
      href: "/directory",
      color: "from-amber-500/20 to-orange-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30",
    },
    {
      label: isGujarati ? "ઇવેન્ટ્સ" : "Events",
      sub: isGujarati ? "મેળા-ઉત્સવો" : "Festivals",
      icon: Calendar,
      href: "/events",
      color: "from-orange-500/20 to-rose-500/10 text-orange-700 dark:text-orange-400 border-orange-500/30",
    },
    {
      label: isGujarati ? "બજાર" : "Market",
      sub: isGujarati ? "ખરીદો/વેચો" : "Buy & Sell",
      icon: ShoppingBag,
      href: "/market",
      color: "from-emerald-500/20 to-teal-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    },
    {
      label: isGujarati ? "જાહેરાત" : "Classifieds",
      sub: isGujarati ? "નોકરી-મકાન" : "Jobs & Rent",
      icon: Megaphone,
      href: "/classifieds",
      color: "from-blue-500/20 to-indigo-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30",
    },
  ];

  return (
    <div className="flex flex-col space-y-4 px-3.5 py-2.5">
      <PwaInstallBanner />

      <div className="relative overflow-hidden rounded-3xl border border-amber-600/30 bg-linear-to-br from-amber-500/20 via-orange-500/10 to-amber-700/25 p-4 shadow-sm">
        <div className="absolute -right-8 -top-8 size-36 rounded-full bg-amber-500/15 blur-2xl pointer-events-none" />
        <div className="relative space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex size-2 rounded-full bg-amber-600 animate-ping" />
              <span className="text-[10.5px] font-bold text-amber-800 dark:text-amber-300 uppercase tracking-widest">
                {isGujarati ? "જિલ્લા ડિજિટલ પોર્ટલ" : "District Digital Portal"}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-amber-900 dark:text-amber-200 bg-amber-500/20 border border-amber-600/30 px-2.5 py-0.5 rounded-full shrink-0 shadow-2xs">
              <span className="size-1.5 rounded-full bg-amber-600 dark:bg-amber-400" /> GJ-32
            </span>
          </div>

          <div className="flex items-start gap-3">
            <div className="relative flex size-12 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-amber-600 via-orange-600 to-amber-700 text-white shadow-md ring-2 ring-amber-400/40">
              <SunMedium className="size-7 text-amber-100 animate-pulse" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base font-bold text-foreground tracking-tight leading-snug">
                {user?.name
                  ? (isGujarati ? `સ્વાગત છે, ${user.name}` : `Welcome, ${user.name}`)
                  : t("home", "welcomeTitle", "Welcome to Gir Somnath")}
              </h1>
              <p className="text-[11px] text-muted-foreground mt-0.5 leading-tight">
                {t("home", "welcomeSubtitle", "Land of Somnath Jyotirlinga, Gir Kesar Mango & Asiatic Lions")}
              </p>
            </div>
          </div>

          <form onSubmit={handleSearch} className="relative pt-1">
            <div className="relative flex items-center">
              <Search className="absolute left-3 size-4 text-muted-foreground pointer-events-none" />
              <Input
                type="text"
                placeholder={isGujarati ? "ડિરેક્ટરી, સેવા, ડોક્ટર કે વ્યવસાય શોધો..." : "Search directory, doctors, shops & services..."}
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                className="h-10 pl-9 pr-20 rounded-xl bg-background/90 backdrop-blur-sm border-amber-600/30 text-xs shadow-2xs focus-visible:ring-amber-500"
              />
              <Button
                type="submit"
                size="sm"
                className="absolute right-1 h-8 rounded-lg px-2.5 text-[11px] font-semibold bg-amber-600 hover:bg-amber-700 text-white"
              >
                {isGujarati ? "શોધો" : "Search"}
              </Button>
            </div>
          </form>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {QUICK_ACTIONS.map((action, idx) => {
          const Icon = action.icon;
          return (
            <Link
              key={idx}
              href={action.href}
              className={`flex flex-col items-center justify-center p-2.5 rounded-2xl border bg-linear-to-b ${action.color} text-center shadow-2xs hover:scale-[1.03] transition-all active:scale-95`}
            >
              <div className="flex size-9 items-center justify-center rounded-xl bg-background shadow-xs mb-1.5">
                <Icon className="size-4.5" />
              </div>
              <span className="text-[11px] font-bold leading-tight">{action.label}</span>
              <span className="text-[8.5px] text-muted-foreground leading-tight mt-0.5">{action.sub}</span>
            </Link>
          );
        })}
      </div>

      <Card className="relative overflow-hidden border-amber-500/30 bg-card p-3.5 gap-3 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="flex size-2 rounded-full bg-amber-600" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              {t("home", "saurashtraHeritage", "Saurashtra Heritage & Gateway")}
            </span>
          </div>
          <Badge variant="outline" className="text-[10px] border-amber-500/40 text-amber-800 dark:text-amber-300 font-semibold bg-amber-500/10">
            {t("home", "sacredLand", "પવિત્ર ભૂમિ")}
          </Badge>
        </div>

        <div>
          <div className="flex items-center gap-1.5">
            <h2 className="text-base font-bold text-foreground tracking-tight font-serif leading-none">
              Gir Somnath
            </h2>
            <Badge className="bg-amber-600 text-white px-1.5 py-0 text-[10px] font-bold hover:bg-amber-700">
              .in
            </Badge>
          </div>
          <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
            {t("home", "portalDesc", "Civic and cultural gateway connecting local vyapar, cultural events, agricultural mandis, and travel guides.")}
          </p>
        </div>

        <div className="grid grid-cols-4 gap-1.5 pt-1 border-t border-amber-500/20">
          {CULTURAL_STATS.map((stat, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-1.5 text-center"
            >
              <p className="text-[8.5px] uppercase font-bold text-amber-800 dark:text-amber-300 truncate">
                {stat.label}
              </p>
              <p className="text-[11px] font-bold text-foreground truncate mt-0.5">
                {stat.value}
              </p>
              <p className="text-[8px] text-muted-foreground truncate">
                {stat.sub}
              </p>
            </div>
          ))}
        </div>

        <div className="border-t border-border/60 pt-2 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-semibold text-foreground flex items-center gap-1">
              <MapPin className="size-3 text-amber-600 dark:text-amber-400" /> {t("home", "talukasTitle", "Administrative Talukas")}
            </span>
            <span className="text-[9.5px] text-muted-foreground font-medium">{t("home", "talukasCount", "6 Talukas")}</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {TALUKAS.map((taluka) => (
              <Link
                key={taluka.id}
                href={`/directory?taluka=${encodeURIComponent(taluka.name)}`}
                className="flex items-center justify-between rounded-xl border border-amber-600/30 bg-amber-500/5 px-2.5 py-1.5 text-[11px] font-semibold text-foreground transition-all hover:bg-amber-500/15 hover:border-amber-600/50 active:scale-95 shadow-2xs"
              >
                <span className="truncate">{t("talukas", taluka.name, taluka.name)}</span>
                <ChevronRight className="size-3 text-amber-600 dark:text-amber-400 shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      </Card>

      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
            <Compass className="size-3.5 text-amber-600" /> {t("home", "sightsTitle", "Top Sights & Attractions")}
          </span>
          <Link href="/sights" className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400 hover:underline">
            {t("common", "viewAll", "View All")} <ArrowRight className="size-3" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {SIGHTS_DATA.slice(0, 2).map((sight) => (
            <Link
              key={sight.id}
              href={`/sights/${sight.id}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-xs hover:border-amber-600/40 transition-all active:scale-[0.98]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted/30">
                <Image
                  src={sight.image}
                  alt={sight.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                  sizes="(max-width: 640px) 50vw, 220px"
                />
                <span className="absolute top-1.5 right-1.5 rounded-md bg-black/60 px-1.5 py-0.5 text-[9px] font-bold text-white backdrop-blur-xs">
                  ★ {sight.rating}
                </span>
              </div>
              <div className="p-2.5 space-y-1">
                <h4 className="text-[11px] font-bold text-foreground truncate group-hover:text-amber-700 dark:group-hover:text-amber-400">
                  {sight.name}
                </h4>
                <p className="text-[9.5px] text-muted-foreground flex items-center gap-1 truncate">
                  <MapPin className="size-2.5 text-amber-600 shrink-0" />
                  {sight.location}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <Card className="border-border/80 bg-card p-3.5 gap-3 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-lg bg-red-500/10 text-red-600 dark:text-red-400">
              <ShieldAlert className="size-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-foreground leading-none">
                {t("common", "emergency", "Emergency & Helplines")}
              </h3>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                {isGujarati ? "૨૪/૭ નાગરિક આપાતકાલીન સેવા" : "Direct 24/7 Citizen Assistance"}
              </p>
            </div>
          </div>
          <Badge variant="outline" className="text-[9px] border-border/70 font-semibold bg-muted/40">
            {isGujarati ? "૨૪x૭ મફત" : "24x7 Free"}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {EMERGENCY_NUMBERS.map((item) => (
            <a
              key={item.label}
              href={`tel:${item.number}`}
              className="flex items-center justify-between rounded-xl bg-muted/30 p-2.5 border border-border/70 hover:bg-muted/70 hover:border-amber-600/40 transition-colors active:scale-95"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-foreground truncate">{item.label}</p>
                <p className="text-[9px] text-muted-foreground truncate">{item.sub}</p>
              </div>
              <div className="flex items-center gap-1 font-mono font-bold text-xs text-amber-700 dark:text-amber-300 bg-amber-500/10 px-2 py-1 rounded-lg shrink-0">
                <Phone className="size-3" />
                <span>{item.number}</span>
              </div>
            </a>
          ))}
        </div>
      </Card>

      <Card className="overflow-hidden border-border/80 bg-card p-3.5 gap-3 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-lg bg-amber-600/10 text-amber-700 dark:text-amber-400">
              <MapPin className="size-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-foreground leading-none">
                {t("home", "interactiveMap", "District Interactive Map")}
              </h3>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                {t("home", "exploreRegion", "Explore Coastal Saurashtra Region")}
              </p>
            </div>
          </div>
          <a
            href="https://www.google.com/maps/place/Gir+Somnath,+Gujarat"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 dark:text-amber-400 hover:underline"
          >
            {t("home", "fullMap", "Full Map")} <ExternalLink className="size-3" />
          </a>
        </div>
        <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border/70 bg-muted/40 shadow-inner">
          <iframe
            title="Gir Somnath District Map"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d476686.0465355403!2d70.2928503859736!3d20.89201594951167!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bfd2f1f440742f5%3A0xe7a508920bb35324!2sGir%20Somnath%2C%20Gujarat!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
            className="size-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </Card>

      <p className="text-[10px] text-center text-muted-foreground leading-relaxed px-2">
        {t("home", "footerWarning", "Gir Somnath.in is an independent community portal and is not an official government website or affiliated with any government department, entity, or scheme. It is an informational directory and utility platform for the citizens of Gir Somnath district. We are not responsible for any kind of relation, deal, transaction, or agreement made between users.")}
      </p>

      <div className="-mx-3.5 -mb-4 overflow-hidden pt-2">
        <div className="relative aspect-[4.4/1] w-full">
          <Image
            src="/images/footer-image-gir-somnath.png"
            alt={isGujarati ? "ગીર સોમનાથ ધરોહર પેનોરમા" : "Gir Somnath Heritage Panorama"}
            fill
            className="object-cover object-bottom"
            sizes="(max-width: 768px) 100vw, 450px"
          />
        </div>
      </div>
    </div>
  );
}
