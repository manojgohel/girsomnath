"use server";

import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import { ClassifiedAd } from "@/models/classified-ad";
import { getCurrentUserAction } from "@/actions/auth-actions";
import { ADS_DATA } from "@/lib/classifieds-data";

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

async function seedInitialClassifiedsIfEmpty() {
  try {
    const count = await ClassifiedAd.countDocuments();
    if (count === 0 && Array.isArray(ADS_DATA) && ADS_DATA.length > 0) {
      const seedDocs = ADS_DATA.map((item) => ({
        title: item.title,
        slug: item.id || slugify(item.title),
        category: item.category || "Jobs",
        tag: item.tag || "Full-Time",
        compensation: item.compensation || "",
        location: item.location,
        taluka: item.taluka || "Veraval",
        poster: item.poster || "",
        contact: item.contact || "",
        whatsapp: item.whatsapp || "",
        email: item.email || "",
        description: item.description || "",
        requirements: item.requirements || [],
        image: item.image || "/images/classifieds/job-accountant.svg",
        gallery: item.gallery || [item.image || "/images/classifieds/job-accountant.svg"],
        verified: true,
        status: "approved",
      }));
      await ClassifiedAd.insertMany(seedDocs);
    }
  } catch (err) {
    console.error("seedInitialClassifiedsIfEmpty error:", err);
  }
}

export async function checkClassifiedSlugAvailabilityAction(rawSlug, excludeId = null) {
  try {
    await connectDB();
    const cleanSlug = slugify(rawSlug) || "ad";

    const query = { slug: cleanSlug };
    if (excludeId && excludeId.match(/^[0-9a-fA-F]{24}$/)) {
      query._id = { $ne: excludeId };
    }

    const existing = await ClassifiedAd.findOne(query).lean();
    if (!existing) {
      return { available: true, slug: cleanSlug };
    }

    const suggestedSlug = `${cleanSlug}-${generateNanoId(6)}`;
    return { available: false, slug: cleanSlug, suggestedSlug };
  } catch (err) {
    console.error("checkClassifiedSlugAvailabilityAction error:", err);
    return { available: false, slug: rawSlug, suggestedSlug: `${rawSlug}-${generateNanoId(6)}` };
  }
}

export async function resolveClassifiedSlugForTitleAction(title, excludeId = null) {
  try {
    await connectDB();
    const baseSlug = slugify(title) || "ad";

    const query = { slug: baseSlug };
    if (excludeId && excludeId.match(/^[0-9a-fA-F]{24}$/)) {
      query._id = { $ne: excludeId };
    }

    const existing = await ClassifiedAd.findOne(query).lean();
    if (!existing) {
      return { slug: baseSlug, isUnique: true };
    }

    const uniqueSlug = `${baseSlug}-${generateNanoId(6)}`;
    return { slug: uniqueSlug, isUnique: false };
  } catch (err) {
    console.error("resolveClassifiedSlugForTitleAction error:", err);
    return { slug: `${slugify(title) || "ad"}-${generateNanoId(6)}`, isUnique: false };
  }
}

export async function getApprovedClassifiedsAction({
  page = 1,
  limit = 8,
  search = "",
  category = "All",
  tag = "All",
  taluka = null,
} = {}) {
  try {
    await connectDB();
    await seedInitialClassifiedsIfEmpty();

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
        { poster: regex },
        { compensation: regex },
      ];
    }

    if (category && category.toLowerCase() !== "all") {
      query.category = { $regex: new RegExp(`^${category}$`, "i") };
    }

    if (tag && tag.toLowerCase() !== "all") {
      query.tag = { $regex: new RegExp(`^${tag}$`, "i") };
    }

    if (targetTaluka && targetTaluka !== "All Talukas" && targetTaluka.toLowerCase() !== "all") {
      query.taluka = targetTaluka;
    }

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageLimit = Math.max(1, parseInt(limit, 10) || 8);
    const skip = (currentPage - 1) * pageLimit;

    const [total, docs] = await Promise.all([
      ClassifiedAd.countDocuments(query),
      ClassifiedAd.find(query)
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
      compensation: doc.compensation || "",
      location: doc.location,
      taluka: doc.taluka || "Veraval",
      poster: doc.poster || "",
      contact: doc.contact || "",
      whatsapp: doc.whatsapp || "",
      email: doc.email || "",
      description: doc.description || "",
      requirements: doc.requirements || [],
      image: doc.image || "/images/classifieds/job-accountant.svg",
      gallery: doc.gallery || [],
      verified: doc.verified ?? false,
      status: doc.status,
      createdAt: doc.createdAt ? doc.createdAt.toISOString() : null,
    }));

    return {
      items,
      total,
      page: currentPage,
      limit: pageLimit,
      totalPages: Math.ceil(total / pageLimit) || 1,
    };
  } catch (err) {
    console.error("getApprovedClassifiedsAction error:", err);
    return {
      items: [],
      total: 0,
      page: 1,
      limit,
      totalPages: 1,
    };
  }
}

export async function getClassifiedItemAction(idOrSlug) {
  try {
    if (!idOrSlug) return null;
    await connectDB();
    const cleanParam = decodeURIComponent(idOrSlug).trim();
    let doc = null;

    doc = await ClassifiedAd.findOne({ slug: cleanParam }).lean();

    if (!doc && cleanParam !== idOrSlug) {
      doc = await ClassifiedAd.findOne({ slug: idOrSlug }).lean();
    }

    if (!doc && cleanParam.match(/^[0-9a-fA-F]{24}$/)) {
      doc = await ClassifiedAd.findById(cleanParam).lean();
    }

    if (!doc) {
      doc = await ClassifiedAd.findOne({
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
      compensation: doc.compensation || "",
      location: doc.location,
      taluka: doc.taluka || "Veraval",
      poster: doc.poster || "",
      contact: doc.contact || "",
      whatsapp: doc.whatsapp || "",
      email: doc.email || "",
      description: doc.description || "",
      requirements: doc.requirements || [],
      image: doc.image || "/images/classifieds/job-accountant.svg",
      gallery: doc.gallery || [],
      verified: doc.verified ?? false,
      status: doc.status,
      createdAt: doc.createdAt ? doc.createdAt.toISOString() : null,
    };
  } catch (err) {
    console.error("getClassifiedItemAction error:", err);
    return null;
  }
}

export async function createClassifiedAction(formData, { fromAdmin = false } = {}) {
  try {
    await connectDB();
    const user = await getCurrentUserAction();
    const isAdmin = user?.role === "admin";

    let targetSlug = slugify(formData.slug || formData.title) || "ad";
    const existing = await ClassifiedAd.findOne({ slug: targetSlug }).lean();
    if (existing) {
      targetSlug = `${targetSlug}-${generateNanoId(6)}`;
    }

    const defaultImage = "/images/classifieds/job-accountant.svg";
    const finalStatus = fromAdmin && isAdmin ? formData.status || "approved" : "pending";
    const finalVerified = finalStatus === "approved";

    const requirementsArray = Array.isArray(formData.requirements)
      ? formData.requirements
      : typeof formData.requirements === "string"
      ? formData.requirements.split(",").map((s) => s.trim()).filter(Boolean)
      : [];

    const galleryArray = Array.isArray(formData.gallery)
      ? formData.gallery.filter(Boolean)
      : Array.isArray(formData.images)
      ? formData.images.filter(Boolean)
      : [];

    const newDoc = await ClassifiedAd.create({
      title: formData.title,
      slug: targetSlug,
      category: formData.category || "Jobs",
      tag: formData.tag || "Full-Time",
      compensation: formData.compensation || "",
      location: formData.location || "Veraval",
      taluka: formData.taluka || "Veraval",
      poster: formData.poster || "",
      contact: formData.contact || "",
      whatsapp: formData.whatsapp || formData.contact?.replace(/[^0-9]/g, "") || "",
      email: formData.email || "",
      description: formData.description || "",
      requirements: requirementsArray,
      image: formData.image || galleryArray[0] || defaultImage,
      gallery: galleryArray.length > 0 ? galleryArray : [formData.image || defaultImage],
      verified: finalVerified,
      status: finalStatus,
    });

    revalidatePath("/classifieds");
    revalidatePath("/admin/classifieds");

    return {
      success: true,
      id: newDoc._id.toString(),
      slug: newDoc.slug,
      status: finalStatus,
    };
  } catch (err) {
    console.error("createClassifiedAction error:", err);
    return {
      success: false,
      error: err.message || "Failed to create classified ad",
    };
  }
}

export async function updateClassifiedAction(id, formData) {
  try {
    await connectDB();
    const user = await getCurrentUserAction();
    if (user?.role !== "admin") {
      return { success: false, error: "Unauthorized" };
    }

    const currentDoc = await ClassifiedAd.findById(id);
    if (!currentDoc) {
      return { success: false, error: "Classified ad not found" };
    }

    let targetSlug = currentDoc.slug;
    if (formData.slug && formData.slug !== currentDoc.slug) {
      const cleanSlug = slugify(formData.slug);
      const conflict = await ClassifiedAd.findOne({ slug: cleanSlug, _id: { $ne: id } });
      if (conflict) {
        targetSlug = `${cleanSlug}-${generateNanoId(6)}`;
      } else {
        targetSlug = cleanSlug;
      }
    }

    const requirementsArray = Array.isArray(formData.requirements)
      ? formData.requirements
      : typeof formData.requirements === "string"
      ? formData.requirements.split(",").map((s) => s.trim()).filter(Boolean)
      : currentDoc.requirements;

    const galleryArray = Array.isArray(formData.gallery)
      ? formData.gallery.filter(Boolean)
      : Array.isArray(formData.images)
      ? formData.images.filter(Boolean)
      : currentDoc.gallery;

    currentDoc.title = formData.title ?? currentDoc.title;
    currentDoc.slug = targetSlug;
    currentDoc.category = formData.category ?? currentDoc.category;
    currentDoc.tag = formData.tag ?? currentDoc.tag;
    currentDoc.compensation = formData.compensation ?? currentDoc.compensation;
    currentDoc.location = formData.location ?? currentDoc.location;
    currentDoc.taluka = formData.taluka ?? currentDoc.taluka;
    currentDoc.poster = formData.poster ?? currentDoc.poster;
    currentDoc.contact = formData.contact ?? currentDoc.contact;
    currentDoc.whatsapp = formData.whatsapp ?? currentDoc.whatsapp;
    currentDoc.email = formData.email ?? currentDoc.email;
    currentDoc.description = formData.description ?? currentDoc.description;
    currentDoc.requirements = requirementsArray;
    currentDoc.gallery = galleryArray;
    currentDoc.image = formData.image || galleryArray[0] || currentDoc.image;
    if (formData.status) {
      currentDoc.status = formData.status;
      currentDoc.verified = formData.status === "approved";
    }

    await currentDoc.save();

    revalidatePath("/classifieds");
    revalidatePath(`/classifieds/${currentDoc.slug}`);
    revalidatePath("/admin/classifieds");

    return {
      success: true,
      id: currentDoc._id.toString(),
      slug: currentDoc.slug,
    };
  } catch (err) {
    console.error("updateClassifiedAction error:", err);
    return {
      success: false,
      error: err.message || "Failed to update classified ad",
    };
  }
}

export async function deleteClassifiedAction(id) {
  try {
    await connectDB();
    const user = await getCurrentUserAction();
    if (user?.role !== "admin") {
      return { success: false, error: "Unauthorized" };
    }

    await ClassifiedAd.findByIdAndDelete(id);

    revalidatePath("/classifieds");
    revalidatePath("/admin/classifieds");

    return { success: true };
  } catch (err) {
    console.error("deleteClassifiedAction error:", err);
    return {
      success: false,
      error: err.message || "Failed to delete classified ad",
    };
  }
}

export async function updateClassifiedStatusAction(id, newStatus) {
  try {
    await connectDB();
    const user = await getCurrentUserAction();
    if (user?.role !== "admin") {
      return { success: false, error: "Unauthorized" };
    }

    const doc = await ClassifiedAd.findByIdAndUpdate(
      id,
      {
        status: newStatus,
        verified: newStatus === "approved",
      },
      { new: true }
    );

    if (!doc) return { success: false, error: "Ad not found" };

    revalidatePath("/classifieds");
    revalidatePath(`/classifieds/${doc.slug}`);
    revalidatePath("/admin/classifieds");

    return { success: true, status: doc.status };
  } catch (err) {
    console.error("updateClassifiedStatusAction error:", err);
    return {
      success: false,
      error: err.message || "Failed to update status",
    };
  }
}

export async function getAllClassifiedsAdminAction({
  page = 1,
  limit = 10,
  search = "",
  status = "all",
  category = "all",
  tag = "all",
} = {}) {
  try {
    await connectDB();
    await seedInitialClassifiedsIfEmpty();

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

    if (category && category.toLowerCase() !== "all") {
      query.category = { $regex: new RegExp(`^${category}$`, "i") };
    }

    if (tag && tag.toLowerCase() !== "all") {
      query.tag = { $regex: new RegExp(`^${tag}$`, "i") };
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      query.$or = [
        { title: regex },
        { location: regex },
        { poster: regex },
        { contact: regex },
        { description: regex },
        { slug: regex },
        { compensation: regex },
      ];
    }

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const pageLimit = Math.max(1, parseInt(limit, 10) || 10);
    const skip = (currentPage - 1) * pageLimit;

    const [total, docs] = await Promise.all([
      ClassifiedAd.countDocuments(query),
      ClassifiedAd.find(query)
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
      compensation: doc.compensation || "",
      location: doc.location,
      taluka: doc.taluka || "Veraval",
      poster: doc.poster || "",
      contact: doc.contact || "",
      whatsapp: doc.whatsapp || "",
      email: doc.email || "",
      description: doc.description || "",
      requirements: doc.requirements || [],
      image: doc.image || "/images/classifieds/job-accountant.svg",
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
    console.error("getAllClassifiedsAdminAction error:", err);
    return {
      items: [],
      total: 0,
      page: 1,
      limit,
      totalPages: 1,
    };
  }
}
