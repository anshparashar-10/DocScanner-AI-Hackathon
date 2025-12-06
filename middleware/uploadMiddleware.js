// // middleware/uploadMiddleware.js
// import multer from "multer";
// import path from "path";
// import fs from "fs";

// // const uploadsDir = path.join(process.cwd(), "uploads");
// // if (!fs.existsSync(uploadsDir)) {
// //   fs.mkdirSync(uploadsDir);
// // }

// // const storage = multer.diskStorage({
// //   destination: function (req, file, cb) {
// //     cb(null, uploadsDir);
// //   },
// //   filename: function (req, file, cb) {
// //     const timestamp = Date.now();
// //     const ext = path.extname(file.originalname) || ".pdf";
// //     cb(null, `doc_${timestamp}${ext}`);
// //   },
// // });


// const uploadsDir = path.join(process.cwd(), "uploads");
// if (!fs.existsSync(uploadsDir)) {
//   fs.mkdirSync(uploadsDir);
// }

// const storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, uploadsDir);
//   },
//   filename: function (req, file, cb) {
//     const timestamp = Date.now();
//     const ext = path.extname(file.originalname) || ".pdf";
//     cb(null, `${file.fieldname}_${timestamp}${ext}`);
//   },
// });

// const fileFilter = (req, file, cb) => {
//   if (file.mimetype === "application/pdf") {
//     cb(null, true);
//   } else {
//     cb(new Error("Only PDF files are allowed"), false);
//   }
// };

// // export const upload = multer({
// //   storage,
// //   fileFilter,
// //   limits: {
// //     fileSize: 10 * 1024 * 1024, // 10 MB
// //   },
// // });

// export const upload = multer({
//   storage,
//   fileFilter,
//   limits: { fileSize: 20 * 1024 * 1024 },
// });


// export const uploadGoldAndTampered = upload.fields([
//   { name: "gold", maxCount: 1 },
//   { name: "tampered", maxCount: 1 },
// ]);


import multer from "multer";
import path from "path";
import fs from "fs";

const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname) || ".pdf";
    cb(null, `${file.fieldname}_${timestamp}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === "application/pdf") {
    cb(null, true);
  } else {
    cb(new Error("Only PDF files are allowed"), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 20 * 1024 * 1024 },
});

export const uploadGoldAndTampered = upload.fields([
  { name: "gold", maxCount: 1 },
  { name: "tampered", maxCount: 1 },
]);
