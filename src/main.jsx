import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import "./styles/variables.css";
import "./styles/global.css";
import "./styles/animations.css";
import "./styles/components.css";
import "./styles/certifications.css";
import "./styles/about.css";
import "./styles/gallery.css";
import "./styles/flow.css";
import { startFlow } from "./lib/flow.js";

startFlow();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>,
);
