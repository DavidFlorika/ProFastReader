import { useEffect, useMemo, useState } from "react";
import SummaryPanel from "./SummaryPanel.jsx";
import TextPanel from "./TextPanel.jsx";

export default function ReaderPage({ documentData, onBack }) {
  const { title, paragraphs, summaries } = documentData;
  const rootNodes = useMemo(() => summaries?.hierarchical || [], [summaries]);
  const [activeSentences, setActiveSentences] = useState([]);

  const handleSelectSummary = (node) => {
    const links =
      Array.isArray(node.linkedSentences) && node.linkedSentences.length
        ? Array.from(new Set(node.linkedSentences))
        : [];
    setActiveSentences(links);
  };

  return (
    <div className="page reader-page">
      <div className="reader-header">
        <button className="ghost-btn" onClick={onBack}>
          ← Back
        </button>
        <div className="reader-title">{title || "Processed Document"}</div>
      </div>
      <div className="split-pane">
        <SummaryPanel
          nodes={rootNodes}
          onSelect={handleSelectSummary}
          activeSentences={activeSentences}
        />
        <TextPanel
          paragraphs={paragraphs}
          sentences={documentData.sentences}
          activeSentences={activeSentences}
        />
      </div>
    </div>
  );
}
