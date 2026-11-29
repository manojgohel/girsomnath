"use client";

import { ArrowRight } from "lucide-react";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
} from "@/components/ui/combobox";
import { useLanguage } from "@/components/language-provider";

const HOURLY_TIMES = [
  "06:00 AM",
  "07:00 AM",
  "08:00 AM",
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "01:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
  "06:00 PM",
  "07:00 PM",
  "08:00 PM",
  "09:00 PM",
  "10:00 PM",
  "11:00 PM",
  "12:00 AM",
];

function parseTimeRange(value) {
  const str = value && typeof value === "string" ? value : "";
  const parts = str.split("-").map((p) => p.trim());
  const start = parts[0] || "05:00 PM";
  const end = parts[1] || "10:00 PM";
  return { start, end };
}

export function TimeRangeInput({
  value = "",
  onChange,
  className = "",
}) {
  const { isGujarati } = useLanguage();
  const { start, end } = parseTimeRange(value);

  const handleStartChange = (val) => {
    if (!val) return;
    const formatted = `${val} - ${end}`;
    if (onChange) onChange(formatted);
  };

  const handleEndChange = (val) => {
    if (!val) return;
    const formatted = `${start} - ${val}`;
    if (onChange) onChange(formatted);
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      <div className="flex items-center gap-2 rounded-xl border border-border/70 bg-muted/20 p-1.5 sm:p-2">
        <div className="flex-1 min-w-0">
          <span className="block text-[10px] font-semibold text-muted-foreground uppercase px-1 mb-1">
            {isGujarati ? "શરૂઆત સમય" : "Start Time"}
          </span>
          <Combobox
            items={HOURLY_TIMES}
            value={start}
            onValueChange={handleStartChange}
          >
            <ComboboxInput
              placeholder="05:00 PM"
              className="h-8.5 w-full rounded-lg text-xs bg-background border-border/80 font-mono font-medium"
            />
            <ComboboxContent>
              <ComboboxList className="max-h-56">
                {HOURLY_TIMES.map((time) => (
                  <ComboboxItem
                    key={`ev-start-${time}`}
                    value={time}
                    className="text-xs font-mono"
                  >
                    {time}
                  </ComboboxItem>
                ))}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </div>

        <div className="shrink-0 flex items-center justify-center pt-4">
          <ArrowRight className="size-3.5 text-muted-foreground/70" />
        </div>

        <div className="flex-1 min-w-0">
          <span className="block text-[10px] font-semibold text-muted-foreground uppercase px-1 mb-1">
            {isGujarati ? "અંત સમય" : "End Time"}
          </span>
          <Combobox
            items={HOURLY_TIMES}
            value={end}
            onValueChange={handleEndChange}
          >
            <ComboboxInput
              placeholder="10:00 PM"
              className="h-8.5 w-full rounded-lg text-xs bg-background border-border/80 font-mono font-medium"
            />
            <ComboboxContent>
              <ComboboxList className="max-h-56">
                {HOURLY_TIMES.map((time) => (
                  <ComboboxItem
                    key={`ev-end-${time}`}
                    value={time}
                    className="text-xs font-mono"
                  >
                    {time}
                  </ComboboxItem>
                ))}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </div>
      </div>
    </div>
  );
}
