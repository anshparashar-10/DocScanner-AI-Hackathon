// // controllers/documentController.js
// import fs from "fs";
// import path from "path";
// import axios from "axios";
// import FormData from "form-data";



// const PYTHON_COMPARE_URL =
//   process.env.PYTHON_COMPARE_URL || "http://127.0.0.1:8000/compare";

// // export const analyzeDocument = async (req, res, next) => {
// //   try {
// //     if (!req.file) {
// //       return res.status(400).json({ message: "No file uploaded" });
// //     }

// //     const pdfPath = req.file.path;

// //     // Prepare FormData to send to Python service
// //     const formData = new FormData();
// //     formData.append("file", fs.createReadStream(pdfPath), {
// //       filename: path.basename(pdfPath),
// //       contentType: "application/pdf",
// //     });

// //     const pythonResponse = await axios.post(PYTHON_SERVICE_URL, formData, {
// //       headers: {
// //         ...formData.getHeaders(),
// //       },
// //       timeout: 60000,
// //     });

// //     // const data = pythonResponse.data;

// //     // // Python returns annotatedImagePath (relative). We'll turn it into a URL.
// //     // let annotatedImageUrl = null;
// //     // if (data.annotatedImagePath) {
// //     //   // Option 1: serve image from Node (copy file to Node uploads) – more complex
// //     //   // Option 2: directly serve from Python (if Python exposes static)
// //     //   // For now, let's assume Node will expose the same /uploads directory.
// //     //   const fileName = path.basename(data.annotatedImagePath);
// //     //   annotatedImageUrl = `${req.protocol}://${req.get("host")}/uploads/${fileName}`;
// //     // }

// //     // return res.json({
// //     //   score: data.score ?? 0.5,
// //     //   isTampered: data.isTampered ?? false,
// //     //   potentialAreas: data.potentialAreas ?? [],
// //     //   explanation:
// //     //     data.explanation ||
// //     //     "The document was analyzed by the PDF microservice.",
// //     //   annotatedImageUrl,
// //     // });
// //     const data = pythonResponse.data;

// // const annotatedImageUrl = data.annotatedImageUrl || null;

// // return res.json({
// //   score: data.score ?? 0.5,
// //   isTampered: data.isTampered ?? false,
// //   potentialAreas: data.potentialAreas ?? [],
// //   explanation:
// //     data.explanation || "The document was analyzed by the PDF microservice.",
// //   annotatedImageUrl, // 👈 just forward the URL from Python
// // });

// //   } catch (err) {
// //     console.error("Error calling Python service:", err.message);
// //     if (err.response?.data) {
// //       console.error("Python error response:", err.response.data);
// //     }
// //     return res
// //       .status(500)
// //       .json({ message: "Failed to analyze document via microservice" });
// //   }
// // };


// export const compareDocuments = async (req, res) => {
//   try {
//     const files = req.files || {};
//     const goldFile = files.gold?.[0];
//     const tamperedFile = files.tampered?.[0];

//     if (!goldFile || !tamperedFile) {
//       return res
//         .status(400)
//         .json({ message: "Both gold and tampered PDF files are required." });
//     }

//     const formData = new FormData();
//     // names must match FastAPI params: gold_file, test_file
//     formData.append("gold_file", fs.createReadStream(goldFile.path), {
//       filename: path.basename(goldFile.originalname),
//       contentType: "application/pdf",
//     });
//     formData.append("test_file", fs.createReadStream(tamperedFile.path), {
//       filename: path.basename(tamperedFile.originalname),
//       contentType: "application/pdf",
//     });

//     const pythonRes = await axios.post(PYTHON_COMPARE_URL, formData, {
//       headers: {
//         ...formData.getHeaders(),
//       },
//       timeout: 10 * 60 * 1000, // 10 min for heavy pipeline
//     });

//     const { status, summary } = pythonRes.data;

//     if (status !== "success") {
//       return res.status(500).json({ message: "Python service error" });
//     }

//     // Convert scores to 0–1 for UI score bar if you like
//     const mechAuth = summary.mechanical_authenticity ?? null;
//     const semAuth = summary.semantic_authenticity ?? null;
//     const combinedScore =
//       mechAuth != null && semAuth != null
//         ? (mechAuth + semAuth) / 2 / 100
//         : mechAuth != null
//         ? mechAuth / 100
//         : semAuth != null
//         ? semAuth / 100
//         : 0.5;

//     return res.json({
//       score: combinedScore, // 0–1
//       mechanicalAuth: mechAuth,
//       semanticAuth: semAuth,
//       classification: summary.mechanical_classification,
//       semanticRisk: summary.semantic_risk,
//       potentialAreas: summary.potential_areas || [],
//       explanation: summary.explanation,
//       metadataSummary: summary.metadata_summary,
//       highlightedPdfUrl: summary.highlightedPdfUrl,
//     });
//   } catch (err) {
//     console.error("Error calling Python /compare:", err.message);
//     if (err.response?.data) {
//       console.error("Python error:", err.response.data);
//     }
//     return res
//       .status(500)
//       .json({ message: "Failed to compare documents", error: err.message });
//   }
// };



// controllers/documentController.js
import fs from "fs";
import path from "path";
import axios from "axios";
import FormData from "form-data";

const PYTHON_SINGLE_URL = "http://127.0.0.1:8000/analyze";

export const analyzeDocument = async (req, res) => {
  try {
    const file = req.file;

    if (!file) {
      return res
        .status(400)
        .json({ message: "Please upload a PDF file for analysis." });
    }

    const formData = new FormData();
    // Name must match FastAPI param: pdf_file
    formData.append("pdf_file", fs.createReadStream(file.path), {
      filename: path.basename(file.originalname),
      contentType: "application/pdf",
    });

    const pythonRes = await axios.post(PYTHON_SINGLE_URL, formData, {
      headers: {
        ...formData.getHeaders(),
      },
      timeout: 2 * 60 * 1000,
    });

    // FastAPI already returns exactly the UI-friendly shape:
    // { score, isTampered, potentialAreas, explanation, metadataSummary, annotatedImageUrl }
    const data = pythonRes.data;
    return res.json(data);
  } catch (err) {
    console.error("Error calling Python /analyze:", err.message);
    if (err.response?.data) {
      console.error("Python error:", err.response.data);
    }
    return res
      .status(500)
      .json({ message: "Failed to analyze document", error: err.message });
  }
};


const PYTHON_COMPARE_URL = "http://127.0.0.1:8000/compare";

export const compareDocuments = async (req, res) => {
  try {
    const files = req.files || {};
    const goldFile = files.gold?.[0];
    const tamperedFile = files.tampered?.[0];

    if (!goldFile || !tamperedFile) {
      return res
        .status(400)
        .json({ message: "Both gold and tampered PDF files are required." });
    }

    const formData = new FormData();
    formData.append("gold_file", fs.createReadStream(goldFile.path), {
      filename: path.basename(goldFile.originalname),
      contentType: "application/pdf",
    });
    formData.append("test_file", fs.createReadStream(tamperedFile.path), {
      filename: path.basename(tamperedFile.originalname),
      contentType: "application/pdf",
    });

    const pythonRes = await axios.post(PYTHON_COMPARE_URL, formData, {
      headers: {
        ...formData.getHeaders(),
      },
      timeout: 10 * 60 * 1000,
    });

    const { status, summary } = pythonRes.data;

    if (status !== "success") {
      return res.status(500).json({ message: "Python service error" });
    }

    // const mechAuth = summary.mechanical_authenticity ?? null;
    // const semAuth = summary.semantic_authenticity ?? null;
    // const combinedScore =
    //   mechAuth != null && semAuth != null
    //     ? (mechAuth + semAuth) / 2 / 100
    //     : mechAuth != null
    //     ? mechAuth / 100
    //     : semAuth != null
    //     ? semAuth / 100
    //     : 0.5;

    // return res.json({
    //   score: combinedScore,
    //   mechanicalAuth: mechAuth,
    //   semanticAuth: semAuth,
    //   classification: summary.mechanical_classification,
    //   semanticRisk: summary.semantic_risk,
    //   potentialAreas: summary.potential_areas || [],
    //   explanation: summary.explanation,
    //   metadataSummary: summary.metadata_summary,
    //   highlightedPdfUrl: summary.highlightedPdfUrl,
    // });
    const mechAuth = summary.mechanical_authenticity ?? null;
const semAuth = summary.semantic_authenticity ?? null;

// 0–1 combined score
const combinedScore =
  mechAuth != null && semAuth != null
    ? (mechAuth + semAuth) / 2 / 100
    : mechAuth != null
    ? mechAuth / 100
    : semAuth != null
    ? semAuth / 100
    : 0.5;

// --- Normalize classification to "Tampered" / "Not Tampered" ---
const mechClassRaw = (summary.mechanical_classification || "")
  .toString()
  .toLowerCase();

// let classification;

// // If score is high AND mechanical label looks clean → Not Tampered
// if (
//   combinedScore >= 0.85 &&
//   ["clean", "not_tampered", "genuine", "no_tampering_detected"].includes(
//     mechClassRaw
//   )
// ) {
//   classification = "Not Tampered";
// } else {
//   // Otherwise treat as Tampered
//   classification = "Tampered";
// }

const explicitTamperedLabels = [
      "tampered",
      "tampered_high",
      "forgery",
      "high_risk_tampered",
    ];

    // --- Final classification: Tampered / Not Tampered ---
    let classification;
    if (explicitTamperedLabels.includes(mechClassRaw)) {
      // Python explicitly called it tampered
      classification = "Tampered";
    } else if (combinedScore < 0.75) {
      // Score too low => treat as tampered
      classification = "Tampered";
    } else {
      classification = "Not Tampered";
    }

// --- Derive semantic risk if UNKNOWN or missing ---
let semanticRisk = summary.semantic_risk;
if (!semanticRisk || semanticRisk === "UNKNOWN") {
  if (combinedScore >= 0.85) semanticRisk = "LOW";
  else if (combinedScore >= 0.6) semanticRisk = "MEDIUM";
  else semanticRisk = "HIGH";
}

return res.json({
  score: combinedScore,
  mechanicalAuth: mechAuth,
  semanticAuth: semAuth,
  classification, // "Tampered" | "Not Tampered"
  semanticRisk,
  potentialAreas: summary.potential_areas || [],
  explanation: summary.explanation,
  metadataSummary: summary.metadata_summary,
  highlightedPdfUrl: summary.highlightedPdfUrl,
});

  } catch (err) {
    console.error("Error calling Python /compare:", err.message);
    if (err.response?.data) {
      console.error("Python error:", err.response.data);
    }
    return res
      .status(500)
      .json({ message: "Failed to compare documents", error: err.message });
  }
};
