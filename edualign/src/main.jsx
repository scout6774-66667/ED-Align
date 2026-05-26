import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

// ── Environment validation ────────────────────────────────────────
// Warn in dev if critical env vars are missing or pointing at production
const apiUrl = import.meta.env.VITE_API_URL;
if (!apiUrl) {
  console.warn(
    "[EduAlign] VITE_API_URL is not set. Defaulting to http://localhost:8000.\n" +
    "Create a .env file with:\n  VITE_API_URL=http://localhost:8000"
  );
}
if (import.meta.env.DEV && apiUrl && apiUrl.includes("edualign.ai")) {
  console.warn("[EduAlign] VITE_API_URL points to production while running in dev mode. Intended?");
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App/>
  </StrictMode>
);
