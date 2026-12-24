import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import Lightbox from "./components/Lightbox";
import { startParallax } from "./lib";
import CasePage from "./pages/CasePage";
import HomePage from "./pages/HomePage";
import PhotosPage from "./pages/PhotosPage";

function Site() {
  const { pathname, hash } = useLocation();
  const type = useNavigationType();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    else if (type !== "POP") window.scrollTo({ top: 0, behavior: "instant" });
    // only when the page changes: links inside a page scroll by themselves
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(startParallax, []);

  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/work/:id" element={<CasePage />} />
        <Route path="/project/:id" element={<CasePage />} />
        <Route path="/photo" element={<PhotosPage />} />
        <Route path="/creative" element={<Navigate to="/#logos" replace />} />
        {/* /links is the plain file public/links/index.html: a printed QR code points there */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Lightbox key={pathname} />
    </>
  );
}

export default function App() {
  return <BrowserRouter useTransitions={false}><Site /></BrowserRouter>;
}
