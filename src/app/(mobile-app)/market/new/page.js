"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ShoppingBag,
  Tag,
  CheckCircle2,
  Loader2,
  Link2,
  Copy,
  Check,
  AlertCircle,
  Phone,
  MessageCircle,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { ImageUpload } from "@/components/image-upload";
import { TagInput } from "@/components/ui/tag-input";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxEmpty,
} from "@/components/ui/combobox";
import { TALUKAS, MARKET_TYPES, MARKET_CATEGORIES } from "@/lib/constants";
import {
  createMarketItemAction,
  resolveMarketSlugForTitleAction,
  checkMarketSlugAvailabilityAction,
} from "@/actions/market-actions";
import { useLanguage } from "@/components/language-provider";

export default function PostMarketItemPage() {
  const router = useRouter();
  const { isGujarati } = useLanguage();
  const [submitting, setSubmitting] = useState(false);
  const [resultStatus, setResultStatus] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [checkingSlug, setCheckingSlug] = useState(false);
  const [slugStatus, setSlugStatus] = useState(null);
  const [copied, setCopied] = useState(false);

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
  });

  const handleTitleBlur = async () => {
    if (!formData.title.trim() || formData.slug) return;
    setCheckingSlug(true);
    const res = await resolveMarketSlugForTitleAction(formData.title);
    setFormData((prev) => ({ ...prev, slug: res.slug }));
    setSlugStatus(res.isUnique ? "available" : "assigned-nanoid");
    setCheckingSlug(false);
  };

  const handleSlugBlur = async () => {
    if (!formData.slug.trim()) return;
    setCheckingSlug(true);
    const res = await checkMarketSlugAvailabilityAction(formData.slug);
    if (res.available) {
      setSlugStatus("available");
    } else {
      setFormData((prev) => ({ ...prev, slug: res.suggestedSlug }));
      setSlugStatus("assigned-nanoid");
    }
    setCheckingSlug(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSubmitting(true);

    try {
      const res = await createMarketItemAction(formData, { fromAdmin: false });
      if (res.success) {
        setResultStatus("pending");
        setTimeout(() => {
          router.push(`/market/${res.slug || ""}`);
        }, 1800);
      } else {
        setErrorMessage(res.error || "Failed to post item");
      }
    } catch (err) {
      setErrorMessage(err.message || "An unexpected error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col space-y-3.5 px-3.5 py-2">
      <div className="flex items-center justify-between">
        <Link
          href="/market"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors p-1 -ml-1 rounded-lg"
        >
          <ArrowLeft className="size-4" /> {isGujarati ? "બજાર પર પાછા જાઓ" : "Back to Market"}
        </Link>
      </div>

      <PageHeader
        title={isGujarati ? "સાધન / માલ વેચો અથવા ભાડે આપો" : "Post Item for Sale or Rent"}
        description={isGujarati ? "ગીર સોમનાથમાં ખેતી ઓજારો, ટ્રેક્ટર, જમીન, વાહનો કે બોટની જાહેરાત કરો." : "List equipment, land, properties, boats or machinery in Gir Somnath."}
        icon={ShoppingBag}
      />

      {resultStatus ? (
        <Card className="p-6 border-border/80 bg-card text-center space-y-2.5 shadow-xs">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <CheckCircle2 className="size-6" />
          </div>
          <h2 className="text-sm font-bold text-foreground">
            {isGujarati ? "આઇટમ મંજૂરી માટે મોકલાઈ છે" : "Item Submitted for Admin Approval"}
          </h2>
          <p className="text-xs text-muted-foreground">
            {isGujarati
              ? "તમારી જાહેરાત ચકાસણી માટે મોકલાઈ છે. એડમિન દ્વારા મંજૂર થયા પછી લાઇવ થશે. રીડાયરેક્ટ થઈ રહ્યું છે..."
              : "Your listing has been submitted for verification. It will be publicly published once reviewed and approved by administrators. Redirecting..."}
          </p>
        </Card>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-medium flex items-center gap-2">
              <AlertCircle className="size-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <Card className="p-4 border-border/80 bg-card shadow-xs space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Tag className="size-3.5 text-primary" /> {isGujarati ? "સાધન / મિલકત વિગત" : "Listing Overview"}
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">{isGujarati ? "સાધન / વસ્તુનું નામ *" : "Item / Property Title *"}</label>
              <Input
                required
                placeholder={isGujarati ? "દા.ત. જોન ડીયર ટ્રેક્ટર ૫૦૫૦ડી રોટાવેટર સાથે" : "e.g. John Deere Tractor 5050D with Rotavator"}
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                onBlur={handleTitleBlur}
                className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-foreground flex items-center gap-1">
                  <Link2 className="size-3 text-primary" /> {isGujarati ? "વેબસાઇટ લિંક સ્લગ" : "URL Slug"}
                </label>
                {checkingSlug ? (
                  <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <Loader2 className="size-2.5 animate-spin" /> {isGujarati ? "તપાસી રહ્યા છીએ..." : "Checking availability..."}
                  </span>
                ) : slugStatus === "available" ? (
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                    ✓ {isGujarati ? "ઉપલબ્ધ છે" : "Available"}
                  </span>
                ) : slugStatus === "assigned-nanoid" ? (
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">
                    ✓ {isGujarati ? "ID સાથે સેટ કરેલ" : "Made unique with ID"}
                  </span>
                ) : null}
              </div>

              <InputGroup className="h-9.5 rounded-xl bg-muted/30 border-border/70">
                <InputGroupAddon className="text-[11px] text-muted-foreground font-mono pl-3 pr-0.5 select-none shrink-0">
                  https://
                </InputGroupAddon>
                <InputGroupAddon className="text-[11px] text-muted-foreground font-mono pl-0 pr-1 select-none shrink-0 hidden sm:flex">
                  girsomnath.in/market/
                </InputGroupAddon>
                <InputGroupAddon className="text-[11px] text-muted-foreground font-mono pl-0 pr-1 select-none shrink-0 sm:hidden">
                  .../market/
                </InputGroupAddon>
                <InputGroupInput
                  placeholder="tractor-5050d-rotavator"
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                    })
                  }
                  onBlur={handleSlugBlur}
                  className="text-xs font-mono pl-0"
                />
                {formData.slug && (
                  <InputGroupAddon align="inline-end" className="pr-1.5">
                    <InputGroupButton
                      type="button"
                      size="icon-xs"
                      variant="ghost"
                      title="Copy URL"
                      aria-label="Copy URL"
                      onClick={() => {
                        navigator.clipboard.writeText(
                          `https://girsomnath.in/market/${formData.slug}`
                        );
                        setCopied(true);
                        setTimeout(() => setCopied(false), 1500);
                      }}
                    >
                      {copied ? (
                        <Check className="size-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="size-3.5 text-muted-foreground" />
                      )}
                    </InputGroupButton>
                  </InputGroupAddon>
                )}
              </InputGroup>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">{isGujarati ? "જાહેરાત પ્રકાર *" : "Listing Type *"}</label>
                <Combobox
                  items={MARKET_TYPES.map((t) => (typeof t === "object" ? t.name : t))}
                  value={formData.type}
                  onValueChange={(val) => val && setFormData({ ...formData, type: val })}
                >
                  <ComboboxInput
                    placeholder={isGujarati ? "પ્રકાર પસંદ કરો" : "Select Type"}
                    className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
                  />
                  <ComboboxContent>
                    <ComboboxEmpty>{isGujarati ? "કોઈ પ્રકાર મળ્યો નથી." : "No type found."}</ComboboxEmpty>
                    <ComboboxList>
                      {MARKET_TYPES.map((t) => {
                        const id = typeof t === "object" ? t.id : t;
                        const name = typeof t === "object" ? t.name : t;
                        return (
                          <ComboboxItem key={id} value={name}>
                            {name === "Sell" ? (isGujarati ? "વેચાણ માટે" : "For Sell") : (isGujarati ? "ભાડે આપવા માટે" : "For Rent")}
                          </ComboboxItem>
                        );
                      })}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">{isGujarati ? "શ્રેણી *" : "Category *"}</label>
                <Combobox
                  items={MARKET_CATEGORIES.map((c) => (typeof c === "object" ? c.name : c))}
                  value={formData.category}
                  onValueChange={(val) => val && setFormData({ ...formData, category: val })}
                >
                  <ComboboxInput
                    placeholder={isGujarati ? "શ્રેણી પસંદ કરો" : "Select Category"}
                    className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
                  />
                  <ComboboxContent>
                    <ComboboxEmpty>{isGujarati ? "કોઈ શ્રેણી મળી નથી." : "No category found."}</ComboboxEmpty>
                    <ComboboxList>
                      {MARKET_CATEGORIES.map((c) => {
                        const id = typeof c === "object" ? c.id : c;
                        const name = typeof c === "object" ? c.name : c;
                        return (
                          <ComboboxItem key={id} value={name}>
                            {name}
                          </ComboboxItem>
                        );
                      })}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">{isGujarati ? "કિંમત / ભાડું *" : "Price / Rent *"}</label>
                <Input
                  required
                  placeholder={isGujarati ? "દા.ત. ₹ ૧,૪૦૦ / દિવસ અથવા ₹ ૨૫ લાખ" : "e.g. ₹ 1,400 / day or ₹ 25 Lakh"}
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">{isGujarati ? "તાલુકો *" : "Taluka *"}</label>
                <Combobox
                  items={TALUKAS.map((t) => t.name)}
                  value={formData.taluka}
                  onValueChange={(val) => val && setFormData({ ...formData, taluka: val })}
                >
                  <ComboboxInput
                    placeholder={isGujarati ? "તાલુકો પસંદ કરો" : "Select Taluka"}
                    className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
                  />
                  <ComboboxContent>
                    <ComboboxEmpty>{isGujarati ? "કોઈ તાલુકો મળ્યો નથી." : "No taluka found."}</ComboboxEmpty>
                    <ComboboxList>
                      {TALUKAS.map((taluka) => (
                        <ComboboxItem key={taluka.id} value={taluka.name}>
                          {isGujarati ? taluka.nameGu || taluka.name : taluka.name}
                        </ComboboxItem>
                      ))}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">{isGujarati ? "ગામ / ચોક્કસ વિસ્તાર *" : "Specific Village / Area *"}</label>
              <Input
                required
                placeholder={isGujarati ? "દા.ત. માર્કેટ યાર્ડ પાસે, કોડીનાર" : "e.g. Near Market Yard, Kodinar"}
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
              />
            </div>
          </Card>

          <Card className="p-4 border-border/80 bg-card shadow-xs space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Phone className="size-3.5 text-primary" /> {isGujarati ? "વેચનાર અને સંપર્ક" : "Seller & Contact Details"}
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">{isGujarati ? "વેચનાર / માલિકનું નામ *" : "Seller / Owner Name *"}</label>
              <Input
                required
                placeholder={isGujarati ? "દા.ત. પટેલ એગ્રો રેન્ટલ્સ / રમેશભાઈ પટેલ" : "e.g. Patel Agro Rentals / Ramesh Patel"}
                value={formData.seller}
                onChange={(e) => setFormData({ ...formData, seller: e.target.value })}
                className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">{isGujarati ? "ફોન નંબર *" : "Phone Number *"}</label>
                <Input
                  required
                  type="tel"
                  placeholder="e.g. +91 98790 11223"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">{isGujarati ? "વોટ્સએપ નંબર" : "WhatsApp Number"}</label>
                <Input
                  type="tel"
                  placeholder="e.g. 919879011223"
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
                />
              </div>
            </div>
          </Card>

          <Card className="p-4 border-border/80 bg-card shadow-xs space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Tag className="size-3.5 text-primary" /> {isGujarati ? "વિગત અને ફોટા" : "Description & Images"}
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">{isGujarati ? "સાધનની વિગત *" : "Item Description *"}</label>
              <Textarea
                required
                rows={3}
                placeholder={isGujarati ? "મોડેલ, વર્ષ, ચાલુ સ્થિતિ, ૭/૧૨ કાગળો વગેરે વિશે લખો..." : "Describe model, year of manufacture, current working condition, registration or land papers..."}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="rounded-xl text-xs bg-muted/30 border-border/70 resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                {isGujarati ? "મુખ્ય વિશેષતાઓ" : "Key Features & Specifications"}
              </label>
              <TagInput
                value={formData.features}
                onChange={(tags) => setFormData({ ...formData, features: tags })}
                placeholder={isGujarati ? "દા.ત. ૫૦ HP એન્જિન, ૪૨ પાંખિયા રોટાવેટર" : "e.g. 50 HP Engine, 42-Blade Rotavator, Clear 7/12"}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                {isGujarati ? "સાધન / મિલકતના ફોટા" : "Item Photos & Equipment Views"}
              </label>
              <ImageUpload
                value={formData.images}
                onChange={(urls) => setFormData({ ...formData, images: urls })}
                multiple={true}
                maxFiles={6}
                folder="girsomnath/market"
                label={isGujarati ? "બજાર આઇટમના ફોટા અપલોડ કરો" : "Upload Marketplace Photos"}
                description={isGujarati ? "PNG, JPG અથવા WEBP (૬ ફોટા સુધી)" : "High-resolution PNG, JPG or WEBP up to 6 photos"}
              />
            </div>
          </Card>

          <Button
            type="submit"
            disabled={submitting}
            size="default"
            className="w-full h-11 rounded-xl text-xs font-bold shadow-xs gap-1.5"
          >
            {submitting && <Loader2 className="size-4 animate-spin" />}
            {submitting
              ? (isGujarati ? "મંજૂરી માટે મોકલાઈ રહ્યું છે..." : "Submitting for Approval...")
              : (isGujarati ? "આઇટમ મંજૂરી માટે સબમિટ કરો" : "Post Item for Approval")}
          </Button>
        </form>
      )}
    </div>
  );
}
