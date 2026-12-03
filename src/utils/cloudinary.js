import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_NAME || process.env.Cloudinary_name,
  api_key: process.env.CLOUDINARY_API_KEY || process.env.Cloudinary_api_key,
  api_secret: process.env.CLOUDINARY_API_SECRET || process.env.Cloudinary_api_secret,
});

// Debug: log if credentials are loaded
if (!cloudinary.config().cloud_name) {
  console.error("❌ Cloudinary config missing! Check .env file.");
} else {
  console.log("✓ Cloudinary configured with cloud_name:", cloudinary.config().cloud_name);
}

export const uploadOnCloudinary = async (localFilePath) => {
  try {
    if (!localFilePath) {
      console.warn("⚠️  No file path provided");
      return null;
    }

    console.log("📤 Uploading to Cloudinary:", localFilePath);
    console.log("📂 File exists:", fs.existsSync(localFilePath));
    console.log("🔐 Cloudinary config: cloud_name=", cloudinary.config().cloud_name, "has_api_key=", !!cloudinary.config().api_key);

    const response = await cloudinary.uploader.upload(localFilePath, {
      resource_type: "auto",
    });

    // remove local temp file after successful upload
    try {
      if (localFilePath && fs.existsSync(localFilePath)) fs.unlinkSync(localFilePath);
    } catch (e) {
      console.warn("Failed to remove temp file:", e);
    }

    console.log("✅ File uploaded to Cloudinary:", response.secure_url || response.url);
    return response;
  } catch (error) {
    console.error("❌ Cloudinary upload FAILED!");
    console.error("   Error message:", error.message);
    console.error("   Error details:", error);
    
    if (localFilePath && fs.existsSync(localFilePath)) {
      try {
        fs.unlinkSync(localFilePath);
      } catch (e) {
        console.warn("Failed to remove temp file after upload error:", e);
      }
    }
    return null;
  }
};