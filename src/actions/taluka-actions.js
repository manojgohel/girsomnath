"use server";

import { cookies } from "next/headers";

export async function setSelectedTalukaCookieAction(talukaName) {
  const cookieStore = await cookies();
  const value = talukaName || "All Talukas";
  cookieStore.set("selected_taluka", value, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  return { success: true, taluka: value };
}

export async function getSelectedTalukaCookieAction() {
  const cookieStore = await cookies();
  const cookie = cookieStore.get("selected_taluka");
  return cookie?.value || "All Talukas";
}
