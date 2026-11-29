import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Phone,
  MessageCircle,
  Share2,
  Users,
  Sparkles,
  CheckCircle2,
  Images,
  Tag,
  Mail,
  ExternalLink,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getEventItemAction } from "@/actions/event-actions";
import { getCurrentUserAction } from "@/actions/auth-actions";
import { ContactActionButtons } from "@/components/contact-action-buttons";
import { ShareButton } from "@/components/share-button";

export async function generateMetadata({ params }) {
  await connection();
  const { slug } = await params;
  const event = await getEventItemAction(slug);

  if (!event) {
    return {
      title: "Event Not Found | Gir Somnath District Events",
      description:
        "The requested event could not be found.",
    };
  }

  const title = `${event.title} in ${event.taluka || "Veraval"}, Gir Somnath | Dates, Timings & Details`;
  const description = `${event.title} happening on ${event.date} at ${event.location}, ${event.taluka || "Gir Somnath"}. Category: ${event.category}. Entry: ${event.price}. Timings: ${event.time || "Full Day"}. Contact: ${event.phone || event.organizer}.`;
  const canonicalUrl = `https://girsomnath.in/events/${event.slug || slug}`;
  const ogImage =
    event.image || event.gallery?.[0] || "https://girsomnath.in/images/events/beach-fest.svg";

  return {
    title,
    description,
    keywords: [
      event.title,
      `${event.title} in Gir Somnath`,
      `${event.title} in ${event.taluka || "Veraval"}`,
      `${event.title} dates`,
      `${event.title} tickets`,
      `${event.title} entry fee`,
      `${event.category} in Gir Somnath`,
      `${event.tag} in Gir Somnath`,
      "Gir Somnath events",
      "Veraval festivals",
      "Somnath temple events",
      "Gir Somnath district gatherings",
      ...(event.highlights || []),
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${event.title} | Gir Somnath District Events`,
      description,
      url: canonicalUrl,
      siteName: "Gir Somnath District Portal",
      images: [
        {
          url: ogImage,
          width: 800,
          height: 600,
          alt: `${event.title} in Gir Somnath`,
        },
      ],
      locale: "en_IN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${event.title} | Gir Somnath Events`,
      description: `${event.date} | ${event.location} | ${event.price}`,
      images: [ogImage],
    },
  };
}

function EventDetailSkeleton() {
  return (
    <div className="flex flex-col space-y-3.5 px-3.5 py-2 animate-pulse">
      <div className="h-5 w-32 bg-muted/50 rounded-md" />
      <div className="h-48 w-full bg-muted/40 rounded-2xl" />
      <div className="h-36 w-full bg-muted/30 rounded-2xl" />
    </div>
  );
}

export default function EventDetailPage({ params }) {
  return (
    <Suspense fallback={<EventDetailSkeleton />}>
      <EventDetailContent params={params} />
    </Suspense>
  );
}

async function EventDetailContent({ params }) {
  await connection();
  const { slug } = await params;
  const [event, currentUser] = await Promise.all([
    getEventItemAction(slug),
    getCurrentUserAction(),
  ]);

  if (!event) {
    notFound();
  }

  const whatsappNumber =
    event.whatsapp || event.phone?.replace(/[^0-9]/g, "") || "";

  const mapQuery = encodeURIComponent(
    `${event.title}, ${event.location}, ${event.taluka || "Gir Somnath"}, Gujarat`
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    startDate: event.date,
    endDate: event.date,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: event.location,
      address: {
        "@type": "PostalAddress",
        addressLocality: event.taluka || "Veraval",
        addressRegion: "Gujarat",
        addressCountry: "IN",
      },
    },
    image:
      event.gallery && event.gallery.length > 0
        ? event.gallery
        : [event.image || "https://girsomnath.in/images/events/beach-fest.svg"],
    description:
      event.description ||
      `${event.title} at ${event.location}, Gir Somnath. Organized by ${event.organizer || "Community Samiti"}.`,
    offers: {
      "@type": "Offer",
      price: event.price?.replace(/[^0-9]/g, "") || "0",
      priceCurrency: "INR",
      name: event.price || "Free Entry",
      availability: "https://schema.org/InStock",
      url: `https://girsomnath.in/events/${event.slug || slug}`,
    },
    organizer: {
      "@type": "Organization",
      name: event.organizer || "District Samiti",
      telephone: event.phone || undefined,
    },
  };

  const allImages = [
    ...(event.image ? [event.image] : []),
    ...(event.gallery || []).filter((g) => g !== event.image),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="flex flex-col space-y-3.5 px-3.5 py-2">
        <div className="flex items-center justify-between">
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors p-1 -ml-1 rounded-lg"
          >
            <ArrowLeft className="size-4" /> Back to Events
          </Link>
          <div className="flex items-center gap-1">
            {event.status === "pending" && (
              <Badge
                variant="outline"
                className="text-[10px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30"
              >
                Pending Approval
              </Badge>
            )}
            <Badge
              variant="outline"
              className="text-[10px] font-semibold border-border/70"
            >
              {event.tag}
            </Badge>
            <ShareButton
              title={`${event.title} - Gir Somnath Events`}
              text={`Join "${event.title}" at ${event.location}, Gir Somnath`}
              className="size-8 ml-0.5"
            />
          </div>
        </div>

        <Card className="overflow-hidden border-border/80 bg-card shadow-xs pt-0">
          <div data-slot="card-image" className="relative aspect-[16/8] sm:aspect-[16/7] w-full overflow-hidden bg-muted/40 rounded-t-[min(var(--radius-4xl),24px)]">
            <Image
              src={event.image || "/images/events/beach-fest.svg"}
              alt={event.title}
              fill
              priority
              sizes="(max-width: 640px) 100vw, 680px"
              className="object-cover"
              unoptimized={event.image?.includes("res.cloudinary.com")}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
            <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
              <Badge
                variant="secondary"
                className="bg-background/90 backdrop-blur-xs text-[10px] font-semibold border-border/60"
              >
                {event.category}
              </Badge>
              {event.verified && (
                <Badge
                  variant="default"
                  className="bg-blue-600 hover:bg-blue-600 text-white text-[10px] font-semibold gap-1"
                >
                  <CheckCircle2 className="size-3" /> Verified
                </Badge>
              )}
            </div>
            <div className="absolute bottom-2.5 right-2.5">
              <Badge
                variant="default"
                className="bg-zinc-900/90 dark:bg-zinc-100/90 text-zinc-100 dark:text-zinc-900 text-xs font-bold shadow-xs px-2.5 py-0.5"
              >
                {event.price}
              </Badge>
            </div>
          </div>

          <div className="p-4 space-y-3">
            <div className="space-y-1">
              <h1 className="text-base sm:text-lg font-bold text-foreground leading-snug">
                {event.title}
              </h1>
              {event.organizer && (
                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Users className="size-3.5 text-primary" /> Organized by{" "}
                  <span className="font-semibold text-foreground">
                    {event.organizer}
                  </span>
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-2xl bg-muted/30 border border-border/60 text-xs">
              <div className="flex items-start gap-2">
                <Calendar className="size-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <div className="text-[10px] font-semibold uppercase text-muted-foreground">
                    Date & Schedule
                  </div>
                  <div className="font-semibold text-foreground">{event.date}</div>
                </div>
              </div>

              {event.time && (
                <div className="flex items-start gap-2">
                  <Clock className="size-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[10px] font-semibold uppercase text-muted-foreground">
                      Timings
                    </div>
                    <div className="font-semibold text-foreground">{event.time}</div>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-2 sm:col-span-2">
                <MapPin className="size-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <div className="text-[10px] font-semibold uppercase text-muted-foreground">
                    Venue & Location
                  </div>
                  <div className="font-semibold text-foreground">
                    {event.location}
                    {event.taluka ? `, ${event.taluka}` : ""}
                  </div>
                </div>
              </div>
            </div>

            <ContactActionButtons
              phone={event.phone}
              whatsapp={whatsappNumber}
              callLabel="Call Organizer"
              whatsappLabel="WhatsApp"
              whatsappMessage={`Hi, I have a query regarding event "${event.title}" on Gir Somnath portal.`}
              initialUser={currentUser}
              layout="flex"
              title={event.title}
            >
              <Button
                render={
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
                nativeButton={false}
                size="sm"
                variant="outline"
                className="rounded-xl text-xs font-semibold gap-1.5 h-9"
              >
                <ExternalLink className="size-3.5" /> Open Maps
              </Button>
            </ContactActionButtons>
          </div>
        </Card>

        {event.description && (
          <Card className="p-4 border-border/80 bg-card shadow-xs space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="size-3.5 text-primary" /> Event Overview
            </h2>
            <p className="text-xs text-foreground/90 whitespace-pre-line leading-relaxed">
              {event.description}
            </p>
          </Card>
        )}

        {event.highlights && event.highlights.length > 0 && (
          <Card className="p-4 border-border/80 bg-card shadow-xs space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Tag className="size-3.5 text-primary" /> Key Attractions & Highlights
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {event.highlights.map((item, idx) => (
                <span
                  key={idx}
                  className="text-xs font-medium px-2.5 py-1 rounded-xl bg-muted/60 text-foreground border border-border/60"
                >
                  ✓ {item}
                </span>
              ))}
            </div>
          </Card>
        )}

        {allImages.length > 0 && (
          <Card className="p-4 border-border/80 bg-card shadow-xs space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Images className="size-3.5 text-primary" /> Event Posters & Gallery
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {allImages.map((imgUrl, i) => (
                <div
                  key={i}
                  className="relative aspect-[4/3] rounded-xl overflow-hidden bg-muted/30 border border-border/60"
                >
                  <Image
                    src={imgUrl}
                    alt={`${event.title} - photo ${i + 1}`}
                    fill
                    sizes="(max-width: 640px) 50vw, 240px"
                    className="object-cover hover:scale-105 transition-transform duration-200"
                    unoptimized={imgUrl.includes("res.cloudinary.com")}
                  />
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </>
  );
}
