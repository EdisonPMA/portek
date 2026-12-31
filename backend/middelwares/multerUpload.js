// Use memory storage so files are never written to Render's ephemeral disk.
// The upload controller streams the buffer directly to Cloudinary.
const multer = require("multer");

const storage = multer.memoryStorage();

function createUploader(allowedMimes, maxSize = 10 * 1024 * 1024) {
  return multer({
    storage,
    limits: { fileSize: maxSize },
    fileFilter: (_req, file, cb) => {
      if (allowedMimes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error(`Invalid file type: ${file.mimetype}`));
      }
    },
  });
}

const imageMimes = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/svg+xml",
];

const videoMimes = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/x-msvideo",
];

const fileMimes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

module.exports = {
  imageUpload: createUploader(imageMimes),
  videoUpload: createUploader(videoMimes, 50 * 1024 * 1024),
  fileUpload:  createUploader(fileMimes,  15 * 1024 * 1024),
};
