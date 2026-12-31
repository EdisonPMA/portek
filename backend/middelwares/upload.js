const cloudinary = require("../config/cloudinary");

/**
 * Upload a file buffer to Cloudinary.
 * Works with multer memoryStorage (req.file.buffer).
 */
function uploadToCloudinary(buffer, options = {}) {
  const { resourceType = "image", folder = "portek" } = options;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType === "file" ? "raw" : resourceType,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
}

module.exports = uploadToCloudinary;
