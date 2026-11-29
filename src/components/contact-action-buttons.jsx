"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Phone, MessageCircle, Lock, ArrowRight, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { sendOtpAction, verifyOtpAction, getCurrentUserAction } from "@/actions/auth-actions";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/language-provider";

export function ContactActionButtons({
  phone,
  whatsapp,
  callLabel,
  whatsappLabel,
  whatsappMessage,
  initialUser = null,
  layout = "grid",
  callVariant = "default",
  callClassName,
  whatsappClassName,
  containerClassName,
  title,
  children,
}) {
  const { isGujarati, t } = useLanguage();
  const effectiveCallLabel = callLabel || t("common", "call", "Call");
  const effectiveWhatsappLabel = whatsappLabel || t("common", "whatsapp", "WhatsApp");
  const queryClient = useQueryClient();
  const { data: user = initialUser } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUserAction,
    initialData: initialUser,
  });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);

  const [step, setStep] = useState("phone");
  const [phoneInput, setPhoneInput] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const cleanPhone = phone ? phone.replace(/[^0-9]/g, "") : "";
  const cleanWhatsapp = whatsapp ? whatsapp.replace(/[^0-9]/g, "") : cleanPhone;

  const getWhatsappUrl = () => {
    if (!cleanWhatsapp) return "#";
    const msg = whatsappMessage || `Hello, I saw your listing on Gir Somnath portal.`;
    return `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(msg)}`;
  };

  const handleCallClick = (e) => {
    e.preventDefault();
    if (user) {
      window.location.href = `tel:${phone}`;
    } else {
      setPendingAction("call");
      setError("");
      setInfo("");
      setStep("phone");
      setSheetOpen(true);
    }
  };

  const handleWhatsappClick = (e) => {
    e.preventDefault();
    if (user) {
      window.open(getWhatsappUrl(), "_blank", "noopener,noreferrer");
    } else {
      setPendingAction("whatsapp");
      setError("");
      setInfo("");
      setStep("phone");
      setSheetOpen(true);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);

    const res = await sendOtpAction(phoneInput);
    setLoading(false);

    if (res.success) {
      setStep("otp");
      setInfo(res.message);
      if (res.demoOtp) {
        setOtpInput(res.demoOtp);
      }
    } else {
      setError(res.error || "Failed to send OTP");
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await verifyOtpAction(phoneInput, otpInput);
    setLoading(false);

    if (res.success) {
      queryClient.setQueryData(["currentUser"], res.user);
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      setSheetOpen(false);

      if (pendingAction === "call" && phone) {
        window.location.href = `tel:${phone}`;
      } else if (pendingAction === "whatsapp" && cleanWhatsapp) {
        window.open(getWhatsappUrl(), "_blank", "noopener,noreferrer");
      }
      setPendingAction(null);
    } else {
      setError(res.error || "Invalid OTP");
    }
  };

  const isGrid = layout === "grid";

  return (
    <>
      <div
        className={cn(
          isGrid
            ? "grid grid-cols-2 gap-2 pt-2 border-t border-border/60"
            : "flex flex-wrap items-center gap-2 pt-1",
          containerClassName
        )}
      >
        {phone && (
          <Button
            type="button"
            onClick={handleCallClick}
            size={isGrid ? "default" : "sm"}
            variant={callVariant}
            className={cn(
              isGrid
                ? "h-10 rounded-xl text-xs font-semibold shadow-xs"
                : "rounded-xl text-xs font-semibold gap-1.5 bg-primary text-primary-foreground shadow-xs h-9",
              callClassName
            )}
          >
            <Phone className={cn(isGrid ? "size-3.5 mr-1.5" : "size-3.5")} />
            <span>{effectiveCallLabel}</span>
          </Button>
        )}

        {cleanWhatsapp ? (
          <Button
            type="button"
            onClick={handleWhatsappClick}
            size={isGrid ? "default" : "sm"}
            variant="outline"
            className={cn(
              isGrid
                ? "h-10 rounded-xl text-xs font-semibold border-emerald-600/30 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/30 shadow-xs"
                : "rounded-xl text-xs font-semibold gap-1.5 border-emerald-600/30 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 h-9",
              whatsappClassName
            )}
          >
            <MessageCircle
              className={cn(
                isGrid ? "size-3.5 mr-1.5 text-emerald-600 dark:text-emerald-400" : "size-3.5"
              )}
            />
            <span>{effectiveWhatsappLabel}</span>
          </Button>
        ) : (
          isGrid && (
            <Button
              disabled
              size="default"
              variant="outline"
              className="h-10 rounded-xl text-xs font-semibold opacity-50"
            >
              <MessageCircle className="size-3.5 mr-1.5" /> {effectiveWhatsappLabel}
            </Button>
          )
        )}

        {children}
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="bottom" className="rounded-t-3xl border-t border-border bg-background p-6 shadow-2xl max-w-lg mx-auto">
          <div className="mx-auto w-12 h-1.5 bg-muted-foreground/20 rounded-full mb-4" />

          <SheetHeader className="p-0 text-left space-y-1.5 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="size-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Lock className="size-5" />
              </div>
              <div>
                <SheetTitle className="text-base font-bold text-foreground">
                  {isGujarati ? "સંપર્ક કરવા લૉગિન કરો" : "Sign In to Contact"}
                </SheetTitle>
                <SheetDescription className="text-xs text-muted-foreground">
                  {isGujarati
                    ? (title ? `"${title}" માટે સંપર્ક કરવા મોબાઇલ નંબર ચકાસો` : "સીધો સંપર્ક કરવા મોબાઇલ નંબરથી લૉગિન કરો")
                    : (title ? `Verify mobile to contact for "${title}"` : "Please sign in with mobile number to connect directly")}
                </SheetDescription>
              </div>
            </div>
          </SheetHeader>

          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-destructive/10 p-2.5 text-xs text-destructive border border-destructive/20 mb-3">
              <AlertCircle className="size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 p-2.5 text-xs text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 mb-3">
              <CheckCircle2 className="size-4 shrink-0" />
              <span>{info}</span>
            </div>
          )}

          {step === "phone" ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Mobile Number
                </label>
                <div className="flex rounded-xl border border-input bg-background shadow-xs overflow-hidden focus-within:ring-2 focus-within:ring-ring">
                  <span className="flex items-center px-3 text-xs font-semibold text-muted-foreground bg-muted/40 border-r border-border">
                    +91
                  </span>
                  <Input
                    type="tel"
                    placeholder="Enter 10-digit number"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    maxLength={10}
                    className="border-0 shadow-none focus-visible:ring-0 text-sm h-11"
                    autoFocus
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading || phoneInput.length < 10}
                className="w-full h-11 rounded-xl text-xs font-bold gap-2 shadow-sm"
              >
                {loading ? (
                  <>
                    <RefreshCw className="size-3.5 animate-spin" /> Sending OTP...
                  </>
                ) : (
                  <>
                    <span>Send Verification OTP</span>
                    <ArrowRight className="size-3.5" />
                  </>
                )}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-foreground">
                    Enter 4-Digit OTP
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setStep("phone");
                      setError("");
                      setInfo("");
                    }}
                    className="text-[11px] font-semibold text-primary hover:underline"
                  >
                    Change Number
                  </button>
                </div>
                <Input
                  type="text"
                  placeholder="4-digit OTP"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  maxLength={4}
                  className="h-11 rounded-xl text-center text-lg font-mono tracking-widest"
                  autoFocus
                  required
                />
              </div>

              <Button
                type="submit"
                disabled={loading || otpInput.length < 4}
                className="w-full h-11 rounded-xl text-xs font-bold gap-2 shadow-sm"
              >
                {loading ? (
                  <>
                    <RefreshCw className="size-3.5 animate-spin" /> Verifying...
                  </>
                ) : (
                  <>
                    <span>Verify & Continue</span>
                    <ArrowRight className="size-3.5" />
                  </>
                )}
              </Button>
            </form>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}

export function ContactPhoneLink({
  phone,
  initialUser = null,
  children,
  className,
}) {
  const queryClient = useQueryClient();
  const { data: user = initialUser } = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUserAction,
    initialData: initialUser,
  });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [step, setStep] = useState("phone");
  const [phoneInput, setPhoneInput] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const handleClick = (e) => {
    e.preventDefault();
    if (user) {
      window.location.href = `tel:${phone}`;
    } else {
      setError("");
      setInfo("");
      setStep("phone");
      setSheetOpen(true);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);

    const res = await sendOtpAction(phoneInput);
    setLoading(false);

    if (res.success) {
      setStep("otp");
      setInfo(res.message);
      if (res.demoOtp) {
        setOtpInput(res.demoOtp);
      }
    } else {
      setError(res.error || "Failed to send OTP");
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await verifyOtpAction(phoneInput, otpInput);
    setLoading(false);

    if (res.success) {
      queryClient.setQueryData(["currentUser"], res.user);
      queryClient.invalidateQueries({ queryKey: ["currentUser"] });
      setSheetOpen(false);
      if (phone) {
        window.location.href = `tel:${phone}`;
      }
    } else {
      setError(res.error || "Invalid OTP");
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={cn("text-left cursor-pointer", className)}
      >
        {children || phone}
      </button>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="bottom" className="rounded-t-3xl border-t border-border bg-background p-6 shadow-2xl max-w-lg mx-auto">
          <div className="mx-auto w-12 h-1.5 bg-muted-foreground/20 rounded-full mb-4" />

          <SheetHeader className="p-0 text-left space-y-1.5 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="size-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Lock className="size-5" />
              </div>
              <div>
                <SheetTitle className="text-base font-bold text-foreground">
                  Sign In to Call
                </SheetTitle>
                <SheetDescription className="text-xs text-muted-foreground">
                  Please verify your mobile number to connect directly.
                </SheetDescription>
              </div>
            </div>
          </SheetHeader>

          {error && (
            <div className="flex items-center gap-2 rounded-xl bg-destructive/10 p-2.5 text-xs text-destructive border border-destructive/20 mb-3">
              <AlertCircle className="size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 p-2.5 text-xs text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 mb-3">
              <CheckCircle2 className="size-4 shrink-0" />
              <span>{info}</span>
            </div>
          )}

          {step === "phone" ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Mobile Number
                </label>
                <div className="flex rounded-xl border border-input bg-background shadow-xs overflow-hidden focus-within:ring-2 focus-within:ring-ring">
                  <span className="flex items-center px-3 text-xs font-semibold text-muted-foreground bg-muted/40 border-r border-border">
                    +91
                  </span>
                  <Input
                    type="tel"
                    placeholder="Enter 10-digit number"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    maxLength={10}
                    className="border-0 shadow-none focus-visible:ring-0 text-sm h-11"
                    autoFocus
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading || phoneInput.length < 10}
                className="w-full h-11 rounded-xl text-xs font-bold gap-2 shadow-sm"
              >
                {loading ? (
                  <>
                    <RefreshCw className="size-3.5 animate-spin" /> Sending OTP...
                  </>
                ) : (
                  <>
                    <span>Send Verification OTP</span>
                    <ArrowRight className="size-3.5" />
                  </>
                )}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-foreground">
                    Enter 4-Digit OTP
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setStep("phone");
                      setError("");
                      setInfo("");
                    }}
                    className="text-[11px] font-semibold text-primary hover:underline"
                  >
                    Change Number
                  </button>
                </div>
                <Input
                  type="text"
                  placeholder="4-digit OTP"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  maxLength={4}
                  className="h-11 rounded-xl text-center text-lg font-mono tracking-widest"
                  autoFocus
                  required
                />
              </div>

              <Button
                type="submit"
                disabled={loading || otpInput.length < 4}
                className="w-full h-11 rounded-xl text-xs font-bold gap-2 shadow-sm"
              >
                {loading ? (
                  <>
                    <RefreshCw className="size-3.5 animate-spin" /> Verifying...
                  </>
                ) : (
                  <>
                    <span>Verify & Continue</span>
                    <ArrowRight className="size-3.5" />
                  </>
                )}
              </Button>
            </form>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
