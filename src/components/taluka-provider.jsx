"use client";

import { createContext, useContext, useState } from "react";
import { TALUKAS, TALUKAS_LIST } from "@/lib/constants";
import { setSelectedTalukaCookieAction } from "@/actions/taluka-actions";

export { TALUKAS, TALUKAS_LIST };

const TalukaContext = createContext({
  selectedTaluka: "All Talukas",
  setSelectedTaluka: () => {},
  isPickerOpen: false,
  setIsPickerOpen: () => {},
  selectTaluka: () => {},
});

function getInitialCookieTaluka(defaultVal) {
  if (typeof document !== "undefined") {
    const match = document.cookie.match(/(?:^|;\s*)selected_taluka=([^;]+)/);
    if (match && match[1]) {
      try {
        return decodeURIComponent(match[1]);
      } catch {
        // ignore
      }
    }
  }
  return defaultVal;
}

export function TalukaProvider({ children, initialTaluka = "All Talukas" }) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [selectedTaluka, setSelectedTaluka] = useState(() =>
    getInitialCookieTaluka(initialTaluka || "All Talukas")
  );

  const selectTaluka = (taluka) => {
    const val = taluka || "All Talukas";
    setSelectedTaluka(val);
    setIsPickerOpen(false);
    if (typeof document !== "undefined") {
      document.cookie = `selected_taluka=${encodeURIComponent(val)}; path=/; max-age=31536000; SameSite=Lax`;
    }
    setSelectedTalukaCookieAction(val).catch(() => {});
  };

  return (
    <TalukaContext.Provider
      value={{
        selectedTaluka,
        setSelectedTaluka,
        isPickerOpen,
        setIsPickerOpen,
        selectTaluka,
      }}
    >
      {children}
    </TalukaContext.Provider>
  );
}

export const useTaluka = () => useContext(TalukaContext);
