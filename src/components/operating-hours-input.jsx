"use client";

import { Clock } from "lucide-react";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
} from "@/components/ui/combobox";
import { DEFAULT_OPERATING_HOURS } from "@/lib/constants";
import { useLanguage } from "@/components/language-provider";

const HOURLY_TIMES = [
  "12:00 AM",
  "01:00 AM",
  "02:00 AM",
  "03:00 AM",
  "04:00 AM",
  "05:00 AM",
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
];

function parseTimeRange(value) {
  const defaultValue = DEFAULT_OPERATING_HOURS || "09:00 AM - 08:00 PM";
  const str = value && typeof value === "string" ? value : defaultValue;
  const parts = str.split("-").map((p) => p.trim());

  const start = parts[0] || "09:00 AM";
  const end = parts[1] || "08:00 PM";

  return { start, end };
}

export function OperatingHoursInput({
  value = DEFAULT_OPERATING_HOURS,
  onChange,
  className = "",
}) {
  const { isGujarati } = useLanguage();
  const { start, end } = parseTimeRange(value || DEFAULT_OPERATING_HOURS);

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

  const currentFormatted = `${start} - ${end}`;

  return (
    <div className={`space-y-1.5 ${className}`}>
      <div className="w-full rounded-2xl border border-border/80 bg-muted/20 p-2 sm:p-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            <Clock className="size-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <Combobox
              items={HOURLY_TIMES}
              value={start}
              onValueChange={handleStartChange}
            >
              <ComboboxInput
                placeholder="09:00 AM"
                className="h-9 w-full rounded-xl text-xs bg-card border-border/80 font-mono font-medium"
              />
              <ComboboxContent>
                <ComboboxList className="max-h-56">
                  {HOURLY_TIMES.map((time) => (
                    <ComboboxItem
                      key={`start-${time}`}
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

          <span className="text-[11px] font-bold text-muted-foreground uppercase px-1 select-none shrink-0">
            {isGujarati ? "થી" : "TO"}
          </span>

          <div className="flex-1 min-w-0">
            <Combobox
              items={HOURLY_TIMES}
              value={end}
              onValueChange={handleEndChange}
            >
              <ComboboxInput
                placeholder="08:00 PM"
                className="h-9 w-full rounded-xl text-xs bg-card border-border/80 font-mono font-medium"
              />
              <ComboboxContent>
                <ComboboxList className="max-h-56">
                  {HOURLY_TIMES.map((time) => (
                    <ComboboxItem
                      key={`end-${time}`}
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

      <div className="flex items-center justify-between text-[11px] text-muted-foreground px-0.5 pt-0.5">
        <span>{isGujarati ? "સમય ફોર્મેટ:" : "Operating format:"}</span>
        <span className="font-mono font-bold text-xs text-foreground bg-muted/60 px-2 py-0.5 rounded-md border border-border/70">
          {currentFormatted}
        </span>
      </div>
    </div>
  );
}
