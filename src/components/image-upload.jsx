"use client";

import * as React from "react";
import Image from "next/image";
import { UploadCloud, X, Loader2, ImagePlus } from "lucide-react";
import { uploadImageAction } from "@/actions/upload-actions";
import { useLanguage } from "@/components/language-provider";

export function ImageUpload({
  value = [],
  onChange,
  multiple = true,
  maxFiles = 10,
  folder = "girsomnath",
  label,
  description,
  className = "",
  disabled = false,
}) {
  const { isGujarati } = useLanguage();
  const [uploading, setUploading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState("");
  const inputRef = React.useRef(null);

  const defaultLabel = label || (isGujarati ? "ફોટા અપલોડ કરો" : "Upload Photos");
  const defaultDesc = description || (isGujarati ? "PNG, JPG અથવા WEBP (૧૦MB સુધી)" : "PNG, JPG or WEBP up to 10MB");

  const images = React.useMemo(() => {
    if (Array.isArray(value)) return value.filter(Boolean);
    if (typeof value === "string" && value.trim()) return [value.trim()];
    return [];
  }, [value]);

  const handleFiles = async (files) => {
    if (!files || files.length === 0 || disabled) return;

    setErrorMessage("");
    const fileList = Array.from(files);

    const remainingSlots = maxFiles - images.length;
    if (multiple && remainingSlots <= 0) {
      setErrorMessage(`Maximum limit of ${maxFiles} images reached.`);
      return;
    }

    const filesToUpload = multiple ? fileList.slice(0, remainingSlots) : [fileList[0]];
    setUploading(true);

    try {
      const newUrls = [];

      for (const file of filesToUpload) {
        if (!file.type.startsWith("image/")) continue;

        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", folder);

        const res = await uploadImageAction(formData);
        if (res.success && res.url) {
          newUrls.push(res.url);
        } else {
          setErrorMessage(res.error || "Failed to upload one or more images");
        }
      }

      if (newUrls.length > 0) {
        if (multiple) {
          const updated = [...images, ...newUrls];
          if (onChange) onChange(updated);
        } else {
          if (onChange) onChange(newUrls[0]);
        }
      }
    } catch (err) {
      setErrorMessage(err.message || "An unexpected error occurred during upload");
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const handleRemove = (indexToRemove, e) => {
    e.stopPropagation();
    e.preventDefault();
    if (disabled) return;

    if (multiple) {
      const updated = images.filter((_, idx) => idx !== indexToRemove);
      if (onChange) onChange(updated);
    } else {
      if (onChange) onChange("");
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled || uploading) return;
    if (e.dataTransfer?.files) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const canUploadMore = multiple ? images.length < maxFiles : images.length === 0;

  return (
    <div className={`space-y-3 ${className}`}>
      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
          {images.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="group relative aspect-square rounded-xl overflow-hidden border border-border/80 bg-muted/30 shadow-2xs"
            >
              <Image
                src={url}
                alt={`Uploaded image ${idx + 1}`}
                fill
                sizes="(max-width: 640px) 33vw, 25vw"
                className="object-cover transition-transform duration-200 group-hover:scale-105"
                unoptimized={url.includes("res.cloudinary.com")}
              />

              {idx === 0 && multiple && (
                <span className="absolute bottom-1 left-1 rounded-md bg-black/70 px-1.5 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider backdrop-blur-xs select-none">
                  {isGujarati ? "મુખ્ય" : "Cover"}
                </span>
              )}

              <button
                type="button"
                onClick={(e) => handleRemove(idx, e)}
                disabled={disabled}
                aria-label="Remove image"
                className="absolute top-1 right-1 flex size-5.5 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-xs hover:bg-rose-600 transition-colors shadow-xs"
              >
                <X className="size-3" />
              </button>
            </div>
          ))}

          {canUploadMore && (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={disabled || uploading}
              className="flex aspect-square flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-muted/20 hover:bg-muted/40 transition-colors text-muted-foreground hover:text-foreground"
            >
              {uploading ? (
                <Loader2 className="size-5 animate-spin text-primary" />
              ) : (
                <>
                  <ImagePlus className="size-5 mb-0.5 text-muted-foreground" />
                  <span className="text-[10px] font-semibold">{isGujarati ? "વધુ ઉમેરો" : "Add More"}</span>
                </>
              )}
            </button>
          )}
        </div>
      )}

      {canUploadMore && images.length === 0 && (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={() => !uploading && !disabled && inputRef.current?.click()}
          className={`cursor-pointer rounded-xl border border-dashed border-border/80 bg-muted/20 hover:bg-muted/30 transition-colors p-4 text-center select-none ${
            uploading ? "opacity-75 pointer-events-none" : ""
          }`}
        >
          {uploading ? (
            <div className="flex flex-col items-center justify-center py-2">
              <Loader2 className="size-7 text-primary animate-spin mb-1.5" />
              <p className="text-xs font-semibold text-foreground">
                {isGujarati ? "ફોટો અપલોડ થઈ રહ્યો છે..." : "Uploading image..."}
              </p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{isGujarati ? "કૃપા કરી રાહ જુઓ" : "Please wait a moment"}</p>
            </div>
          ) : (
            <>
              <UploadCloud className="mx-auto size-7 text-muted-foreground/80 mb-1" />
              <p className="text-xs font-semibold text-foreground">{defaultLabel}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{defaultDesc}</p>
            </>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        multiple={multiple}
        accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml"
        onChange={(e) => handleFiles(e.target.files)}
        className="hidden"
        disabled={disabled || uploading}
      />

      {errorMessage && (
        <p className="text-[11px] text-destructive font-medium">{errorMessage}</p>
      )}
    </div>
  );
}
