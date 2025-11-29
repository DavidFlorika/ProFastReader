import { useCallback, useState } from "react";

export default function InputPage({
  onSubmitUrl,
  onSubmitFile,
  onSubmitText,
  loading,
  error,
}) {
  const [url, setUrl] = useState("");
  const [pasted, setPasted] = useState("");
  const [dragging, setDragging] = useState(false);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file) onSubmitFile(file);
    },
    [onSubmitFile],
  );

  return (
    <div className="page input-page">
      <div className="input-card">
        <h1>Essay/Paper Reader</h1>
        <p className="muted">
          Summarize essays and papers with traceable links back to the original text.
        </p>

        <label className="field-label">URL Input</label>
        <div className="stack">
          <input
            className="text-input"
            type="url"
            placeholder="https://example.com/essay.pdf"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <button
            className="primary-btn"
            disabled={!url || loading}
            onClick={() => onSubmitUrl(url)}
          >
            {loading ? "Processing…" : "Process URL"}
          </button>
        </div>

        <label className="field-label">File Upload (PDF, DOCX, TXT — max 10MB)</label>
        <div
          className={`dropzone ${dragging ? "dragging" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <p>Drag & drop your file here, or</p>
          <input
            type="file"
            accept=".pdf,.doc,.docx,.txt"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onSubmitFile(file);
            }}
          />
        </div>

        <label className="field-label">Paste Text</label>
        <div className="stack">
          <textarea
            className="text-area"
            rows={6}
            placeholder="Paste essay or paper text here…"
            value={pasted}
            onChange={(e) => setPasted(e.target.value)}
          />
          <button
            className="primary-btn"
            disabled={!pasted.trim() || loading}
            onClick={() => onSubmitText(pasted)}
          >
            {loading ? "Processing…" : "Process Text"}
          </button>
        </div>

        {loading && <div className="loading-bar" aria-label="Loading" />}
        {error && <div className="error-banner">{error}</div>}

        <div className="spec-notes">
          <div>
            <span className="bullet">•</span> Validates URL accessibility before processing.
          </div>
          <div>
            <span className="bullet">•</span> Maintains multi-level summaries with source links.
          </div>
          <div>
            <span className="bullet">•</span> Privacy-first: content held in-session only.
          </div>
        </div>
      </div>
    </div>
  );
}
