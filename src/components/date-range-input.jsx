"use client";

import { ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/components/language-provider";

export function DateRangeInput({
  value = "",
  onChange,
  className = "",
  required = false,
}) {
  const { isGujarati } = useLanguage();
  const parts = (value || "").split(" - ").map((p) => p.trim());
  const startDate = parts[0] || "";
  const endDate = parts[1] || "";

  const handleStartChange = (e) => {
    const newStart = e.target.value;
    const combined = newStart && endDate ? `${newStart} - ${endDate}` : newStart || endDate || "";
    if (onChange) onChange(combined);
  };

  const handleEndChange = (e) => {
    const newEnd = e.target.value;
    const combined = startDate && newEnd ? `${startDate} - ${newEnd}` : startDate || newEnd || "";
    if (onChange) onChange(combined);
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      <div className="flex items-center gap-2 rounded-xl border border-border/70 bg-muted/20 p-1.5 sm:p-2">
        <div className="flex-1 min-w-0">
          <span className="block text-[10px] font-semibold text-muted-foreground uppercase px-1 mb-1">
            {isGujarati ? "શરૂઆત તારીખ" : "Start Date"}
          </span>
          <Input
            type="date"
            required={required}
            value={startDate}
            onChange={handleStartChange}
            className="h-8.5 w-full rounded-lg text-xs bg-background border-border/80 px-2 font-medium cursor-pointer"
          />
        </div>

        <div className="shrink-0 flex items-center justify-center pt-4">
          <ArrowRight className="size-3.5 text-muted-foreground/70" />
        </div>

        <div className="flex-1 min-w-0">
          <span className="block text-[10px] font-semibold text-muted-foreground uppercase px-1 mb-1">
            {isGujarati ? "અંત તારીખ" : "End Date"}
          </span>
          <Input
            type="date"
            min={startDate || undefined}
            value={endDate}
            onChange={handleEndChange}
            className="h-8.5 w-full rounded-lg text-xs bg-background border-border/80 px-2 font-medium cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
