import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  ArrowLeft,
  MapPin,
  Clock,
  Phone,
  MessageCircle,
  Briefcase,
  Images,
  Compass,
  CheckCircle2,
  Tag,
  Share2,
  ExternalLink,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getClassifiedItemAction } from "@/actions/classified-actions";
import { getCurrentUserAction } from "@/actions/auth-actions";
import { ContactActionButtons } from "@/components/contact-action-buttons";
import { ShareButton } from "@/components/share-button";

export async function generateMetadata({ params }) {
  await connection();
  const { slug } = await params;
  const ad = await getClassifiedItemAction(slug);

  if (!ad) {
    return {
      title: "Classified Ad Not Found | Gir Somnath",
      description: "The requested classified advertisement could not be found.",
    };
  }

  const title = `${ad.title} (${ad.tag}) in ${ad.taluka || "Veraval"}, Gir Somnath | Contact & Details`;
  const description = `${ad.title} in ${ad.location}, ${ad.taluka || "Gir Somnath"}. Category: ${ad.category}. Status/Tag: ${ad.tag}. Compensation: ${ad.compensation || "Negotiable"}. Contact: ${ad.contact}. Posted by: ${ad.poster || "Resident"}.`;
  const canonicalUrl = `https://girsomnath.in/classifieds/${ad.slug || slug}`;
  const ogImage =
    ad.image || ad.gallery?.[0] || "https://girsomnath.in/images/classifieds/job-accountant.svg";

  return {
    title,
    description,
    keywords: [
      ad.title,
      `${ad.title} in Gir Somnath`,
      `${ad.title} in ${ad.taluka || "Veraval"}`,
      `${ad.category} in Gir Somnath`,
      `${ad.tag} in Gir Somnath`,
      "Gir Somnath classified ads",
      "Gir Somnath jobs and real estate",
      ...(ad.requirements || []),
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${ad.title} | Gir Somnath Classifieds`,
      description,
      url: canonicalUrl,
      siteName: "Gir Somnath District Portal",
      images: [
        {
          url: ogImage,
          width: 800,
          height: 600,
          alt: `${ad.title} in Gir Somnath`,
        },
      ],
      locale: "en_IN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${ad.title} | Gir Somnath Classifieds`,
      description: `${ad.category} | ${ad.location} | ${ad.compensation || ad.tag}`,
      images: [ogImage],
    },
  };
}

function ClassifiedDetailSkeleton() {
  return (
    <div className="flex flex-col space-y-3.5 px-3.5 py-2 animate-pulse">
      <div className="h-5 w-32 bg-muted/50 rounded-md" />
      <div className="h-48 w-full bg-muted/40 rounded-2xl" />
      <div className="h-36 w-full bg-muted/30 rounded-2xl" />
    </div>
  );
}

export default function ClassifiedDetailPage({ params }) {
  return (
    <Suspense fallback={<ClassifiedDetailSkeleton />}>
      <ClassifiedDetailContent params={params} />
    </Suspense>
  );
}

async function ClassifiedDetailContent({ params }) {
  await connection();
  const { slug } = await params;
  const [ad, currentUser] = await Promise.all([
    getClassifiedItemAction(slug),
    getCurrentUserAction(),
  ]);

  if (!ad) {
    notFound();
  }

  const whatsappNumber =
    ad.whatsapp || ad.contact?.replace(/[^0-9]/g, "") || "";

  const mapQuery = encodeURIComponent(
    `${ad.title}, ${ad.location}, ${ad.taluka || "Gir Somnath"}, Gujarat`
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: ad.title,
    image:
      ad.gallery && ad.gallery.length > 0
        ? ad.gallery
        : [ad.image || "https://girsomnath.in/images/classifieds/job-accountant.svg"],
    description:
      ad.description ||
      `${ad.title} classified ad in ${ad.location}, Gir Somnath.`,
    author: {
      "@type": "Person",
      name: ad.poster || "Gir Somnath Citizen",
    },
    publisher: {
      "@type": "Organization",
      name: "Gir Somnath District Portal",
    },
    url: `https://girsomnath.in/classifieds/${ad.slug || slug}`,
  };

  const allImages = [
    ...(ad.image ? [ad.image] : []),
    ...(ad.gallery || []).filter((g) => g !== ad.image),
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
            href="/classifieds"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors p-1 -ml-1 rounded-lg"
          >
            <ArrowLeft className="size-4" /> Back to Classifieds
          </Link>
          <div className="flex items-center gap-1">
            {ad.status === "pending" && (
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
              {ad.tag}
            </Badge>
            <ShareButton
              title={`${ad.title} - Gir Somnath Classifieds`}
              text={`Check out "${ad.title}" in ${ad.location}, Gir Somnath`}
              className="size-8 ml-0.5"
            />
          </div>
        </div>

        <Card className="overflow-hidden border-border/80 bg-card shadow-xs pt-0">
          <div data-slot="card-image" className="relative aspect-[16/9] w-full overflow-hidden bg-muted/40 rounded-t-[min(var(--radius-4xl),24px)]">
            <Image
              src={ad.image || "/images/classifieds/job-accountant.svg"}
              alt={ad.title}
              fill
              priority
              sizes="(max-width: 640px) 100vw, 680px"
              className="object-cover"
              unoptimized={ad.image?.includes("res.cloudinary.com")}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
            <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
              <Badge
                variant="secondary"
                className="bg-background/90 backdrop-blur-xs text-[10px] font-semibold border-border/60"
              >
                {ad.category}
              </Badge>
              {ad.verified && (
                <Badge
                  variant="default"
                  className="bg-blue-600 hover:bg-blue-600 text-white text-[10px] font-semibold gap-1"
                >
                  <CheckCircle2 className="size-3" /> Verified
                </Badge>
              )}
            </div>
            {ad.compensation && (
              <div className="absolute bottom-2.5 right-2.5">
                <Badge
                  variant="default"
                  className="bg-emerald-600 hover:bg-emerald-600 text-white text-xs font-bold shadow-xs px-2.5 py-1"
                >
                  {ad.compensation}
                </Badge>
              </div>
            )}
          </div>

          <div className="p-4 space-y-3">
            <div className="space-y-1">
              <h1 className="text-base sm:text-lg font-bold text-foreground leading-snug">
                {ad.title}
              </h1>
              <div className="flex items-center justify-between text-xs text-muted-foreground pt-0.5">
                <span className="flex items-center gap-1">
                  <MapPin className="size-3.5 text-primary shrink-0" /> {ad.location}
                  {ad.taluka ? `, Taluka: ${ad.taluka}` : ""}
                </span>
                {ad.poster && (
                  <span className="font-medium text-foreground">
                    By: {ad.poster}
                  </span>
                )}
              </div>
            </div>

            <ContactActionButtons
              phone={ad.contact}
              whatsapp={whatsappNumber}
              callLabel="Call Contact"
              whatsappLabel="WhatsApp"
              whatsappMessage={`Hello, I saw your ad "${ad.title}" on Gir Somnath portal.`}
              initialUser={currentUser}
              title={ad.title}
            />
          </div>
        </Card>

        {ad.description && (
          <Card className="border-border/80 bg-card p-4 shadow-xs space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Compass className="size-3.5 text-primary" /> Ad Description & Details
            </h2>
            <p className="text-xs text-foreground/85 whitespace-pre-line leading-relaxed">
              {ad.description}
            </p>
          </Card>
        )}

        {ad.requirements && ad.requirements.length > 0 && (
          <Card className="border-border/80 bg-card p-4 shadow-xs space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Tag className="size-3.5 text-primary" /> Requirements / Specifications
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {ad.requirements.map((req, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 rounded-xl bg-muted/40 px-3 py-2 text-xs font-medium text-foreground border border-border/60"
                >
                  <span className="size-1.5 rounded-full bg-emerald-600 shrink-0" />
                  <span>{req}</span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {allImages.length > 0 && (
          <Card className="border-border/80 bg-card p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Images className="size-3.5 text-primary" /> Photos & Documents
              </h2>
              <span className="text-[10px] font-medium text-muted-foreground">
                {allImages.length} Images
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {allImages.map((imgSrc, idx) => (
                <div
                  key={idx}
                  className="group relative aspect-video overflow-hidden rounded-xl border border-border/70 bg-muted/40 shadow-2xs"
                >
                  <Image
                    src={imgSrc}
                    alt={`${ad.title} image ${idx + 1}`}
                    fill
                    sizes="(max-width: 640px) 50vw, 240px"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    unoptimized={imgSrc.includes("res.cloudinary.com")}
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
