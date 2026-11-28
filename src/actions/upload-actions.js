"use server";

import cloudinary from "@/lib/cloudinary";

export async function uploadImageAction(formData) {
  try {
    const file = formData.get("file");
    const folder = formData.get("folder") || "girsomnath";

    if (!file) {
      return { success: false, error: "No file provided" };
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    return new Promise((resolve) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: "auto",
        },
        (error, result) => {
          if (error) {
            console.error("Cloudinary upload stream error:", error);
            resolve({
              success: false,
              error: error.message || "Upload failed",
            });
          } else {
            resolve({
              success: true,
              url: result.secure_url,
              publicId: result.public_id,
            });
          }
        }
      );

      uploadStream.end(buffer);
    });
  } catch (err) {
    console.error("uploadImageAction error:", err);
    return {
      success: false,
      error: err.message || "Failed to upload image",
    };
  }
}

export async function deleteImageAction(publicId) {
  try {
    if (!publicId) return { success: true };
    await cloudinary.uploader.destroy(publicId);
    return { success: true };
  } catch (err) {
    console.error("deleteImageAction error:", err);
    return { success: false, error: err.message };
  }
}
