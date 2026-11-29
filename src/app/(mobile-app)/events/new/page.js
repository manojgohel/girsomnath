"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Sparkles,
  Users,
  CheckCircle2,
  Loader2,
  Link2,
  Copy,
  Check,
  AlertCircle,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { ImageUpload } from "@/components/image-upload";
import { TagInput } from "@/components/ui/tag-input";
import { DateRangeInput } from "@/components/date-range-input";
import { TimeRangeInput } from "@/components/time-range-input";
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
import { TALUKAS, EVENT_TAGS, EVENT_CATEGORIES } from "@/lib/constants";
import {
  createEventAction,
  resolveEventSlugForTitleAction,
  checkEventSlugAvailabilityAction,
} from "@/actions/event-actions";
import { useLanguage } from "@/components/language-provider";

export default function SubmitEventPage() {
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
  });

  const handleTitleBlur = async () => {
    if (!formData.title.trim() || formData.slug) return;
    setCheckingSlug(true);
    const res = await resolveEventSlugForTitleAction(formData.title);
    setFormData((prev) => ({ ...prev, slug: res.slug }));
    setSlugStatus(res.isUnique ? "available" : "assigned-nanoid");
    setCheckingSlug(false);
  };

  const handleSlugBlur = async () => {
    if (!formData.slug.trim()) return;
    setCheckingSlug(true);
    const res = await checkEventSlugAvailabilityAction(formData.slug);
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
      const res = await createEventAction(formData, { fromAdmin: false });
      if (res.success) {
        setResultStatus("pending");
        setTimeout(() => {
          router.push(`/events/${res.slug || ""}`);
        }, 1800);
      } else {
        setErrorMessage(res.error || "Failed to submit event");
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
          href="/events"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors p-1 -ml-1 rounded-lg"
        >
          <ArrowLeft className="size-4" /> {isGujarati ? "ઇવેન્ટ્સ પર પાછા જાઓ" : "Back to Events"}
        </Link>
      </div>

      <PageHeader
        title={isGujarati ? "નવો કાર્યક્રમ ઉમેરો" : "Submit New Event"}
        description={isGujarati ? "ગીર સોમનાથમાં મેળાઓ, સાંસ્કૃતિક ઉત્સવો કે ધાર્મિક કાર્યક્રમોની જાહેરાત કરો." : "Publish festivals, cultural gatherings, workshops or expos in Gir Somnath."}
        icon={Calendar}
      />

      {resultStatus ? (
        <Card className="p-6 border-border/80 bg-card text-center space-y-2.5 shadow-xs">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <CheckCircle2 className="size-6" />
          </div>
          <h2 className="text-sm font-bold text-foreground">
            {isGujarati ? "કાર્યક્રમ મંજૂરી માટે મોકલાયો છે" : "Event Submitted for Admin Approval"}
          </h2>
          <p className="text-xs text-muted-foreground">
            {isGujarati
              ? "તમારો કાર્યક્રમ ચકાસણી માટે મોકલાયો છે. એડમિન દ્વારા મંજૂર થયા પછી લાઇવ થશે. રીડાયરેક્ટ થઈ રહ્યું છે..."
              : "Your event has been submitted for verification. It will be publicly published once approved by district administrators. Redirecting..."}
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
              <Calendar className="size-3.5 text-primary" /> {isGujarati ? "કાર્યક્રમનું નામ અને સમય" : "Event Schedule & Title"}
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">{isGujarati ? "કાર્યક્રમનું નામ *" : "Event Title *"}</label>
              <Input
                required
                placeholder={isGujarati ? "દા.ત. ગીર સોમનાથ લોક ડાયરો અને સાંસ્કૃતિક મહોત્સવ" : "e.g. Gir Somnath Folk Music Festival"}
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
                  girsomnath.in/events/
                </InputGroupAddon>
                <InputGroupAddon className="text-[11px] text-muted-foreground font-mono pl-0 pr-1 select-none shrink-0 sm:hidden">
                  .../events/
                </InputGroupAddon>
                <InputGroupInput
                  placeholder="somnath-folk-fest"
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
                          `https://girsomnath.in/events/${formData.slug}`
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
                  items={EVENT_CATEGORIES.map((c) => (typeof c === "object" ? c.name : c))}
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
                      {EVENT_CATEGORIES.map((cat) => {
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
                <label className="text-xs font-semibold text-foreground">{isGujarati ? "ટેગ *" : "Tag *"}</label>
                <Combobox
                  items={EVENT_TAGS.map((t) => (typeof t === "object" ? t.name : t))}
                  value={formData.tag}
                  onValueChange={(val) => val && setFormData({ ...formData, tag: val })}
                >
                  <ComboboxInput
                    placeholder={isGujarati ? "ટેગ પસંદ કરો" : "Select Tag"}
                    className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
                  />
                  <ComboboxContent>
                    <ComboboxEmpty>{isGujarati ? "કોઈ ટેગ મળ્યો નથી." : "No tag found."}</ComboboxEmpty>
                    <ComboboxList>
                      {EVENT_TAGS.map((t) => {
                        const id = typeof t === "object" ? t.id : t;
                        const name = typeof t === "object" ? t.name : t;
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

            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">{isGujarati ? "તારીખો (શરૂઆત - અંત) *" : "Dates (From - To) *"}</label>
                <DateRangeInput
                  required
                  value={formData.date}
                  onChange={(val) => setFormData({ ...formData, date: val })}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">{isGujarati ? "સમય (શરૂઆત - અંત)" : "Timings (From - To)"}</label>
                <TimeRangeInput
                  value={formData.time}
                  onChange={(val) => setFormData({ ...formData, time: val })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">{isGujarati ? "સ્થળ અને સરનામું *" : "Venue & Location *"}</label>
                <Input
                  required
                  placeholder={isGujarati ? "દા.ત. ચોપાટી ગ્રાઉન્ડ, વેરાવળ" : "e.g. Chowpatty Ground, Veraval"}
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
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
                      {TALUKAS.map((t) => (
                        <ComboboxItem key={t.id} value={t.name}>
                          {isGujarati ? t.nameGu || t.name : t.name}
                        </ComboboxItem>
                      ))}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              </div>
            </div>
          </Card>

          <Card className="p-4 border-border/80 bg-card shadow-xs space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Users className="size-3.5 text-primary" /> {isGujarati ? "આયોજક અને પ્રવેશ ફી" : "Organizer & Passes"}
            </h2>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">{isGujarati ? "આયોજકનું નામ *" : "Organizer Name *"}</label>
                <Input
                  required
                  placeholder={isGujarati ? "દા.ત. જિલ્લા સાંસ્કૃતિક સમિતિ" : "e.g. District Cultural Samiti"}
                  value={formData.organizer}
                  onChange={(e) => setFormData({ ...formData, organizer: e.target.value })}
                  className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">{isGujarati ? "પ્રવેશ ફી / પાસ" : "Passes / Entry Fee"}</label>
                <Input
                  placeholder={isGujarati ? "દા.ત. નિઃશુલ્ક પ્રવેશ અથવા ₹ ૧૦૦" : "e.g. Free Entry or ₹ 100"}
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">{isGujarati ? "સંપર્ક ફોન *" : "Contact Phone *"}</label>
                <Input
                  required
                  type="tel"
                  placeholder="e.g. +91 2876 231200"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">{isGujarati ? "વોટ્સએપ નંબર" : "WhatsApp Number"}</label>
                <Input
                  type="tel"
                  placeholder="e.g. 912876231200"
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
                />
              </div>
            </div>
          </Card>

          <Card className="p-4 border-border/80 bg-card shadow-xs space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="size-3.5 text-primary" /> {isGujarati ? "વિગત અને બેનર" : "Details & Banner"}
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">{isGujarati ? "કાર્યક્રમની વિગત *" : "Event Overview *"}</label>
              <Textarea
                required
                rows={3}
                placeholder={isGujarati ? "કાર્યક્રમની રૂપરેખા, મુખ્ય અતિથિઓ, આકર્ષણો વગેરે..." : "Describe the event, target audience, schedule highlights, chief guests..."}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="rounded-xl text-xs bg-muted/30 border-border/70 resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                {isGujarati ? "મુખ્ય આકર્ષણો" : "Highlights & Key Attractions"}
              </label>
              <TagInput
                value={formData.highlights}
                onChange={(tags) => setFormData({ ...formData, highlights: tags })}
                placeholder={isGujarati ? "દા.ત. લાઇવ ડાયરો, રાસ ગરબા, ખાણીપીણી સ્ટોલ" : "e.g. Live Dayro, Folk Dance, Food Stalls"}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                {isGujarati ? "પોસ્ટર અને ફોટા" : "Event Poster & Gallery"}
              </label>
              <ImageUpload
                value={formData.images}
                onChange={(urls) => setFormData({ ...formData, images: urls })}
                multiple={true}
                maxFiles={6}
                folder="girsomnath/events"
                label={isGujarati ? "કાર્યક્રમ પોસ્ટર અને ફોટા અપલોડ કરો" : "Upload Event Poster & Gallery"}
                description={isGujarati ? "PNG, JPG અથવા WEBP બેનર" : "High-resolution banner PNG, JPG or WEBP"}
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
              : (isGujarati ? "કાર્યક્રમ મંજૂરી માટે સબમિટ કરો" : "Submit Event for Approval")}
          </Button>
        </form>
      )}
    </div>
  );
}
