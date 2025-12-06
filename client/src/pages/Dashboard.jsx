// src/pages/Dashboard.jsx
import React, { useEffect, useState } from "react";

const API_BASE_URL = "http://localhost:5000";

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [goldFile, setGoldFile] = useState(null);
  const [tamperedFile, setTamperedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      setUser(JSON.parse(stored));
    }
  }, []);

  const handleGoldChange = (e) => {
    setGoldFile(e.target.files[0] || null);
    setResult(null);
    setError("");
  };

  const handleTamperedChange = (e) => {
    setTamperedFile(e.target.files[0] || null);
    setResult(null);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!goldFile || !tamperedFile) {
      setError("Please upload both the gold (original) and tampered PDFs.");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("gold", goldFile);
      formData.append("tampered", tamperedFile);

      const token = localStorage.getItem("token");

      const res = await fetch(`${API_BASE_URL}/api/documents/compare`, {
        method: "POST",
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to compare documents");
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
          <h1>Gold vs Tampered Document Comparison</h1>
          <p>
            {user
              ? `Hi ${user.name}, upload the trusted gold document and a suspected tampered copy to compare them.`
              : "Upload a trusted gold document and a suspected tampered copy to compare them."}
          </p>
        </div>
      </section>

      <section className="dashboard-grid single-column">
        {/* Upload card */}
        <div className="dashboard-card upload-card">
          <h3>Upload Documents</h3>
          <p className="upload-subtitle">
            Select the original (gold) PDF and the suspected tampered PDF. The
            system will compare them using metadata, OCR, image diff, and
            semantic checks.
          </p>

          {error && <div className="auth-error">{error}</div>}

          <form className="upload-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Gold (Original) PDF</label>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleGoldChange}
              />
              {goldFile && (
                <div className="file-chip">
                  <span>{goldFile.name}</span>
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Tampered / Test PDF</label>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleTamperedChange}
              />
              {tamperedFile && (
                <div className="file-chip">
                  <span>{tamperedFile.name}</span>
                </div>
              )}
            </div>

            <button
              className="btn btn-primary"
              type="submit"
              disabled={loading}
            >
              {loading ? "Comparing..." : "Compare Documents"}
            </button>
          </form>
        </div>

        {/* Results */}
        {result && (
          <div className="dashboard-card results-card">
            <h3>Comparison Result</h3>

            <div className="results-grid">
              {/* Score & classification */}
              <div className="result-block">
                <h4>Overall Score</h4>
                <p className="score-value">
                  {formatScorePercent(result.score)}
                </p>
                <p className="score-caption">
                  Combined mechanical + semantic assessment.
                </p>
                <p className="score-caption">
                  Mechanical:{" "}
                  {result.mechanicalAuth != null
                    ? `${result.mechanicalAuth}/100`
                    : "N/A"}
                  {" • "}
                  Semantic:{" "}
                  {result.semanticAuth != null
                    ? `${result.semanticAuth}/100`
                    : "N/A"}
                </p>
              </div>

              {/* <div className="result-block">
                <h4>Classification</h4>
                <div
                  className={
                    result.classification === "CLEAN" ||
                    result.classification === "clean"
                      ? "status-pill status-ok"
                      : "status-pill status-bad"
                  }
                >
                  {result.classification || "UNKNOWN"}
                </div>
                <p className="score-caption">
                  Semantic risk:{" "}
                  <strong>{result.semanticRisk || "UNKNOWN"}</strong>
                </p>
              </div> */}

              <div className="result-block">
  <h4>Classification</h4>
  <div
    className={
      result.classification === "Tampered"
        ? "status-pill status-bad"
        : "status-pill status-ok"
    }
  >
    {result.classification || "Unknown"}
  </div>
  <p className="score-caption">
    Semantic risk: <strong>{result.semanticRisk || "UNKNOWN"}</strong>
  </p>
</div>


              {/* Potential areas */}
              <div className="result-block full-width">
                <h4>Potential areas of tampering</h4>
                {result.potentialAreas && result.potentialAreas.length > 0 ? (
                  <ul className="tamper-list">
                    {result.potentialAreas.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted">
                    No specific high-confidence tampering areas identified.
                  </p>
                )}
              </div>

              {/* Explanation */}
              <div className="result-block full-width">
                <h4>Explanation / Rationale</h4>
                <p className="explanation-text">{result.explanation}</p>
              </div>

              {/* Metadata summary – only key bits */}
              {result.metadataSummary && (
                <div className="result-block full-width">
                  <h4>Key metadata differences</h4>
                  <p className="muted">
                    We only show the most relevant metadata fields.
                  </p>
                  <ul className="tamper-list">
                    <li>
                      Gold PDF version:{" "}
                      {result.metadataSummary.gold_pdf_version || "N/A"}; Test
                      PDF version:{" "}
                      {result.metadataSummary.alt_pdf_version || "N/A"}
                      {result.metadataSummary.pdf_version_changed
                        ? " (version changed)"
                        : ""}
                    </li>
                    {result.metadataSummary.trailer_id_changed && (
                      <li>PDF trailer ID differs between gold and test.</li>
                    )}
                    {result.metadataSummary.changed_metadata_keys &&
                      result.metadataSummary.changed_metadata_keys.length >
                        0 && (
                        <li>
                          Changed metadata fields:{" "}
                          {result.metadataSummary.changed_metadata_keys.join(
                            ", "
                          )}
                        </li>
                      )}
                  </ul>
                </div>
              )}

              {/* Highlighted PDF */}
              {result.highlightedPdfUrl && (
                <div className="result-block full-width">
                  <h4>Visual Highlights</h4>
                  <p className="muted">
                    The highlighted PDF below shows regions where the tampered
                    document differs from the gold reference.
                  </p>
                  <div className="annotated-image-wrapper">
                    <iframe
                      title="Highlighted PDF"
                      src={result.highlightedPdfUrl}
                      style={{
                        width: "100%",
                        height: "480px",
                        border: "none",
                        borderRadius: "12px",
                      }}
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

export default Dashboard;
