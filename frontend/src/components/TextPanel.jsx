import { useEffect, useMemo, useRef } from "react";

export default function TextPanel({ paragraphs, sentences, activeSentences }) {
  const refs = useRef({});

  const sentenceList = useMemo(() => {
    if (Array.isArray(sentences) && sentences.length > 0) {
      return sentences;
    }
    // Fallback: derive pseudo-sentences from paragraphs
    return (paragraphs || []).map((p) => ({
      id: p.id,
      text: p.text,
      startPosition: p.startPosition,
      endPosition: p.endPosition,
    }));
  }, [sentences, paragraphs]);

  useEffect(() => {
    const first = activeSentences?.[0];
    if (first && refs.current[first]) {
      refs.current[first].scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activeSentences]);

  return (
    <div className="text-panel">
      <div className="panel-title">Original Text</div>
      <div className="sentences">
        {sentenceList.map((s) => {
          const isActive = activeSentences?.includes(s.id);
          return (
            <div
              key={s.id}
              ref={(el) => {
                refs.current[s.id] = el;
              }}
              className={`sentence ${isActive ? "active" : ""}`}
            >
              <span className="sentence-text">{s.text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
