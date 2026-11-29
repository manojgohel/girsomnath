"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Phone,
  ShieldCheck,
  CheckCircle2,
  UploadCloud,
  Loader2,
  AlertCircle,
  Link2,
  Copy,
  Check,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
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
import {
  TALUKAS as TALUKA_OPTIONS,
  DIRECTORY_CATEGORY_OPTIONS as CATEGORY_OPTIONS,
} from "@/lib/constants";
import { OperatingHoursInput } from "@/components/operating-hours-input";
import { TagInput } from "@/components/ui/tag-input";
import { ImageUpload } from "@/components/image-upload";
import {
  createDirectoryAction,
  resolveSlugForNameAction,
  checkSlugAvailabilityAction,
} from "@/actions/directory-actions";
import { useLanguage } from "@/components/language-provider";

export default function AddContactPage() {
  const router = useRouter();
  const { isGujarati, t } = useLanguage();
  const [submitting, setSubmitting] = useState(false);
  const [resultStatus, setResultStatus] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [checkingSlug, setCheckingSlug] = useState(false);
  const [slugStatus, setSlugStatus] = useState(null);
  const [copied, setCopied] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    category: "Shops",
    taluka: "Veraval",
    town: "Veraval",
    phone: "",
    altPhone: "",
    whatsapp: "",
    email: "",
    timing: "09:00 AM - 08:00 PM",
    address: "",
    description: "",
    services: [],
    image: "",
    gallery: [],
  });

  const handleNameBlur = async () => {
    if (!formData.name.trim() || formData.slug) return;
    setCheckingSlug(true);
    const res = await resolveSlugForNameAction(formData.name);
    setFormData((prev) => ({ ...prev, slug: res.slug }));
    setSlugStatus(res.isUnique ? "available" : "assigned-nanoid");
    setCheckingSlug(false);
  };

  const handleSlugBlur = async () => {
    if (!formData.slug.trim()) return;
    setCheckingSlug(true);
    const res = await checkSlugAvailabilityAction(formData.slug);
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
      const res = await createDirectoryAction(
        {
          ...formData,
          taluka: formData.taluka || formData.town || "Veraval",
          town: formData.town || formData.taluka || "Veraval",
        },
        { fromAdmin: false }
      );

      if (res.success) {
        setResultStatus("pending");
        setTimeout(() => {
          router.push("/directory");
        }, 1800);
      } else {
        setErrorMessage(res.error || "Failed to submit listing");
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
          href="/directory"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors p-1 -ml-1 rounded-lg"
        >
          <ArrowLeft className="size-4" /> {isGujarati ? "ડિરેક્ટરી પર પાછા જાઓ" : "Back to Directory"}
        </Link>
      </div>

      <PageHeader
        title={isGujarati ? "નવી સંપર્ક નોંધણી" : "Add New Contact"}
        description={isGujarati ? "ગીર સોમનાથમાં તમારા વ્યવસાય, ધંધા કે સેવાઓની નોંધણી કરો." : "List your business, profession or utility service in Gir Somnath."}
        icon={Building2}
      />

      {resultStatus ? (
        <Card className="p-6 border-border/80 bg-card text-center space-y-2.5 shadow-xs">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <CheckCircle2 className="size-6" />
          </div>
          <h2 className="text-sm font-bold text-foreground">
            {isGujarati ? "સંપર્ક મંજૂરી માટે મોકલાયો છે" : "Contact Submitted for Admin Approval"}
          </h2>
          <p className="text-xs text-muted-foreground">
            {isGujarati
              ? "તમારી નોંધણી ચકાસણી માટે મોકલાઈ છે. એડમિન દ્વારા મંજૂર થયા પછી ડિરેક્ટરીમાં દેખાશે."
              : "Your listing has been submitted for verification. It will appear on the public directory once reviewed and approved by the admin panel."}
          </p>
        </Card>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {errorMessage && (
            <div className="flex items-center gap-2 rounded-xl bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive">
              <AlertCircle className="size-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <Card className="p-4 border-border/80 bg-card shadow-xs space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Building2 className="size-3.5 text-primary" /> {isGujarati ? "વ્યવસાય / ધંધાકીય માહિતી" : "Business / Professional Info"}
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                {isGujarati ? "પેઢી / વ્યવસાયનું નામ *" : "Business / Entity Name *"}
              </label>
              <Input
                required
                placeholder={isGujarati ? "દા.ત. સોમનાથ એગ્રો ઇક્વિપમેન્ટ" : "e.g. Somnath Agro Equipment & Spares"}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                onBlur={handleNameBlur}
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

              <InputGroup className="h-9.5 rounded-xl border border-border/70 bg-muted/30">
                <InputGroupAddon className="pl-2.5 pr-0 text-xs text-muted-foreground select-none">
                  https://
                </InputGroupAddon>
                <InputGroupAddon className="px-0 text-xs text-muted-foreground/80 select-none hidden sm:inline-flex">
                  girsomnath.in/directory/
                </InputGroupAddon>
                <InputGroupAddon className="px-0 text-xs text-muted-foreground/80 select-none sm:hidden">
                  .../directory/
                </InputGroupAddon>
                <InputGroupInput
                  placeholder="somnath-agro-equipment"
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
                    })
                  }
                  onBlur={handleSlugBlur}
                  className="text-xs font-mono pl-1"
                />
                {formData.slug && (
                  <InputGroupAddon align="inline-end" className="pr-1.5">
                    <InputGroupButton
                      size="icon-xs"
                      aria-label="Copy URL"
                      title="Copy URL"
                      onClick={() => {
                        navigator.clipboard.writeText(
                          `https://girsomnath.in/directory/${formData.slug}`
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
                <label className="text-xs font-semibold text-foreground">{isGujarati ? "શ્રેણી *" : "Category *"}</label>
                <Combobox
                  items={CATEGORY_OPTIONS.map((c) => (typeof c === "object" ? c.name : c))}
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
                      {CATEGORY_OPTIONS.map((cat) => {
                        const id = typeof cat === "object" ? cat.id : cat;
                        const name = typeof cat === "object" ? cat.name : cat;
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

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">{isGujarati ? "તાલુકો *" : "Taluka *"}</label>
                <Combobox
                  items={TALUKA_OPTIONS.map((t) => t.name)}
                  value={formData.taluka}
                  onValueChange={(val) =>
                    val && setFormData({ ...formData, taluka: val, town: val })
                  }
                >
                  <ComboboxInput
                    placeholder={isGujarati ? "તાલુકો પસંદ કરો" : "Select Taluka"}
                    className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
                  />
                  <ComboboxContent>
                    <ComboboxEmpty>{isGujarati ? "કોઈ તાલુકો મળ્યો નથી." : "No taluka found."}</ComboboxEmpty>
                    <ComboboxList>
                      {TALUKA_OPTIONS.map((taluka) => (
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
              <label className="text-xs font-semibold text-foreground">{isGujarati ? "કામકાજનો સમય" : "Operating Hours"}</label>
              <OperatingHoursInput
                value={formData.timing}
                onChange={(val) => setFormData({ ...formData, timing: val })}
              />
            </div>
          </Card>

          <Card className="p-4 border-border/80 bg-card shadow-xs space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Phone className="size-3.5 text-primary" /> {isGujarati ? "સંપર્ક અને સરનામું" : "Communication & Contacts"}
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">{isGujarati ? "મુખ્ય ફોન નંબર *" : "Primary Phone Number *"}</label>
              <Input
                required
                type="tel"
                placeholder="e.g. +91 98250 12345"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">{isGujarati ? "અન્ય ફોન નંબર" : "Alternate Phone"}</label>
                <Input
                  type="tel"
                  placeholder="e.g. +91 2876 220140"
                  value={formData.altPhone}
                  onChange={(e) => setFormData({ ...formData, altPhone: e.target.value })}
                  className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">{isGujarati ? "વોટ્સએપ નંબર" : "WhatsApp Number"}</label>
                <Input
                  type="tel"
                  placeholder="e.g. 919825012345"
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">{isGujarati ? "ઈમેઇલ" : "Official Email"}</label>
              <Input
                type="email"
                placeholder="e.g. contact@business.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">{isGujarati ? "સંપૂર્ણ સરનામું *" : "Full Street Address *"}</label>
              <Input
                required
                placeholder={isGujarati ? "દા.ત. હાર્બર રોડ, માર્કેટ યાર્ડ પાસે" : "e.g. Harbor Road, Near APMC Market"}
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
              />
            </div>
          </Card>

          <Card className="p-4 border-border/80 bg-card shadow-xs space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-primary" /> {isGujarati ? "વિગત અને ફોટા" : "Details & Gallery"}
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">{isGujarati ? "પરિચય અને વિગત" : "Overview & Description"}</label>
              <Textarea
                rows={3}
                placeholder={isGujarati ? "તમારી સેવાઓ, ઉત્પાદનો અને ખાસિયતો વિશે જણાવો..." : "Brief summary of products, services, specialization or facilities..."}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="rounded-xl text-xs bg-muted/30 border-border/70 resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                {isGujarati ? "સેવાઓ અને વિશેષતાઓ" : "Services & Specializations"}
              </label>
              <TagInput
                value={formData.services}
                onChange={(tags) => setFormData({ ...formData, services: tags })}
                placeholder={isGujarati ? "દા.ત. ફ્રી ડિલિવરી, ૨૪ કલાક સેવા" : "e.g. Free Delivery, 24x7 Emergency"}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                {isGujarati ? "લોગો અને ફોટા" : "Business Logo & Photos"}
              </label>
              <ImageUpload
                value={formData.gallery}
                onChange={(urls) =>
                  setFormData({
                    ...formData,
                    gallery: urls,
                    image: urls[0] || "",
                  })
                }
                multiple={true}
                maxFiles={6}
                folder="girsomnath/directory"
                label={isGujarati ? "લોગો અને ફોટા અપલોડ કરો" : "Upload Business Logo & Photos"}
                description={isGujarati ? "PNG, JPG અથવા WEBP (૧૦MB સુધી)" : "PNG, JPG or WEBP up to 10MB"}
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
              : (isGujarati ? "નોંધણી મંજૂરી માટે સબમિટ કરો" : "Submit Contact for Approval")}
          </Button>
        </form>
      )}
    </div>
  );
}
