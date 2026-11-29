"use client";

import * as React from "react";
import { Plus, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";

export function TagInput({
  value = [],
  onChange,
  placeholder,
  className = "",
  buttonText,
}) {
  const { isGujarati } = useLanguage();
  const defaultPlaceholder = placeholder || (isGujarati ? "સેવા અથવા વિશેષતા ઉમેરો..." : "Add service or skill...");
  const defaultButtonText = buttonText || (isGujarati ? "ઉમેરો" : "Add");
  const [inputValue, setInputValue] = React.useState("");

  const tags = React.useMemo(() => {
    if (Array.isArray(value)) return value.filter(Boolean);
    if (typeof value === "string") {
      return value
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
    return [];
  }, [value]);

  const addTag = () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    const newItems = trimmed
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s && !tags.includes(s));

    if (newItems.length > 0) {
      const updated = [...tags, ...newItems];
      if (onChange) onChange(updated);
    }
    setInputValue("");
  };

  const removeTag = (indexToRemove) => {
    const updated = tags.filter((_, idx) => idx !== indexToRemove);
    if (onChange) onChange(updated);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addTag();
    } else if (e.key === "," && !e.shiftKey) {
      e.preventDefault();
      addTag();
    }
  };

  return (
    <div className={`space-y-2.5 ${className}`}>
      <div className="flex items-center gap-2">
        <Input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={defaultPlaceholder}
          className="h-9.5 rounded-xl text-xs bg-muted/30 border-border/70 flex-1"
        />
        <Button
          type="button"
          onClick={addTag}
          size="sm"
          disabled={!inputValue.trim()}
          className="h-9.5 rounded-xl px-3.5 text-xs font-semibold gap-1 shrink-0"
        >
          <Plus className="size-3.5" />
          <span>{defaultButtonText}</span>
        </Button>
      </div>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {tags.map((tag, index) => (
            <span
              key={`${tag}-${index}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-muted/40 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted/60"
            >
              <span>{tag}</span>
              <button
                type="button"
                onClick={() => removeTag(index)}
                aria-label={`Remove ${tag}`}
                className="rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground focus:outline-hidden"
              >
                <X className="size-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
