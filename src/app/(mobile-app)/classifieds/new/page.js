"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Megaphone,
  Briefcase,
  Clock,
  ShieldCheck,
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
import {
  TALUKAS,
  CLASSIFIED_CATEGORIES,
  CLASSIFIED_TAGS,
} from "@/lib/constants";
import {
  createClassifiedAction,
  resolveClassifiedSlugForTitleAction,
  checkClassifiedSlugAvailabilityAction,
} from "@/actions/classified-actions";

export default function PostClassifiedAdPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [resultStatus, setResultStatus] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [checkingSlug, setCheckingSlug] = useState(false);
  const [slugStatus, setSlugStatus] = useState(null);
  const [copied, setCopied] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    category: "Jobs",
    tag: "Full-Time",
    compensation: "",
    location: "Veraval",
    taluka: "Veraval",
    poster: "",
    contact: "",
    whatsapp: "",
    email: "",
    description: "",
    requirements: [],
    images: [],
  });

  const handleTitleBlur = async () => {
    if (!formData.title.trim() || formData.slug) return;
    setCheckingSlug(true);
    const res = await resolveClassifiedSlugForTitleAction(formData.title);
    setFormData((prev) => ({ ...prev, slug: res.slug }));
    setSlugStatus(res.isUnique ? "available" : "assigned-nanoid");
    setCheckingSlug(false);
  };

  const handleSlugBlur = async () => {
    if (!formData.slug.trim()) return;
    setCheckingSlug(true);
    const res = await checkClassifiedSlugAvailabilityAction(formData.slug);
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
      const res = await createClassifiedAction(formData, { fromAdmin: false });
      if (res.success) {
        setResultStatus("pending");
        setTimeout(() => {
          router.push(`/classifieds/${res.slug || ""}`);
        }, 1800);
      } else {
        setErrorMessage(res.error || "Failed to post classified ad");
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
          href="/classifieds"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors p-1 -ml-1 rounded-lg"
        >
          <ArrowLeft className="size-4" /> Back to Classifieds
        </Link>
      </div>

      <PageHeader
        title="Post Classified Ad"
        description="Advertise jobs, rental property requests, or freelance services."
        icon={Megaphone}
      />

      {resultStatus ? (
        <Card className="p-6 border-border/80 bg-card text-center space-y-2.5 shadow-xs">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <CheckCircle2 className="size-6" />
          </div>
          <h2 className="text-sm font-bold text-foreground">
            Classified Ad Submitted for Admin Approval
          </h2>
          <p className="text-xs text-muted-foreground">
            Your advertisement has been submitted for review. It will be publicly published once approved by district administrators. Redirecting...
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
              <Megaphone className="size-3.5 text-primary" /> Ad Information
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Ad Title *</label>
              <Input
                required
                placeholder="e.g. Senior Accountant & Billing Officer Needed"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                onBlur={handleTitleBlur}
                className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-foreground flex items-center gap-1">
                  <Link2 className="size-3 text-primary" /> URL Slug
                </label>
                {checkingSlug ? (
                  <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <Loader2 className="size-2.5 animate-spin" /> Checking availability...
                  </span>
                ) : slugStatus === "available" ? (
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                    ✓ Available
                  </span>
                ) : slugStatus === "assigned-nanoid" ? (
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">
                    ✓ Made unique with ID
                  </span>
                ) : null}
              </div>

              <InputGroup className="h-9.5 rounded-xl bg-muted/30 border-border/70">
                <InputGroupAddon className="text-[11px] text-muted-foreground font-mono pl-3 pr-0.5 select-none shrink-0">
                  https://
                </InputGroupAddon>
                <InputGroupAddon className="text-[11px] text-muted-foreground font-mono pl-0 pr-1 select-none shrink-0 hidden sm:flex">
                  girsomnath.in/classifieds/
                </InputGroupAddon>
                <InputGroupAddon className="text-[11px] text-muted-foreground font-mono pl-0 pr-1 select-none shrink-0 sm:hidden">
                  .../classifieds/
                </InputGroupAddon>
                <InputGroupInput
                  placeholder="senior-accountant-billing-officer"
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
                          `https://girsomnath.in/classifieds/${formData.slug}`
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
                <label className="text-xs font-semibold text-foreground">Category *</label>
                <Combobox
                  items={CLASSIFIED_CATEGORIES.map((c) => (typeof c === "object" ? c.name : c))}
                  value={formData.category}
                  onValueChange={(val) => val && setFormData({ ...formData, category: val })}
                >
                  <ComboboxInput
                    placeholder="Select category"
                    className="h-9.5 text-xs bg-muted/30 border-border/70 rounded-xl"
                  />
                  <ComboboxContent>
                    <ComboboxEmpty>No category found.</ComboboxEmpty>
                    <ComboboxList>
                      {CLASSIFIED_CATEGORIES.map((cat) => {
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
                <label className="text-xs font-semibold text-foreground">Tag / Status *</label>
                <Combobox
                  items={CLASSIFIED_TAGS.map((t) => (typeof t === "object" ? t.name : t))}
                  value={formData.tag}
                  onValueChange={(val) => val && setFormData({ ...formData, tag: val })}
                >
                  <ComboboxInput
                    placeholder="Select tag"
                    className="h-9.5 text-xs bg-muted/30 border-border/70 rounded-xl"
                  />
                  <ComboboxContent>
                    <ComboboxEmpty>No tag found.</ComboboxEmpty>
                    <ComboboxList>
                      {CLASSIFIED_TAGS.map((t) => {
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

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Salary / Budget / Rate</label>
                <Input
                  placeholder="e.g. ₹ 25,000 / mo or ₹ 950 / hr"
                  value={formData.compensation}
                  onChange={(e) => setFormData({ ...formData, compensation: e.target.value })}
                  className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Taluka *</label>
                <Combobox
                  items={TALUKAS.map((t) => t.name)}
                  value={formData.taluka}
                  onValueChange={(val) => val && setFormData({ ...formData, taluka: val })}
                >
                  <ComboboxInput
                    placeholder="Select Taluka"
                    className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
                  />
                  <ComboboxContent>
                    <ComboboxEmpty>No taluka found.</ComboboxEmpty>
                    <ComboboxList>
                      {TALUKAS.map((taluka) => (
                        <ComboboxItem key={taluka.id} value={taluka.name}>
                          {taluka.name}
                        </ComboboxItem>
                      ))}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Area / Location *</label>
              <Input
                required
                placeholder="e.g. Veraval GIDC / Somnath Bypass"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
              />
            </div>
          </Card>

          <Card className="p-4 border-border/80 bg-card shadow-xs space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Phone className="size-3.5 text-primary" /> Poster & Contact Details
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Advertiser / Company / Person *</label>
              <Input
                required
                placeholder="e.g. Shree Somnath Seafoods / Corporate Doctor Family"
                value={formData.poster}
                onChange={(e) => setFormData({ ...formData, poster: e.target.value })}
                className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">Contact Phone *</label>
                <Input
                  required
                  type="tel"
                  placeholder="e.g. +91 98251 11223"
                  value={formData.contact}
                  onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                  className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">WhatsApp Number</label>
                <Input
                  type="tel"
                  placeholder="e.g. 919825111223"
                  value={formData.whatsapp}
                  onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                  className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70"
                />
              </div>
            </div>
          </Card>

          <Card className="p-4 border-border/80 bg-card shadow-xs space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Briefcase className="size-3.5 text-primary" /> Description & Requirements
            </h2>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Detailed Description *</label>
              <Textarea
                required
                rows={3}
                placeholder="Describe role responsibilities, job opening criteria, property lease terms..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="rounded-xl text-xs bg-muted/30 border-border/70 resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Key Requirements / Highlights
              </label>
              <TagInput
                value={formData.requirements}
                onChange={(tags) => setFormData({ ...formData, requirements: tags })}
                placeholder="e.g. 3 Years Experience, Tally Prime, Immediate Joining"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Photos & Document Proofs
              </label>
              <ImageUpload
                value={formData.images}
                onChange={(urls) => setFormData({ ...formData, images: urls })}
                multiple={true}
                maxFiles={6}
                folder="girsomnath/classifieds"
                label="Upload Classified Photos"
                description="High-resolution PNG, JPG or WEBP up to 6 pictures"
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
            {submitting ? "Submitting for Approval..." : "Post Classified Ad for Approval"}
          </Button>
        </form>
      )}
    </div>
  );
}
