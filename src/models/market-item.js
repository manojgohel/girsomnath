import mongoose from "mongoose";

const MarketItemSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, index: true },
    type: { type: String, required: true, default: "Sell" },
    category: { type: String, required: true, default: "Agro Machinery" },
    price: { type: String, required: true },
    location: { type: String, required: true },
    taluka: { type: String, default: "Veraval" },
    seller: { type: String, default: "" },
    phone: { type: String, default: "" },
    whatsapp: { type: String, default: "" },
    email: { type: String, default: "" },
    description: { type: String, default: "" },
    features: { type: [String], default: [] },
    image: { type: String, default: "/images/market/tractor.svg" },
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

export const MarketItem =
  mongoose.models.MarketItem || mongoose.model("MarketItem", MarketItemSchema);
