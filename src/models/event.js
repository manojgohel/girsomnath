import mongoose from "mongoose";

const EventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, index: true },
    category: { type: String, required: true, default: "Community & Culture" },
    tag: { type: String, required: true, default: "Festival" },
    date: { type: String, required: true },
    time: { type: String, default: "" },
    location: { type: String, required: true },
    taluka: { type: String, default: "Veraval" },
    price: { type: String, default: "Free Entry" },
    organizer: { type: String, default: "" },
    phone: { type: String, default: "" },
    whatsapp: { type: String, default: "" },
    email: { type: String, default: "" },
    description: { type: String, default: "" },
    highlights: { type: [String], default: [] },
    image: { type: String, default: "/images/events/beach-fest.svg" },
    gallery: { type: [String], default: [] },
    verified: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true }
);

export const Event =
  mongoose.models.Event || mongoose.model("Event", EventSchema);
