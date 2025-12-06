// src/pages/SingleDocDashboard.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE_URL = "http://localhost:5000";

const SingleDocDashboard = () => {
  const [user, setUser] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      setUser(JSON.parse(stored));
    }
  }, []);

  const handleFileChange = (e) => {
    setFile(e.target.files[0] || null);
    setResult(null);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!file) {
      setError("Please select a PDF file to analyze.");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("file", file);

      const token = localStorage.getItem("token");

      const res = await fetch(`${API_BASE_URL}/api/documents/analyze`, {
        method: "POST",
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to analyze document");
      }

      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatScorePercent = (score) => {
    if (score == null) return "-";
    return `${Math.round(score * 100)}%`;
  };

  return (
    <div className="dashboard">
      <section className="dashboard-header">
        <div>
          <h1>Single Document Screening</h1>
          <p>
            {user
              ? `Hi ${user.name}, upload a single document to check for tampering.`
              : "Upload a single document to check for tampering."}
          </p>
        </div>
        <button
          className="btn btn-outline"
          type="button"
          onClick={() => navigate("/dashboard")}
        >
          ← Back to Mode Selection
        </button>
      </section>

      <section className="dashboard-grid single-column">
        <div className="dashboard-card upload-card">
          <h3>Upload Document</h3>
          <p className="upload-subtitle">
            Supported: PDF. The system will compute an authenticity score,
            classify the document, and highlight suspicious regions.
          </p>

          {error && <div className="auth-error">{error}</div>}

          <form className="upload-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Select PDF</label>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
              />
              {file && (
                <div className="file-chip">
                  <span>{file.name}</span>
                </div>
              )}
            </div>

            <button
              className="btn btn-primary"
              type="submit"
              disabled={loading}
            >
              {loading ? "Analyzing..." : "Analyze Document"}
            </button>
          </form>
        </div>

        {result && (
          <div className="dashboard-card results-card">
            <h3>Analysis Result</h3>

            <div className="results-grid">
              {/* Score & classification */}
              <div className="result-block">
                <h4>Score</h4>
                <p className="score-value">
                  {formatScorePercent(result.score)}
                </p>
                <p className="score-caption">
                  Higher score indicates higher confidence in authenticity.
                </p>
              </div>

              <div className="result-block">
                <h4>Classification</h4>
                <div
                  className={
                    result.isTampered
                      ? "status-pill status-bad"
                      : "status-pill status-ok"
                  }
                >
                  {result.isTampered ? "Tampered" : "Not Tampered"}
                </div>
                <p className="score-caption">
                  Based on metadata, visual, and semantic checks.
                </p>
              </div>

              {/* Potential areas */}
              <div className="result-block full-width">
                <h4>Potential areas of tamper</h4>
                {result.potentialAreas && result.potentialAreas.length > 0 ? (
                  <ul className="tamper-list">
                    {result.potentialAreas.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted">
                    No specific high-confidence tampered areas identified.
                  </p>
                )}
              </div>

              {/* Explanation */}
              <div className="result-block full-width">
                <h4>Explanation / Rationale</h4>
                <p className="explanation-text">
                  {result.explanation ||
                    "No detailed explanation was returned by the backend."}
                </p>
              </div>

              {/* Annotated image */}
              {result.annotatedImageUrl && (
                <div className="result-block full-width">
                  <h4>Visual Highlights</h4>
                  <p className="muted">
                    The image below shows suspected tampered regions.
                  </p>
                  <div className="annotated-image-wrapper">
                    <img
                      src={result.annotatedImageUrl}
                      alt="Annotated document"
                      className="annotated-image"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default SingleDocDashboard;
