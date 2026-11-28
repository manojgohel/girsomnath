"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import { Event } from "@/models/event";
import { getCurrentUserAction } from "@/actions/auth-actions";
import { EVENTS_DATA } from "@/lib/events-data";

function slugify(text) {
  if (!text) return "";
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function generateNanoId(size = 6) {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let id = "";
  const bytes = crypto.randomBytes(size);
  for (let i = 0; i < size; i++) {
    id += chars[bytes[i] % chars.length];
  }
  return id;
}

async function seedInitialEventsIfEmpty() {
  try {
    const count = await Event.countDocuments();
    if (count === 0 && Array.isArray(EVENTS_DATA) && EVENTS_DATA.length > 0) {
      const seedDocs = EVENTS_DATA.map((item) => ({
        title: item.title,
        slug: item.id || slugify(item.title),
        category: item.category || "Community & Culture",
        tag: item.tag || "Festival",
        date: item.date,
        time: item.time || "",
        location: item.location,
        taluka: "Veraval",
        price: item.price || "Free Entry",
        organizer: item.organizer || "",
        phone: item.phone || "",
        whatsapp: item.whatsapp || "",
        email: item.email || "",
        description: item.description || "",
        highlights: item.highlights || [],
        image: item.image || "/images/events/beach-fest.svg",
        gallery: item.gallery || [item.image || "/images/events/beach-fest.svg"],
        verified: true,
        status: "approved",
      }));
      await Event.insertMany(seedDocs);
    }
  } catch (err) {
    console.error("seedInitialEventsIfEmpty error:", err);
  }
}

export async function checkEventSlugAvailabilityAction(rawSlug, excludeId = null) {
  try {
    await connectDB();
    const cleanSlug = slugify(rawSlug) || "event";

    const query = { slug: cleanSlug };
    if (excludeId && excludeId.match(/^[0-9a-fA-F]{24}$/)) {
      query._id = { $ne: excludeId };
    }

    const existing = await Event.findOne(query).lean();
    if (!existing) {
      return { available: true, slug: cleanSlug };
    }

    const suggestedSlug = `${cleanSlug}-${generateNanoId(6)}`;
    return { available: false, slug: cleanSlug, suggestedSlug };
  } catch (err) {
    console.error("checkEventSlugAvailabilityAction error:", err);
    return { available: false, slug: rawSlug, suggestedSlug: `${rawSlug}-${generateNanoId(6)}` };
  }
}

export async function resolveEventSlugForTitleAction(title, excludeId = null) {
  try {
    await connectDB();
    const baseSlug = slugify(title) || "event";

    const query = { slug: baseSlug };
    if (excludeId && excludeId.match(/^[0-9a-fA-F]{24}$/)) {
      query._id = { $ne: excludeId };
    }

    const existing = await Event.findOne(query).lean();
    if (!existing) {
      return { slug: baseSlug, isUnique: true };
    }

    const uniqueSlug = `${baseSlug}-${generateNanoId(6)}`;
    return { slug: uniqueSlug, isUnique: false };
  } catch (err) {
    console.error("resolveEventSlugForTitleAction error:", err);
    return { slug: `${slugify(title) || "event"}-${generateNanoId(6)}`, isUnique: false };
  }
}

export async function getApprovedEventsAction({
  page = 1,
  limit = 8,
  search = "",
  tag = "All",
  category = "All",
  taluka = null,
} = {}) {
  try {
    await connectDB();
    await seedInitialEventsIfEmpty();

    let targetTaluka = taluka;
    if (!targetTaluka || targetTaluka === "All Talukas" || targetTaluka.toLowerCase() === "all") {
      try {
        const cookieStore = await cookies();
        const cookieVal = cookieStore.get("selected_taluka")?.value;
        if (cookieVal && cookieVal !== "All Talukas" && cookieVal.toLowerCase() !== "all") {
          targetTaluka = cookieVal;
        }
      } catch {
        // ignore
      }
    }

    const query = { status: "approved" };

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      query.$or = [
        { title: regex },
        { location: regex },
        { category: regex },
        { tag: regex },
        { description: regex },
        { organizer: regex },
      ];
    }

    if (tag && tag.toLowerCase() !== "all") {
      query.tag = { $regex: new RegExp(`^${tag}$`, "i") };
    }

    if (category && category.toLowerCase() !== "all") {
      query.category = { $regex: new RegExp(`^${category}$`, "i") };
    }

    if (targetTaluka && targetTaluka !== "All Talukas" && targetTaluka.toLowerCase() !== "all") {
      query.taluka = targetTaluka;
    }

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageLimit = Math.max(1, parseInt(limit, 10) || 8);
    const skip = (currentPage - 1) * pageLimit;

    const [total, docs] = await Promise.all([
      Event.countDocuments(query),
      Event.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit)
        .lean(),
    ]);

    const items = docs.map((doc) => ({
      id: doc._id.toString(),
      slug: doc.slug || doc._id.toString(),
      title: doc.title,
      category: doc.category,
      tag: doc.tag,
      date: doc.date,
      time: doc.time || "",
      location: doc.location,
      taluka: doc.taluka || "Veraval",
      price: doc.price || "Free Entry",
      organizer: doc.organizer || "",
      phone: doc.phone || "",
      whatsapp: doc.whatsapp || "",
      email: doc.email || "",
      description: doc.description || "",
      highlights: doc.highlights || [],
      image: doc.image || "/images/events/beach-fest.svg",
      gallery: doc.gallery || [],
      verified: doc.verified ?? false,
      status: doc.status,
    }));

    return {
      items,
      total,
      page: currentPage,
      limit: pageLimit,
      totalPages: Math.ceil(total / pageLimit) || 1,
    };
  } catch (err) {
    console.error("getApprovedEventsAction error:", err);
    return {
      items: [],
      total: 0,
      page: 1,
      limit,
      totalPages: 1,
    };
  }
}

export async function getEventItemAction(idOrSlug) {
  try {
    if (!idOrSlug) return null;
    await connectDB();
    const cleanParam = decodeURIComponent(idOrSlug).trim();
    let doc = null;

    doc = await Event.findOne({ slug: cleanParam }).lean();

    if (!doc && cleanParam !== idOrSlug) {
      doc = await Event.findOne({ slug: idOrSlug }).lean();
    }

    if (!doc && cleanParam.match(/^[0-9a-fA-F]{24}$/)) {
      doc = await Event.findById(cleanParam).lean();
    }

    if (!doc) {
      doc = await Event.findOne({
        title: { $regex: new RegExp(`^${cleanParam.replace(/-/g, " ")}$`, "i") },
      }).lean();
    }

    if (!doc) return null;

    return {
      id: doc._id.toString(),
      slug: doc.slug || doc._id.toString(),
      title: doc.title,
      category: doc.category,
      tag: doc.tag,
      date: doc.date,
      time: doc.time || "",
      location: doc.location,
      taluka: doc.taluka || "Veraval",
      price: doc.price || "Free Entry",
      organizer: doc.organizer || "",
      phone: doc.phone || "",
      whatsapp: doc.whatsapp || "",
      email: doc.email || "",
      description: doc.description || "",
      highlights: doc.highlights || [],
      image: doc.image || "/images/events/beach-fest.svg",
      gallery: doc.gallery || [],
      verified: doc.verified ?? false,
      status: doc.status,
    };
  } catch (err) {
    console.error("getEventItemAction error:", err);
    return null;
  }
}

export async function createEventAction(formData, { fromAdmin = false } = {}) {
  try {
    await connectDB();
    const user = await getCurrentUserAction();
    const isAdmin = user?.role === "admin";

    let targetSlug = slugify(formData.slug || formData.title) || "event";
    const existing = await Event.findOne({ slug: targetSlug }).lean();
    if (existing) {
      targetSlug = `${targetSlug}-${generateNanoId(6)}`;
    }

    const defaultImage = "/images/events/beach-fest.svg";
    const finalStatus = fromAdmin && isAdmin ? formData.status || "approved" : "pending";
    const finalVerified = finalStatus === "approved";

    const highlightsArray = Array.isArray(formData.highlights)
      ? formData.highlights
      : typeof formData.highlights === "string"
      ? formData.highlights.split(",").map((s) => s.trim()).filter(Boolean)
      : [];

    const galleryArray = Array.isArray(formData.gallery)
      ? formData.gallery.filter(Boolean)
      : Array.isArray(formData.images)
      ? formData.images.filter(Boolean)
      : [];

    const newDoc = await Event.create({
      title: formData.title,
      slug: targetSlug,
      category: formData.category || "Community & Culture",
      tag: formData.tag || "Festival",
      date: formData.date || "Upcoming",
      time: formData.time || "",
      location: formData.location || "Veraval",
      taluka: formData.taluka || "Veraval",
      price: formData.price || "Free Entry",
      organizer: formData.organizer || "",
      phone: formData.phone || "",
      whatsapp: formData.whatsapp || formData.phone?.replace(/[^0-9]/g, "") || "",
      email: formData.email || "",
      description: formData.description || "",
      highlights: highlightsArray,
      image: formData.image || galleryArray[0] || defaultImage,
      gallery: galleryArray.length > 0 ? galleryArray : [formData.image || defaultImage],
      verified: finalVerified,
      status: finalStatus,
    });

    revalidatePath("/events");
    revalidatePath("/admin/events");

    return {
      success: true,
      id: newDoc._id.toString(),
      slug: newDoc.slug,
      status: finalStatus,
    };
  } catch (err) {
    console.error("createEventAction error:", err);
    return {
      success: false,
      error: err.message || "Failed to create event",
    };
  }
}

export async function updateEventItemAction(id, data) {
  try {
    const user = await getCurrentUserAction();
    if (user?.role !== "admin") {
      throw new Error("Unauthorized");
    }

    await connectDB();

    let targetSlug = slugify(data.slug || data.title) || "event";
    const existing = await Event.findOne({
      slug: targetSlug,
      _id: { $ne: id },
    }).lean();

    if (existing) {
      targetSlug = `${targetSlug}-${generateNanoId(6)}`;
    }

    const highlightsArray = Array.isArray(data.highlights)
      ? data.highlights
      : typeof data.highlights === "string"
      ? data.highlights.split(",").map((s) => s.trim()).filter(Boolean)
      : [];

    const galleryArray = Array.isArray(data.gallery)
      ? data.gallery.filter(Boolean)
      : Array.isArray(data.images)
      ? data.images.filter(Boolean)
      : [];

    await Event.findByIdAndUpdate(id, {
      title: data.title,
      slug: targetSlug,
      category: data.category,
      tag: data.tag,
      date: data.date,
      time: data.time || "",
      location: data.location,
      taluka: data.taluka || "Veraval",
      price: data.price || "Free Entry",
      organizer: data.organizer || "",
      phone: data.phone || "",
      whatsapp: data.whatsapp || "",
      email: data.email || "",
      description: data.description || "",
      highlights: highlightsArray,
      image: data.image || galleryArray[0] || "/images/events/beach-fest.svg",
      gallery: galleryArray.length > 0 ? galleryArray : [data.image || "/images/events/beach-fest.svg"],
      status: data.status,
      verified: data.status === "approved",
    });

    revalidatePath("/events");
    revalidatePath("/admin/events");

    return { success: true };
  } catch (err) {
    console.error("updateEventItemAction error:", err);
    return { success: false, error: err.message };
  }
}

export async function updateEventStatusAction(id, status) {
  try {
    const user = await getCurrentUserAction();
    if (user?.role !== "admin") {
      throw new Error("Unauthorized");
    }

    await connectDB();
    await Event.findByIdAndUpdate(id, {
      status,
      verified: status === "approved",
    });

    revalidatePath("/events");
    revalidatePath("/admin/events");

    return { success: true };
  } catch (err) {
    console.error("updateEventStatusAction error:", err);
    return { success: false, error: err.message };
  }
}

export async function deleteEventAction(id) {
  try {
    const user = await getCurrentUserAction();
    if (user?.role !== "admin") {
      throw new Error("Unauthorized");
    }

    await connectDB();
    await Event.findByIdAndDelete(id);

    revalidatePath("/events");
    revalidatePath("/admin/events");

    return { success: true };
  } catch (err) {
    console.error("deleteEventAction error:", err);
    return { success: false, error: err.message };
  }
}

export async function getAllEventsAdminAction({
  page = 1,
  limit = 10,
  search = "",
  status = "All",
  tag = "All",
  category = "All",
} = {}) {
  try {
    const user = await getCurrentUserAction();
    if (user?.role !== "admin") {
      throw new Error("Unauthorized");
    }

    await connectDB();
    await seedInitialEventsIfEmpty();

    const query = {};

    if (status && status !== "All") {
      query.status = status;
    }

    if (tag && tag !== "All") {
      query.tag = { $regex: new RegExp(`^${tag}$`, "i") };
    }

    if (category && category !== "All") {
      query.category = { $regex: new RegExp(`^${category}$`, "i") };
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      query.$or = [
        { title: regex },
        { slug: regex },
        { location: regex },
        { organizer: regex },
        { phone: regex },
      ];
    }

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageLimit = Math.max(1, parseInt(limit, 10) || 10);
    const skip = (currentPage - 1) * pageLimit;

    const [total, docs, statsTotal, statsApproved, statsPending, statsRejected] =
      await Promise.all([
        Event.countDocuments(query),
        Event.find(query)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(pageLimit)
          .lean(),
        Event.countDocuments(),
        Event.countDocuments({ status: "approved" }),
        Event.countDocuments({ status: "pending" }),
        Event.countDocuments({ status: "rejected" }),
      ]);

    const items = docs.map((doc) => ({
      id: doc._id.toString(),
      slug: doc.slug || doc._id.toString(),
      title: doc.title,
      category: doc.category,
      tag: doc.tag,
      date: doc.date,
      time: doc.time || "",
      location: doc.location,
      taluka: doc.taluka || "Veraval",
      price: doc.price || "Free Entry",
      organizer: doc.organizer || "",
      phone: doc.phone || "",
      whatsapp: doc.whatsapp || "",
      email: doc.email || "",
      description: doc.description || "",
      highlights: doc.highlights || [],
      image: doc.image || "/images/events/beach-fest.svg",
      gallery: doc.gallery || [],
      verified: doc.verified ?? false,
      status: doc.status,
      createdAt: doc.createdAt?.toISOString?.() || null,
    }));

    return {
      items,
      total,
      page: currentPage,
      limit: pageLimit,
      totalPages: Math.ceil(total / pageLimit) || 1,
      stats: {
        total: statsTotal,
        approved: statsApproved,
        pending: statsPending,
        rejected: statsRejected,
      },
    };
  } catch (err) {
    console.error("getAllEventsAdminAction error:", err);
    return {
      items: [],
      total: 0,
      page: 1,
      limit,
      totalPages: 1,
      stats: { total: 0, approved: 0, pending: 0, rejected: 0 },
    };
  }
}
