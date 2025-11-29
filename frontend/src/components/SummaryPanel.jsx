import { useState } from "react";

function SummaryItem({ node, depth, path, onSelect, activeSentences, toggle }) {
  const key = `${path}-${node.level}-${node.content.slice(0, 12)}`;
  const isCollapsed = toggle.collapsed.has(key);
  const hasChildren = Array.isArray(node.children) && node.children.length > 0;
  const isActive = (node.linkedSentences || []).some((id) =>
    activeSentences.includes(id),
  );

  return (
    <div className="summary-item" style={{ marginLeft: depth * 12 }}>
      <div className={`summary-row ${isActive ? "active" : ""}`}>
        {hasChildren ? (
          <button
            className="icon-btn"
            onClick={() => toggle.onToggle(key)}
            aria-label={isCollapsed ? "Expand" : "Collapse"}
          >
            {isCollapsed ? "▶" : "▼"}
          </button>
        ) : (
          <span className="icon-btn placeholder">•</span>
        )}
        <div className="summary-content">
          <div className="summary-type">
            Level {node.level} · {node.type}
          </div>
          <div className="summary-text">{node.content}</div>
        </div>
        <button className="pill-btn" onClick={() => onSelect(node)}>
          → Go to original
        </button>
      </div>
      {hasChildren && !isCollapsed && (
        <div className="summary-children">
          {node.children.map((child, idx) => (
            <SummaryItem
              key={`${key}-child-${idx}`}
              node={child}
              depth={depth + 1}
              path={`${key}-${idx}`}
              onSelect={onSelect}
              activeSentences={activeSentences}
              toggle={toggle}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SummaryPanel({ nodes, onSelect, activeSentences }) {
  const [collapsed, setCollapsed] = useState(new Set());
  const toggle = {
    collapsed,
    onToggle: (key) => {
      const next = new Set(collapsed);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      setCollapsed(next);
    },
  };

  return (
    <div className="summary-panel">
      <div className="panel-title">Summary</div>
      <div className="summary-list">
        {nodes.map((node, idx) => (
          <SummaryItem
            key={`root-${idx}`}
            node={node}
            depth={0}
            path={`root-${idx}`}
            onSelect={onSelect}
            activeSentences={activeSentences}
            toggle={toggle}
          />
        ))}
      </div>
    </div>
  );
}
