// src/pages/ModeSelection.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const ModeSelection = () => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      setUser(JSON.parse(stored));
    }
  }, []);

  return (
    <div className="dashboard">
      <section className="dashboard-header">
        <div>
          <h1>Intelligent Document Screening</h1>
          <p>
            {user
              ? `Hi ${user.name}, choose how you want to analyze documents.`
              : "Choose how you want to analyze documents."}
          </p>
        </div>
      </section>

      <section className="dashboard-grid single-column">
        <div className="dashboard-card">
          <h3>Single Document Screening</h3>
          <p className="upload-subtitle">
            Upload a single filled document (e.g., form or certificate) to
            detect tampering using OCR, metadata, and semantic checks.
          </p>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => navigate("/dashboard/single")}
          >
            Go to Single Document Analysis
          </button>
        </div>

        <div className="dashboard-card">
          <h3>Gold vs Tampered Analysis</h3>
          <p className="upload-subtitle">
            Upload a trusted GOLD (original) document and a suspected TAMPERED
            version. The system will compare them and highlight differences.
          </p>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => navigate("/dashboard/compare")}
          >
            Go to Gold vs Tampered Comparison
          </button>
        </div>
      </section>
    </div>
  );
};

export default ModeSelection;
