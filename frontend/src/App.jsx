import { useMemo, useState } from "react";
import InputPage from "./components/InputPage.jsx";
import ReaderPage from "./components/ReaderPage.jsx";
import { sampleDocument } from "./sampleData.js";

export default function App() {
  const [view, setView] = useState("input");
  const [documentData, setDocumentData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const mock = useMemo(() => sampleDocument, []);

  async function processUrl(url) {
    setError("");
    setLoading(true);
    try {
      const resp = await fetch("/api/process-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      if (!resp.ok) throw new Error((await resp.json()).error || "Request failed");
      const payload = await resp.json();
      setDocumentData(payload);
      setView("reader");
    } catch (err) {
      setError(err.message || "Failed to process URL. Using mock content.");
      setDocumentData(mock);
      setView("reader");
    } finally {
      setLoading(false);
    }
  }

  async function processFile(file) {
    setError("");
    setLoading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const resp = await fetch("/api/process-file", {
        method: "POST",
        body: form,
      });
      if (!resp.ok) throw new Error((await resp.json()).error || "Request failed");
      const payload = await resp.json();
      setDocumentData(payload);
      setView("reader");
    } catch (err) {
      setError(err.message || "Failed to process file. Using mock content.");
      setDocumentData(mock);
      setView("reader");
    } finally {
      setLoading(false);
    }
  }

  async function processTextInput(text) {
    setError("");
    setLoading(true);
    try {
      const resp = await fetch("/api/process-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!resp.ok) throw new Error((await resp.json()).error || "Request failed");
      const payload = await resp.json();
      setDocumentData(payload);
      setView("reader");
    } catch (err) {
      setError(err.message || "Failed to process text. Using mock content.");
      setDocumentData(mock);
      setView("reader");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      {view === "input" && (
        <InputPage
          loading={loading}
          error={error}
          onSubmitUrl={processUrl}
          onSubmitText={processTextInput}
          onSubmitFile={processFile}
        />
      )}
      {view === "reader" && documentData && (
        <ReaderPage
          documentData={documentData}
          onBack={() => {
            setView("input");
            setError("");
          }}
        />
      )}
    </div>
  );
}
