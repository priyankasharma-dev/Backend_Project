import multer from "multer";
import path from "path";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // If "public" is in your project root, better to remove leading "/"
    cb(null, "public/temp");
  },
  filename: function (req, file, cb) {
    // Use the file object, not a string literal
    // Simple: keep original name
    cb(null, file.originalname);

    // OR if you want a unique name:
    // const ext = path.extname(file.originalname);
    // cb(null, file.fieldname + "-" + Date.now() + ext);
  }
});

export const uploadMulter = multer({ storage });