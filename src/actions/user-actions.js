"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { User, Session } from "@/models/user";
import { Directory } from "@/models/directory";
import { Event } from "@/models/event";
import { MarketItem } from "@/models/market-item";
import { ClassifiedAd } from "@/models/classified-ad";
import { getCurrentUserAction } from "@/actions/auth-actions";

async function verifyAdmin() {
  const user = await getCurrentUserAction();
  if (!user || user.role !== "admin") {
    throw new Error("Unauthorized: Admin access required");
  }
  return user;
}

export async function getUsersAdminAction({
  page = 1,
  limit = 10,
  search = "",
  role = "all",
} = {}) {
  try {
    await verifyAdmin();
    await connectDB();

    const query = {};

    if (search && search.trim()) {
      const cleanSearch = search.trim();
      const regex = new RegExp(cleanSearch, "i");
      query.$or = [{ name: regex }, { phone: regex }];
    }

    if (role && role !== "all") {
      query.role = role;
    }

    const skip = (Math.max(1, page) - 1) * limit;

    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(query),
    ]);

    const formattedUsers = users.map((u) => ({
      id: u._id.toString(),
      name: u.name || "Unnamed User",
      phone: u.phone,
      role: u.role || "user",
      image: u.image || "",
      createdAt: u.createdAt ? u.createdAt.toISOString() : new Date().toISOString(),
      updatedAt: u.updatedAt ? u.updatedAt.toISOString() : new Date().toISOString(),
    }));

    return {
      success: true,
      users: formattedUsers,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      page,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message || "Failed to fetch users",
      users: [],
      total: 0,
      totalPages: 1,
      page: 1,
    };
  }
}

export async function createUserAdminAction(userData) {
  try {
    await verifyAdmin();
    await connectDB();

    const cleanPhone = (userData.phone || "").replace(/[^0-9]/g, "").slice(-10);
    if (!cleanPhone || cleanPhone.length < 10) {
      return { success: false, error: "Please provide a valid 10-digit mobile number" };
    }

    const existing = await User.findOne({ phone: cleanPhone });
    if (existing) {
      return { success: false, error: "A user with this phone number already exists" };
    }

    const user = await User.create({
      name: userData.name?.trim() || `User ${cleanPhone.slice(-4)}`,
      phone: cleanPhone,
      role: userData.role === "admin" ? "admin" : "user",
      image: userData.image || "",
    });

    revalidatePath("/admin/users");
    revalidatePath("/admin");

    return {
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        phone: user.phone,
        role: user.role,
      },
    };
  } catch (error) {
    return { success: false, error: error.message || "Failed to create user" };
  }
}

export async function updateUserAdminAction(id, userData) {
  try {
    await verifyAdmin();
    await connectDB();

    const user = await User.findById(id);
    if (!user) {
      return { success: false, error: "User not found" };
    }

    if (userData.phone) {
      const cleanPhone = userData.phone.replace(/[^0-9]/g, "").slice(-10);
      if (cleanPhone.length === 10 && cleanPhone !== user.phone) {
        const dup = await User.findOne({ phone: cleanPhone, _id: { $ne: id } });
        if (dup) {
          return { success: false, error: "Phone number already in use by another user" };
        }
        user.phone = cleanPhone;
      }
    }

    if (userData.name !== undefined) {
      user.name = userData.name.trim();
    }

    if (userData.role && ["user", "admin"].includes(userData.role)) {
      user.role = userData.role;
    }

    if (userData.image !== undefined) {
      user.image = userData.image;
    }

    await user.save();

    revalidatePath("/admin/users");
    revalidatePath("/admin");

    return {
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        phone: user.phone,
        role: user.role,
      },
    };
  } catch (error) {
    return { success: false, error: error.message || "Failed to update user" };
  }
}

export async function toggleUserRoleAction(id) {
  try {
    const currentAdmin = await verifyAdmin();
    if (currentAdmin.id === id) {
      return { success: false, error: "Cannot change your own role" };
    }

    await connectDB();
    const user = await User.findById(id);
    if (!user) {
      return { success: false, error: "User not found" };
    }

    user.role = user.role === "admin" ? "user" : "admin";
    await user.save();

    revalidatePath("/admin/users");
    revalidatePath("/admin");

    return { success: true, role: user.role };
  } catch (error) {
    return { success: false, error: error.message || "Failed to toggle role" };
  }
}

export async function deleteUserAdminAction(id) {
  try {
    const currentAdmin = await verifyAdmin();
    if (currentAdmin.id === id) {
      return { success: false, error: "Cannot delete your own account" };
    }

    await connectDB();
    await User.findByIdAndDelete(id);
    await Session.deleteMany({ userId: id });

    revalidatePath("/admin/users");
    revalidatePath("/admin");

    return { success: true };
  } catch (error) {
    return { success: false, error: error.message || "Failed to delete user" };
  }
}

export async function getAdminDashboardStatsAction() {
  try {
    await verifyAdmin();
    await connectDB();

    const [
      totalUsers,
      totalAdmins,
      directoryTotal,
      directoryPending,
      directoryApproved,
      eventsTotal,
      eventsPending,
      eventsApproved,
      marketTotal,
      marketPending,
      marketApproved,
      classifiedsTotal,
      classifiedsPending,
      classifiedsApproved,
      recentUsers,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "admin" }),
      Directory.countDocuments(),
      Directory.countDocuments({ status: "pending" }),
      Directory.countDocuments({ status: "approved" }),
      Event.countDocuments(),
      Event.countDocuments({ status: "pending" }),
      Event.countDocuments({ status: "approved" }),
      MarketItem.countDocuments(),
      MarketItem.countDocuments({ status: "pending" }),
      MarketItem.countDocuments({ status: "approved" }),
      ClassifiedAd.countDocuments(),
      ClassifiedAd.countDocuments({ status: "pending" }),
      ClassifiedAd.countDocuments({ status: "approved" }),
      User.find().sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    const formattedRecentUsers = recentUsers.map((u) => ({
      id: u._id.toString(),
      name: u.name || "Unnamed",
      phone: u.phone,
      role: u.role || "user",
      createdAt: u.createdAt ? u.createdAt.toISOString() : new Date().toISOString(),
    }));

    return {
      success: true,
      stats: {
        users: { total: totalUsers, admins: totalAdmins },
        directory: {
          total: directoryTotal,
          pending: directoryPending,
          approved: directoryApproved,
        },
        events: {
          total: eventsTotal,
          pending: eventsPending,
          approved: eventsApproved,
        },
        market: {
          total: marketTotal,
          pending: marketPending,
          approved: marketApproved,
        },
        classifieds: {
          total: classifiedsTotal,
          pending: classifiedsPending,
          approved: classifiedsApproved,
        },
        totalPending:
          directoryPending + eventsPending + marketPending + classifiedsPending,
      },
      recentUsers: formattedRecentUsers,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message || "Failed to load dashboard stats",
      stats: {
        users: { total: 0, admins: 0 },
        directory: { total: 0, pending: 0, approved: 0 },
        events: { total: 0, pending: 0, approved: 0 },
        market: { total: 0, pending: 0, approved: 0 },
        classifieds: { total: 0, pending: 0, approved: 0 },
        totalPending: 0,
      },
      recentUsers: [],
    };
  }
}
