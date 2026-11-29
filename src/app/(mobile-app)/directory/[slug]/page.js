import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  Share2,
  BookmarkPlus,
  Compass,
  CheckCircle2,
  Building2,
  MessageCircle,
  ExternalLink,
  Images,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getDirectoryItemAction } from "@/actions/directory-actions";
import { getCurrentUserAction } from "@/actions/auth-actions";
import { ContactActionButtons, ContactPhoneLink } from "@/components/contact-action-buttons";
import { ShareButton } from "@/components/share-button";

export async function generateMetadata({ params }) {
  await connection();
  const { slug } = await params;
  const [item, currentUser] = await Promise.all([
    getDirectoryItemAction(slug),
    getCurrentUserAction(),
  ]);

  if (!item || item.status !== "approved") {
    return {
      title: "Contact Not Found | Gir Somnath District Directory",
      description:
        "The requested listing could not be found in the Gir Somnath district directory.",
    };
  }

  const locationStr =
    item.town && item.taluka && item.town.toLowerCase() !== item.taluka.toLowerCase()
      ? `${item.town}, ${item.taluka}`
      : item.town || item.taluka || "Gir Somnath";

  const title = `${item.name} in ${locationStr}, Gir Somnath | Contact Number & Address`;
  const description = `${item.name} in ${locationStr}, Gir Somnath. Category: ${item.category}. Phone: ${item.phone}. Address: ${item.address}. Find phone numbers, WhatsApp, timings, and services in Gir Somnath district.`;
  const canonicalUrl = `https://girsomnath.in/directory/${item.slug || slug}`;
  const ogImage =
    item.image || item.gallery?.[0] || "https://girsomnath.in/images/directory/shops.svg";

  return {
    title,
    description,
    keywords: [
      item.name,
      `${item.name} in ${locationStr}`,
      `${item.name} in Gir Somnath`,
      `${item.name} in Veraval`,
      `${item.name} contact number`,
      `${item.name} phone number`,
      `${item.name} address`,
      `${item.category} in ${locationStr}`,
      `${item.category} in Gir Somnath`,
      `${item.category} in Veraval`,
      `${locationStr} contact number`,
      `${item.taluka} directory`,
      "Gir Somnath directory",
      "Gir Somnath contact number",
      ...(item.services || []),
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${item.name} - ${item.category} in ${locationStr}, Gir Somnath`,
      description,
      url: canonicalUrl,
      siteName: "Gir Somnath District Portal",
      images: [
        {
          url: ogImage,
          width: 800,
          height: 600,
          alt: `${item.name} in ${locationStr}, Gir Somnath`,
        },
      ],
      locale: "en_IN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${item.name} in ${locationStr}, Gir Somnath`,
      description: `Phone: ${item.phone} | ${item.address}`,
      images: [ogImage],
    },
  };
}

function DirectoryDetailSkeleton() {
  return (
    <div className="flex flex-col space-y-3.5 px-3.5 py-2 animate-pulse">
      <div className="h-5 w-32 bg-muted/50 rounded-md" />
      <div className="h-36 w-full bg-muted/40 rounded-2xl" />
      <div className="h-44 w-full bg-muted/30 rounded-2xl" />
    </div>
  );
}

export default function DirectoryDetailPage({ params }) {
  return (
    <Suspense fallback={<DirectoryDetailSkeleton />}>
      <DirectoryDetailContent params={params} />
    </Suspense>
  );
}

async function DirectoryDetailContent({ params }) {
  await connection();
  const { slug } = await params;
  const [item, currentUser] = await Promise.all([
    getDirectoryItemAction(slug),
    getCurrentUserAction(),
  ]);

  if (!item || item.status !== "approved") {
    notFound();
  }

  const locationStr =
    item.town && item.taluka && item.town.toLowerCase() !== item.taluka.toLowerCase()
      ? `${item.town}, ${item.taluka}`
      : item.town || item.taluka || "Gir Somnath";

  const whatsappNumber =
    item.whatsapp || item.phone?.replace(/[^0-9]/g, "") || "";

  const mapQuery = encodeURIComponent(
    `${item.name}, ${item.address}, ${locationStr}, Gir Somnath, Gujarat`
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: item.name,
    image:
      item.gallery && item.gallery.length > 0
        ? item.gallery
        : [item.image || "https://girsomnath.in/images/directory/shops.svg"],
    telephone: item.phone,
    email: item.email || undefined,
    url: `https://girsomnath.in/directory/${item.slug || slug}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: item.address,
      addressLocality: item.town || item.taluka,
      addressRegion: "Gujarat",
      addressCountry: "IN",
    },
    openingHours: item.timing || undefined,
    description:
      item.description ||
      `${item.category} located in ${locationStr}, Gir Somnath, Gujarat. Contact: ${item.phone}.`,
    priceRange: "₹₹",
    areaServed: {
      "@type": "AdministrativeArea",
      name: `${item.taluka}, Gir Somnath, Gujarat`,
    },
  };

  const galleryImages =
    Array.isArray(item.gallery) && item.gallery.length > 0
      ? item.gallery
      : item.image
      ? [item.image]
      : [];

  return (
    <div className="flex flex-col space-y-3.5 px-3.5 py-2">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="flex items-center justify-between">
        <Link
          href="/directory"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors p-1 -ml-1 rounded-lg"
        >
          <ArrowLeft className="size-4" /> Back to Directory
        </Link>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Bookmark"
            className="size-8 rounded-full"
          >
            <BookmarkPlus className="size-4 text-muted-foreground" />
          </Button>
          <ShareButton
            title={`${item.name} - Gir Somnath Directory`}
            text={`Check out ${item.name} (${item.category}) in ${locationStr}, Gir Somnath`}
            className="size-8"
          />
        </div>
      </div>

      <Card className="overflow-hidden border-border/80 bg-card p-4 shadow-xs gap-3.5">
        <div className="flex items-start gap-3.5">
          <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl border border-border/80 bg-muted/40 shadow-xs">
            <Image
              src={item.image || "/images/directory/shops.svg"}
              alt={`${item.name} in ${locationStr}, Gir Somnath`}
              width={64}
              height={64}
              priority
              className="size-full object-cover"
              unoptimized={item.image?.includes("res.cloudinary.com")}
            />
          </div>
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h1 className="text-base font-bold text-foreground leading-snug">
                {item.name}
              </h1>
              {item.verified && (
                <Badge
                  variant="secondary"
                  className="gap-1 px-1.5 py-0 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400"
                >
                  <CheckCircle2 className="size-3" /> Verified
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <Badge
                variant="outline"
                className="px-2 py-0.5 text-[10px] font-medium border-border/80 bg-muted/30"
              >
                {item.category}
              </Badge>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <MapPin className="size-3 text-primary" /> {locationStr}, Dist. Gir Somnath
              </span>
            </div>
          </div>
        </div>

        <ContactActionButtons
          phone={item.phone}
          whatsapp={whatsappNumber}
          callLabel="Call Primary"
          whatsappLabel="WhatsApp"
          whatsappMessage={`Hello, I found your listing "${item.name}" on Gir Somnath directory.`}
          initialUser={currentUser}
          title={item.name}
        />
      </Card>

      <Card className="border-border/80 bg-card p-4 shadow-xs space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <Building2 className="size-3.5 text-primary" /> Contact Details & Location
        </h2>

        <div className="space-y-2.5 text-xs">
          <div className="flex items-start gap-2.5">
            <Phone className="size-4 text-primary shrink-0 mt-0.5" />
            <div className="flex flex-col">
              <span className="text-[10px] text-muted-foreground">Phone Number</span>
              <ContactPhoneLink
                phone={item.phone}
                initialUser={currentUser}
                className="font-semibold text-foreground hover:underline"
              >
                {item.phone}
              </ContactPhoneLink>
              {item.altPhone && (
                <ContactPhoneLink
                  phone={item.altPhone}
                  initialUser={currentUser}
                  className="text-muted-foreground text-[11px] mt-0.5 hover:underline"
                >
                  Alternate: {item.altPhone}
                </ContactPhoneLink>
              )}
            </div>
          </div>

          {item.email && (
            <div className="flex items-start gap-2.5">
              <Mail className="size-4 text-primary shrink-0 mt-0.5" />
              <div className="flex flex-col">
                <span className="text-[10px] text-muted-foreground">Email Address</span>
                <a
                  href={`mailto:${item.email}`}
                  className="font-semibold text-foreground hover:underline"
                >
                  {item.email}
                </a>
              </div>
            </div>
          )}

          <div className="flex items-start gap-2.5">
            <Clock className="size-4 text-primary shrink-0 mt-0.5" />
            <div className="flex flex-col">
              <span className="text-[10px] text-muted-foreground">Operating Hours</span>
              <span className="font-medium text-foreground">
                {item.timing || "09:00 AM - 08:00 PM"}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <MapPin className="size-4 text-primary shrink-0 mt-0.5" />
            <div className="flex flex-col flex-1">
              <span className="text-[10px] text-muted-foreground">Full Address</span>
              <span className="font-medium text-foreground leading-relaxed">
                {item.address}, {locationStr}, Gir Somnath, Gujarat
              </span>
              <a
                href={`https://maps.google.com/?q=${mapQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline mt-1"
              >
                <span>View on Google Maps</span>
                <ExternalLink className="size-3" />
              </a>
            </div>
          </div>
        </div>
      </Card>

      {galleryImages.length > 1 && (
        <Card className="border-border/80 bg-card p-4 shadow-xs space-y-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Images className="size-3.5 text-primary" /> Photos & Gallery ({galleryImages.length})
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {galleryImages.map((imgUrl, gIdx) => (
              <a
                key={`gallery-${gIdx}`}
                href={imgUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-square rounded-xl overflow-hidden border border-border/80 bg-muted/30 shadow-2xs"
              >
                <Image
                  src={imgUrl}
                  alt={`${item.name} photo ${gIdx + 1}`}
                  fill
                  sizes="(max-width: 640px) 33vw, 25vw"
                  className="object-cover transition-transform duration-200 group-hover:scale-105"
                  unoptimized={imgUrl.includes("res.cloudinary.com")}
                />
              </a>
            ))}
          </div>
        </Card>
      )}

      {item.description && (
        <Card className="border-border/80 bg-card p-4 shadow-xs space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Compass className="size-3.5 text-primary" /> Overview & About
          </h2>
          <p className="text-xs text-foreground/85 leading-relaxed whitespace-pre-line">
            {item.description}
          </p>
        </Card>
      )}

      {item.services && item.services.length > 0 && (
        <Card className="border-border/80 bg-card p-4 shadow-xs space-y-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-primary" /> Services & Specializations
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {item.services.map((srv, idx) => (
              <Badge
                key={idx}
                variant="secondary"
                className="px-2.5 py-1 text-xs font-medium"
              >
                {srv}
              </Badge>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
