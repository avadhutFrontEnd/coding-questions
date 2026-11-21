// Entry point of preview.html: renders ONE version, in its own document.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./preview.css"; // imported first, so your version's CSS (loaded later) wins
import { findVersion } from "../app/registry";
import Preview from "./Preview";

const params = new URLSearchParams(window.location.search);
const version = findVersion(params.get("q"), params.get("v"));
if (version) document.title = `${version.qid} / ${version.id}`;

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Preview version={version} />
  </StrictMode>
);
