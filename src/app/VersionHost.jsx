import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { findVersion } from "./registry";
import PreviewFrame from "./PreviewFrame";
import CodeView from "./CodeView";

const Icon = ({ d }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const SIZES = [
  { label: "Mobile (375px)", width: 375, icon: <Icon d="M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2" /> },
  { label: "Tablet (768px)", width: 768, icon: <Icon d="M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2" /> },
  { label: "Desktop (full width)", width: null, icon: <Icon d="M3 5h18v11H3zM8 20h8M12 16v4" /> },
];
const MIN_WIDTH = 320;

export default function VersionHost() {
  const { qid, vid } = useParams();
  const version = findVersion(qid, vid);
  const [mode, setMode] = useState("preview");
  const [width, setWidth] = useState(null); // null = full width
  const [dragging, setDragging] = useState(false);
  const [darkPreview, setDarkPreview] = useState(false);
  const stageRef = useRef(null);
  const frameRef = useRef(null);
  const cardRef = useRef(null);

  // Opening a question or switching version lands you on the preview.
  const path = version?.path;
  useEffect(() => {
    if (!path) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    cardRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [path]);

  if (!version) return <p className="muted">Version not found. If you just created it, it will appear in a moment.</p>;


  // Drag the handle on the right edge to resize, like Tailwind's previews.
  const startDrag = (e) => {
    e.preventDefault();
    const startX = e.clientX;
    const startW = frameRef.current.offsetWidth;
    const maxW = stageRef.current.offsetWidth;
    setDragging(true);
    const move = (ev) => {
      const w = Math.min(maxW, Math.max(MIN_WIDTH, startW + ev.clientX - startX));
      setWidth(w >= maxW ? null : Math.round(w));
    };
    const up = () => {
      setDragging(false);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return (
    <div className={`preview-card ${mode === "preview" ? "fill" : ""}`} ref={cardRef}>
      <div className="preview-toolbar">
        <div className="seg" role="tablist" aria-label="View">
          <button role="tab" aria-selected={mode === "preview"} className={mode === "preview" ? "on" : ""} onClick={() => setMode("preview")}>
            Preview
          </button>
          <button role="tab" aria-selected={mode === "code"} className={mode === "code" ? "on" : ""} onClick={() => setMode("code")}>
            Code
          </button>
        </div>

        {mode === "preview" && (
          <div className="sizes">
            <span className="muted small width-readout">{width ? `${width}px` : "Full width"}</span>
            <div className="seg icons" aria-label="Preview background">
              <button
                title="Light preview"
                aria-label="Light preview"
                className={!darkPreview ? "on" : ""}
                onClick={() => setDarkPreview(false)}
              >
                <Icon d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2" />
              </button>
              <button
                title="Dark preview"
                aria-label="Dark preview"
                className={darkPreview ? "on" : ""}
                onClick={() => setDarkPreview(true)}
              >
                <Icon d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
              </button>
            </div>
            <div className="seg icons" aria-label="Preview width">
              {SIZES.map((s) => (
                <button
                  key={s.label}
                  title={s.label}
                  aria-label={s.label}
                  className={width === s.width ? "on" : ""}
                  onClick={() => setWidth(s.width)}
                >
                  {s.icon}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {mode === "preview" ? (
        <div className={`preview-stage ${dragging ? "dragging" : ""}`} ref={stageRef}>
          <div className="preview-frame-wrap" ref={frameRef} style={{ width: width ?? "100%" }}>
            {/* key = a brand-new page (fresh state, fresh CSS) per version */}
            <PreviewFrame
              key={version.path}
              src={`/preview.html?q=${encodeURIComponent(qid)}&v=${encodeURIComponent(vid)}`}
              title={`${qid} ${vid} preview`}
              dark={darkPreview}
            />
            <div
              className="resize-handle"
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize preview"
              onPointerDown={startDrag}
              onDoubleClick={() => setWidth(null)}
              title="Drag to resize, double-click for full width"
            />
          </div>
        </div>
      ) : (
        <CodeView key={version.path} version={version} />
      )}
    </div>
  );
}
