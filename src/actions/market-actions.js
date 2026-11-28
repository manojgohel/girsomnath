"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import { MarketItem } from "@/models/market-item";
import { getCurrentUserAction } from "@/actions/auth-actions";
import { MARKET_DATA } from "@/lib/market-data";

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

async function seedInitialMarketIfEmpty() {
  try {
    const count = await MarketItem.countDocuments();
    if (count === 0 && Array.isArray(MARKET_DATA) && MARKET_DATA.length > 0) {
      const seedDocs = MARKET_DATA.map((item) => ({
        title: item.title,
        slug: item.id || slugify(item.title),
        type: item.type || "Sell",
        category: item.category || "Agro Machinery",
        price: item.price,
        location: item.location,
        taluka: item.taluka || "Veraval",
        seller: item.seller || "",
        phone: item.phone || "",
        whatsapp: item.whatsapp || "",
        email: item.email || "",
        description: item.description || "",
        features: item.features || [],
        image: item.image || "/images/market/tractor.svg",
        gallery: item.gallery || [item.image || "/images/market/tractor.svg"],
        verified: true,
        status: "approved",
      }));
      await MarketItem.insertMany(seedDocs);
    }
  } catch (err) {
    console.error("seedInitialMarketIfEmpty error:", err);
  }
}

export async function checkMarketSlugAvailabilityAction(rawSlug, excludeId = null) {
  try {
    await connectDB();
    const cleanSlug = slugify(rawSlug) || "item";

    const query = { slug: cleanSlug };
    if (excludeId && excludeId.match(/^[0-9a-fA-F]{24}$/)) {
      query._id = { $ne: excludeId };
    }

    const existing = await MarketItem.findOne(query).lean();
    if (!existing) {
      return { available: true, slug: cleanSlug };
    }

    const suggestedSlug = `${cleanSlug}-${generateNanoId(6)}`;
    return { available: false, slug: cleanSlug, suggestedSlug };
  } catch (err) {
    console.error("checkMarketSlugAvailabilityAction error:", err);
    return { available: false, slug: rawSlug, suggestedSlug: `${rawSlug}-${generateNanoId(6)}` };
  }
}

export async function resolveMarketSlugForTitleAction(title, excludeId = null) {
  try {
    await connectDB();
    const baseSlug = slugify(title) || "item";

    const query = { slug: baseSlug };
    if (excludeId && excludeId.match(/^[0-9a-fA-F]{24}$/)) {
      query._id = { $ne: excludeId };
    }

    const existing = await MarketItem.findOne(query).lean();
    if (!existing) {
      return { slug: baseSlug, isUnique: true };
    }

    const uniqueSlug = `${baseSlug}-${generateNanoId(6)}`;
    return { slug: uniqueSlug, isUnique: false };
  } catch (err) {
    console.error("resolveMarketSlugForTitleAction error:", err);
    return { slug: `${slugify(title) || "item"}-${generateNanoId(6)}`, isUnique: false };
  }
}

export async function getApprovedMarketAction({
  page = 1,
  limit = 8,
  search = "",
  type = "All",
  category = "All",
  taluka = null,
} = {}) {
  try {
    await connectDB();
    await seedInitialMarketIfEmpty();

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
        { type: regex },
        { description: regex },
        { seller: regex },
      ];
    }

    if (type && type.toLowerCase() !== "all") {
      query.type = { $regex: new RegExp(`^${type}$`, "i") };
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
      MarketItem.countDocuments(query),
      MarketItem.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit)
        .lean(),
    ]);

    const items = docs.map((doc) => ({
      id: doc._id.toString(),
      slug: doc.slug || doc._id.toString(),
      title: doc.title,
      type: doc.type,
      category: doc.category,
      price: doc.price,
      location: doc.location,
      taluka: doc.taluka || "Veraval",
      seller: doc.seller || "",
      phone: doc.phone || "",
      whatsapp: doc.whatsapp || "",
      email: doc.email || "",
      description: doc.description || "",
      features: doc.features || [],
      image: doc.image || "/images/market/tractor.svg",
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
    console.error("getApprovedMarketAction error:", err);
    return {
      items: [],
      total: 0,
      page: 1,
      limit,
      totalPages: 1,
    };
  }
}

export async function getMarketItemAction(idOrSlug) {
  try {
    if (!idOrSlug) return null;
    await connectDB();
    const cleanParam = decodeURIComponent(idOrSlug).trim();
    let doc = null;

    doc = await MarketItem.findOne({ slug: cleanParam }).lean();

    if (!doc && cleanParam !== idOrSlug) {
      doc = await MarketItem.findOne({ slug: idOrSlug }).lean();
    }

    if (!doc && cleanParam.match(/^[0-9a-fA-F]{24}$/)) {
      doc = await MarketItem.findById(cleanParam).lean();
    }

    if (!doc) {
      doc = await MarketItem.findOne({
        title: { $regex: new RegExp(`^${cleanParam.replace(/-/g, " ")}$`, "i") },
      }).lean();
    }

    if (!doc) return null;

    return {
      id: doc._id.toString(),
      slug: doc.slug || doc._id.toString(),
      title: doc.title,
      type: doc.type,
      category: doc.category,
      price: doc.price,
      location: doc.location,
      taluka: doc.taluka || "Veraval",
      seller: doc.seller || "",
      phone: doc.phone || "",
      whatsapp: doc.whatsapp || "",
      email: doc.email || "",
      description: doc.description || "",
      features: doc.features || [],
      image: doc.image || "/images/market/tractor.svg",
      gallery: doc.gallery || [],
      verified: doc.verified ?? false,
      status: doc.status,
    };
  } catch (err) {
    console.error("getMarketItemAction error:", err);
    return null;
  }
}

export async function createMarketItemAction(formData, { fromAdmin = false } = {}) {
  try {
    await connectDB();
    const user = await getCurrentUserAction();
    const isAdmin = user?.role === "admin";

    let targetSlug = slugify(formData.slug || formData.title) || "item";
    const existing = await MarketItem.findOne({ slug: targetSlug }).lean();
    if (existing) {
      targetSlug = `${targetSlug}-${generateNanoId(6)}`;
    }

    const defaultImage = "/images/market/tractor.svg";
    const finalStatus = fromAdmin && isAdmin ? formData.status || "approved" : "pending";
    const finalVerified = finalStatus === "approved";

    const featuresArray = Array.isArray(formData.features)
      ? formData.features
      : typeof formData.features === "string"
      ? formData.features.split(",").map((s) => s.trim()).filter(Boolean)
      : [];

    const galleryArray = Array.isArray(formData.gallery)
      ? formData.gallery.filter(Boolean)
      : Array.isArray(formData.images)
      ? formData.images.filter(Boolean)
      : [];

    const newDoc = await MarketItem.create({
      title: formData.title,
      slug: targetSlug,
      type: formData.type || "Sell",
      category: formData.category || "Agro Machinery",
      price: formData.price,
      location: formData.location || "Veraval",
      taluka: formData.taluka || "Veraval",
      seller: formData.seller || "",
      phone: formData.phone || "",
      whatsapp: formData.whatsapp || formData.phone?.replace(/[^0-9]/g, "") || "",
      email: formData.email || "",
      description: formData.description || "",
      features: featuresArray,
      image: formData.image || galleryArray[0] || defaultImage,
      gallery: galleryArray.length > 0 ? galleryArray : [formData.image || defaultImage],
      verified: finalVerified,
      status: finalStatus,
    });

    revalidatePath("/market");
    revalidatePath("/admin/marketplace");

    return {
      success: true,
      id: newDoc._id.toString(),
      slug: newDoc.slug,
      status: finalStatus,
    };
  } catch (err) {
    console.error("createMarketItemAction error:", err);
    return {
      success: false,
      error: err.message || "Failed to create marketplace item",
    };
  }
}

export async function updateMarketItemAction(id, formData) {
  try {
    await connectDB();
    const user = await getCurrentUserAction();
    if (user?.role !== "admin") {
      return { success: false, error: "Unauthorized" };
    }

    const currentDoc = await MarketItem.findById(id);
    if (!currentDoc) {
      return { success: false, error: "Marketplace item not found" };
    }

    let targetSlug = currentDoc.slug;
    if (formData.slug && formData.slug !== currentDoc.slug) {
      const cleanSlug = slugify(formData.slug);
      const conflict = await MarketItem.findOne({ slug: cleanSlug, _id: { $ne: id } });
      if (conflict) {
        targetSlug = `${cleanSlug}-${generateNanoId(6)}`;
      } else {
        targetSlug = cleanSlug;
      }
    }

    const featuresArray = Array.isArray(formData.features)
      ? formData.features
      : typeof formData.features === "string"
      ? formData.features.split(",").map((s) => s.trim()).filter(Boolean)
      : currentDoc.features;

    const galleryArray = Array.isArray(formData.gallery)
      ? formData.gallery.filter(Boolean)
      : Array.isArray(formData.images)
      ? formData.images.filter(Boolean)
      : currentDoc.gallery;

    currentDoc.title = formData.title ?? currentDoc.title;
    currentDoc.slug = targetSlug;
    currentDoc.type = formData.type ?? currentDoc.type;
    currentDoc.category = formData.category ?? currentDoc.category;
    currentDoc.price = formData.price ?? currentDoc.price;
    currentDoc.location = formData.location ?? currentDoc.location;
    currentDoc.taluka = formData.taluka ?? currentDoc.taluka;
    currentDoc.seller = formData.seller ?? currentDoc.seller;
    currentDoc.phone = formData.phone ?? currentDoc.phone;
    currentDoc.whatsapp = formData.whatsapp ?? currentDoc.whatsapp;
    currentDoc.email = formData.email ?? currentDoc.email;
    currentDoc.description = formData.description ?? currentDoc.description;
    currentDoc.features = featuresArray;
    currentDoc.gallery = galleryArray;
    currentDoc.image = formData.image || galleryArray[0] || currentDoc.image;
    if (formData.status) {
      currentDoc.status = formData.status;
      currentDoc.verified = formData.status === "approved";
    }

    await currentDoc.save();

    revalidatePath("/market");
    revalidatePath(`/market/${currentDoc.slug}`);
    revalidatePath("/admin/marketplace");

    return {
      success: true,
      id: currentDoc._id.toString(),
      slug: currentDoc.slug,
    };
  } catch (err) {
    console.error("updateMarketItemAction error:", err);
    return {
      success: false,
      error: err.message || "Failed to update item",
    };
  }
}

export async function deleteMarketItemAction(id) {
  try {
    await connectDB();
    const user = await getCurrentUserAction();
    if (user?.role !== "admin") {
      return { success: false, error: "Unauthorized" };
    }

    await MarketItem.findByIdAndDelete(id);

    revalidatePath("/market");
    revalidatePath("/admin/marketplace");

    return { success: true };
  } catch (err) {
    console.error("deleteMarketItemAction error:", err);
    return {
      success: false,
      error: err.message || "Failed to delete item",
    };
  }
}

export async function updateMarketItemStatusAction(id, newStatus) {
  try {
    await connectDB();
    const user = await getCurrentUserAction();
    if (user?.role !== "admin") {
      return { success: false, error: "Unauthorized" };
    }

    const doc = await MarketItem.findByIdAndUpdate(
      id,
      {
        status: newStatus,
        verified: newStatus === "approved",
      },
      { new: true }
    );

    if (!doc) return { success: false, error: "Item not found" };

    revalidatePath("/market");
    revalidatePath(`/market/${doc.slug}`);
    revalidatePath("/admin/marketplace");

    return { success: true, status: doc.status };
  } catch (err) {
    console.error("updateMarketItemStatusAction error:", err);
    return {
      success: false,
      error: err.message || "Failed to update status",
    };
  }
}

export async function getAllMarketAdminAction({
  page = 1,
  limit = 10,
  search = "",
  status = "all",
  type = "all",
  category = "all",
} = {}) {
  try {
    await connectDB();
    await seedInitialMarketIfEmpty();

    const user = await getCurrentUserAction();
    if (user?.role !== "admin") {
      return {
        items: [],
        total: 0,
        page: 1,
        limit,
        totalPages: 1,
      };
    }

    const query = {};

    if (status && status.toLowerCase() !== "all") {
      query.status = status;
    }

    if (type && type.toLowerCase() !== "all") {
      query.type = { $regex: new RegExp(`^${type}$`, "i") };
    }

    if (category && category.toLowerCase() !== "all") {
      query.category = { $regex: new RegExp(`^${category}$`, "i") };
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      query.$or = [
        { title: regex },
        { location: regex },
        { seller: regex },
        { phone: regex },
        { description: regex },
        { slug: regex },
      ];
    }

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageLimit = Math.max(1, parseInt(limit, 10) || 10);
    const skip = (currentPage - 1) * pageLimit;

    const [total, docs] = await Promise.all([
      MarketItem.countDocuments(query),
      MarketItem.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageLimit)
        .lean(),
    ]);

    const items = docs.map((doc) => ({
      id: doc._id.toString(),
      slug: doc.slug || doc._id.toString(),
      title: doc.title,
      type: doc.type,
      category: doc.category,
      price: doc.price,
      location: doc.location,
      taluka: doc.taluka || "Veraval",
      seller: doc.seller || "",
      phone: doc.phone || "",
      whatsapp: doc.whatsapp || "",
      email: doc.email || "",
      description: doc.description || "",
      features: doc.features || [],
      image: doc.image || "/images/market/tractor.svg",
      gallery: doc.gallery || [],
      verified: doc.verified ?? false,
      status: doc.status,
      createdAt: doc.createdAt ? doc.createdAt.toISOString() : null,
      updatedAt: doc.updatedAt ? doc.updatedAt.toISOString() : null,
    }));

    return {
      items,
      total,
      page: currentPage,
      limit: pageLimit,
      totalPages: Math.ceil(total / pageLimit) || 1,
    };
  } catch (err) {
    console.error("getAllMarketAdminAction error:", err);
    return {
      items: [],
      total: 0,
      page: 1,
      limit,
      totalPages: 1,
    };
  }
}
