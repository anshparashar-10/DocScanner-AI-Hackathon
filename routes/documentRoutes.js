// // // routes/documentRoutes.js
// // import express from "express";
// // import { analyzeDocument } from "../controllers/documentController.js";
// // import { upload } from "../middleware/uploadMiddleware.js";
// // import { protect } from "../middleware/authMiddleware.js";

// // const router = express.Router();

// // // Protected route: user must be logged in
// // router.post("/analyze", protect, upload.single("file"), analyzeDocument);

// // export default router;


// // routes/documentRoutes.js
// import express from "express";
// import { analyzeDocument } from "../controllers/documentController.js";
// import { upload } from "../middleware/uploadMiddleware.js";
// import { protect } from "../middleware/authMiddleware.js";

// const router = express.Router();

// router.post("/analyze", protect, upload.single("file"), analyzeDocument);

// export default router;


// routes/documentRoutes.js
// routes/documentRoutes.js
import express from "express";
import { analyzeDocument, compareDocuments } from "../controllers/documentController.js";
import { upload, uploadGoldAndTampered } from "../middleware/uploadMiddleware.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();


// Single document screening
router.post(
  "/analyze",
  protect,
  upload.single("file"),   // field name 'file' from React
  analyzeDocument
);


// POST /api/documents/compare
router.post(
  "/compare",
  protect,
  uploadGoldAndTampered,
  compareDocuments
);

export default router;

