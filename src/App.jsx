import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout, { Home } from "./app/Layout";
import QuestionPage, { LatestRedirect } from "./app/QuestionPage";
import VersionHost from "./app/VersionHost";

// Router + layout only. The URL is the selection: /q/:qid/:vid
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="q/:qid" element={<QuestionPage />}>
            <Route index element={<LatestRedirect />} />
            <Route path=":vid" element={<VersionHost />} />
          </Route>
          <Route path="*" element={<p className="muted">Page not found.</p>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
