import { Suspense } from "react";
import { getComponent } from "../app/registry";
import ErrorBoundary from "../app/ErrorBoundary";

export default function Preview({ version }) {
  if (!version) return <p>Version not found.</p>;
  const Comp = getComponent(version.path);
  return (
    <ErrorBoundary>
      <Suspense fallback={<p>Loading…</p>}>
        {/* getComponent caches lazy() per path, so this is a stable component */}
        {/* eslint-disable-next-line react-hooks/static-components */}
        <Comp />
      </Suspense>
    </ErrorBoundary>
  );
}
