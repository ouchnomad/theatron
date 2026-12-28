import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { DockDemo } from "./Workspace";
import "./styles/alfa-ds.css";
import "./styles/global.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <DockDemo />
  </StrictMode>,
);