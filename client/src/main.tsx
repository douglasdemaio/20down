import "./polyfills";
import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App";
import { GameSocketProvider } from "@/components/game-socket-provider";
import { TipJarProvider } from "@/components/tip-jar";
import "./index.css";

const rootEl = document.getElementById("root") as HTMLElement;
const app = (
  <React.StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <GameSocketProvider>
        <TipJarProvider>
          <App />
        </TipJarProvider>
      </GameSocketProvider>
    </BrowserRouter>
  </React.StrictMode>
);

if (rootEl.hasChildNodes()) {
  hydrateRoot(rootEl, app);
} else {
  createRoot(rootEl).render(app);
}
