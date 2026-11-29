import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  ArrowLeft,
  MapPin,
  Phone,
  MessageCircle,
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
import { getMarketItemAction } from "@/actions/market-actions";
import { getCurrentUserAction } from "@/actions/auth-actions";
import { ContactActionButtons } from "@/components/contact-action-buttons";
import { ShareButton } from "@/components/share-button";

export async function generateMetadata({ params }) {
  await connection();
  const { slug } = await params;
  const item = await getMarketItemAction(slug);

  if (!item) {
    return {
      title: "Marketplace Item Not Found | Gir Somnath",
      description: "The requested marketplace listing could not be found.",
    };
  }

  const title = `${item.title} (For ${item.type}) in ${item.taluka || "Veraval"}, Gir Somnath | Price & Contact`;
  const description = `${item.title} for ${item.type} in ${item.location}, ${item.taluka || "Gir Somnath"}. Category: ${item.category}. Price: ${item.price}. Seller: ${item.seller || "Verified Seller"}. Contact: ${item.phone}.`;
  const canonicalUrl = `https://girsomnath.in/market/${item.slug || slug}`;
  const ogImage =
    item.image || item.gallery?.[0] || "https://girsomnath.in/images/market/tractor.svg";

  return {
    title,
    description,
    keywords: [
      item.title,
      `${item.title} in Gir Somnath`,
      `${item.title} in ${item.taluka || "Veraval"}`,
      `${item.category} in Gir Somnath`,
      `${item.type} in Gir Somnath`,
      `${item.title} price`,
      `${item.title} seller contact`,
      "Gir Somnath marketplace",
      "Gir Somnath buy sell rent",
      ...(item.features || []),
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${item.title} (${item.price}) | Gir Somnath Marketplace`,
      description,
      url: canonicalUrl,
      siteName: "Gir Somnath District Portal",
      images: [
        {
          url: ogImage,
          width: 800,
          height: 600,
          alt: `${item.title} in Gir Somnath`,
        },
      ],
      locale: "en_IN",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${item.title} | Gir Somnath Market`,
      description: `For ${item.type} | ${item.price} | ${item.location}`,
      images: [ogImage],
    },
  };
}

function MarketDetailSkeleton() {
  return (
    <div className="flex flex-col space-y-3.5 px-3.5 py-2 animate-pulse">
      <div className="h-5 w-32 bg-muted/50 rounded-md" />
      <div className="h-48 w-full bg-muted/40 rounded-2xl" />
      <div className="h-36 w-full bg-muted/30 rounded-2xl" />
    </div>
  );
}

export default function MarketDetailPage({ params }) {
  return (
    <Suspense fallback={<MarketDetailSkeleton />}>
      <MarketDetailContent params={params} />
    </Suspense>
  );
}

async function MarketDetailContent({ params }) {
  await connection();
  const { slug } = await params;
  const [item, currentUser] = await Promise.all([
    getMarketItemAction(slug),
    getCurrentUserAction(),
  ]);

  if (!item) {
    notFound();
  }

  const whatsappNumber =
    item.whatsapp || item.phone?.replace(/[^0-9]/g, "") || "";

  const mapQuery = encodeURIComponent(
    `${item.title}, ${item.location}, ${item.taluka || "Gir Somnath"}, Gujarat`
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: item.title,
    image:
      item.gallery && item.gallery.length > 0
        ? item.gallery
        : [item.image || "https://girsomnath.in/images/market/tractor.svg"],
    description:
      item.description ||
      `${item.title} available for ${item.type} in ${item.location}, Gir Somnath.`,
    category: item.category,
    offers: {
      "@type": "Offer",
      price: item.price?.replace(/[^0-9]/g, "") || "0",
      priceCurrency: "INR",
      name: item.price,
      availability: "https://schema.org/InStock",
      url: `https://girsomnath.in/market/${item.slug || slug}`,
    },
  };

  const allImages = [
    ...(item.image ? [item.image] : []),
    ...(item.gallery || []).filter((g) => g !== item.image),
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
            href="/market"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors p-1 -ml-1 rounded-lg"
          >
            <ArrowLeft className="size-4" /> Back to Market
          </Link>
          <div className="flex items-center gap-1">
            {item.status === "pending" && (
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
              For {item.type}
            </Badge>
            <ShareButton
              title={`${item.title} (${item.price}) - Gir Somnath Marketplace`}
              text={`Check out "${item.title}" for ${item.type} in ${item.location}, Gir Somnath`}
              className="size-8 ml-0.5"
            />
          </div>
        </div>

        <Card className="overflow-hidden border-border/80 bg-card shadow-xs pt-0">
          <div data-slot="card-image" className="relative aspect-[16/9] w-full overflow-hidden bg-muted/40 rounded-t-[min(var(--radius-4xl),24px)]">
            <Image
              src={item.image || "/images/market/tractor.svg"}
              alt={item.title}
              fill
              priority
              sizes="(max-width: 640px) 100vw, 680px"
              className="object-cover"
              unoptimized={item.image?.includes("res.cloudinary.com")}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
            <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
              <Badge
                variant="secondary"
                className="bg-background/90 backdrop-blur-xs text-[10px] font-semibold border-border/60"
              >
                {item.category}
              </Badge>
              {item.verified && (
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
                className="bg-emerald-600 hover:bg-emerald-600 text-white text-xs font-bold shadow-xs px-2.5 py-1"
              >
                {item.price}
              </Badge>
            </div>
          </div>

          <div className="p-4 space-y-3">
            <div className="space-y-1">
              <h1 className="text-base sm:text-lg font-bold text-foreground leading-snug">
                {item.title}
              </h1>
              <p className="text-xs text-muted-foreground flex items-center gap-1 pt-0.5">
                <MapPin className="size-3.5 text-primary shrink-0" /> {item.location}
                {item.taluka ? `, Taluka: ${item.taluka}` : ""}
              </p>
              {item.seller && (
                <p className="text-xs text-muted-foreground font-medium pt-0.5">
                  Listed by: <span className="text-foreground font-semibold">{item.seller}</span>
                </p>
              )}
            </div>

            <ContactActionButtons
              phone={item.phone}
              whatsapp={whatsappNumber}
              callLabel="Call Seller"
              whatsappLabel="WhatsApp"
              whatsappMessage={`Hello, I saw your listing "${item.title}" (${item.price}) on Gir Somnath marketplace.`}
              initialUser={currentUser}
              title={item.title}
            />
          </div>
        </Card>

        {item.description && (
          <Card className="border-border/80 bg-card p-4 shadow-xs space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Compass className="size-3.5 text-primary" /> Item Details
            </h2>
            <p className="text-xs text-foreground/85 whitespace-pre-line leading-relaxed">
              {item.description}
            </p>
          </Card>
        )}

        {item.features && item.features.length > 0 && (
          <Card className="border-border/80 bg-card p-4 shadow-xs space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Tag className="size-3.5 text-primary" /> Key Features & Specifications
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {item.features.map((feat, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 rounded-xl bg-muted/40 px-3 py-2 text-xs font-medium text-foreground border border-border/60"
                >
                  <span className="size-1.5 rounded-full bg-emerald-600 shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {allImages.length > 0 && (
          <Card className="border-border/80 bg-card p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Images className="size-3.5 text-primary" /> Photos & Equipment Views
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
                    alt={`${item.title} image ${idx + 1}`}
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
