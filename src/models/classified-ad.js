import mongoose from "mongoose";

const ClassifiedAdSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, index: true },
    category: { type: String, required: true, default: "Jobs" },
    tag: { type: String, required: true, default: "Full-Time" },
    compensation: { type: String, default: "" },
    location: { type: String, required: true },
    taluka: { type: String, default: "Veraval" },
    poster: { type: String, default: "" },
    contact: { type: String, default: "" },
    whatsapp: { type: String, default: "" },
    email: { type: String, default: "" },
    description: { type: String, default: "" },
    requirements: { type: [String], default: [] },
    image: { type: String, default: "/images/classifieds/job-accountant.svg" },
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

export const ClassifiedAd =
  mongoose.models.ClassifiedAd || mongoose.model("ClassifiedAd", ClassifiedAdSchema);
