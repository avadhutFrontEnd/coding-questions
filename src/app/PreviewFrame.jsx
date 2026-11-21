import { useCallback, useEffect, useRef } from "react";

// The preview is a separate page (preview.html) inside an iframe, like Tailwind's
// component previews. Your component and its CSS load ONLY inside that page, so:
// - body / html / * rules and 100vw / 100vh apply to the preview, never to the hub
// - each version gets a brand-new document, so another version's CSS can't linger
// - window / document inside your component are the preview's own
// Vite HMR runs inside the iframe too, so saving a file still updates instantly.
export default function PreviewFrame({ src, title, dark = false }) {
  const ref = useRef(null);

  // same-origin iframe: flip the preview canvas theme without reloading it
  const applyTheme = useCallback(() => {
    ref.current?.contentDocument?.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  }, [dark]);
  useEffect(applyTheme, [applyTheme]);

  return <iframe ref={ref} src={src} title={title} onLoad={applyTheme} className="preview-iframe" />;
}
