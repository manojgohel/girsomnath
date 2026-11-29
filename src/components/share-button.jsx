"use client";

import { useState } from "react";
import { Share2, Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ShareButton({
  title = "Gir Somnath Portal",
  text = "Check this out on Gir Somnath District Portal",
  url,
  className,
  variant = "ghost",
  size = "icon-sm",
  showLabel = false,
  label = "Share",
}) {
  const [copied, setCopied] = useState(false);

  const handleShare = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    const shareUrl =
      url || (typeof window !== "undefined" ? window.location.href : "");

    const shareData = {
      title,
      text,
      url: shareUrl,
    };

    if (typeof navigator !== "undefined" && navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err.name === "AbortError") return;
      }
    }

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = shareUrl;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Button
      type="button"
      onClick={handleShare}
      variant={variant}
      size={size}
      aria-label="Share"
      title={copied ? "Link Copied!" : "Share"}
      className={cn(
        "rounded-full transition-all",
        copied
          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          : "text-muted-foreground hover:text-foreground",
        showLabel && "px-3 rounded-xl gap-1.5 h-8 text-xs font-semibold",
        className
      )}
    >
      {copied ? (
        <>
          <Check className="size-4 text-emerald-600 dark:text-emerald-400 animate-in zoom-in-75 duration-200" />
          {showLabel && <span>Copied!</span>}
        </>
      ) : (
        <>
          <Share2 className="size-4" />
          {showLabel && <span>{label}</span>}
        </>
      )}
    </Button>
  );
}
