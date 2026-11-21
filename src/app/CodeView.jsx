import { useEffect, useState } from "react";
import { Highlight, themes } from "prism-react-renderer";
import { versionFiles } from "./registry";

const langOf = (name) => (name.endsWith(".css") ? "css" : name.endsWith(".ts") || name.endsWith(".tsx") ? "tsx" : "jsx");

function CodeBlock({ file }) {
  const [code, setCode] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let alive = true;
    file.load().then((src) => alive && setCode(src));
    return () => {
      alive = false;
    };
  }, [file]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked */
    }
  };

  if (code === null) return <div className="code-body muted pad">Loading…</div>;

  return (
    <div className="code-body">
      <button className="code-copy" onClick={copy}>
        {copied ? "Copied" : "Copy"}
      </button>
      <Highlight theme={themes.nightOwl} code={code.replace(/\n$/, "")} language={langOf(file.name)}>
        {({ className, style, tokens, getLineProps, getTokenProps }) => (
          <pre className={`code-pre ${className}`} style={{ ...style, background: "transparent" }}>
            {tokens.map((line, i) => (
              <div key={i} {...getLineProps({ line })}>
                <span className="ln">{i + 1}</span>
                {line.map((token, j) => (
                  <span key={j} {...getTokenProps({ token })} />
                ))}
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </div>
  );
}

export default function CodeView({ version }) {
  const files = versionFiles(version);
  const [active, setActive] = useState(0);
  const file = files[active] ?? files[0];

  if (!file) return <p className="muted pad">No source files found.</p>;

  return (
    <div className="code-view">
      {files.length > 1 && (
        <div className="code-files" role="tablist" aria-label="Files">
          {files.map((f, i) => (
            <button
              key={f.path}
              role="tab"
              aria-selected={f === file}
              className={f === file ? "active" : ""}
              onClick={() => setActive(i)}
            >
              {f.name}
            </button>
          ))}
        </div>
      )}
      <CodeBlock key={file.path} file={file} />
    </div>
  );
}
