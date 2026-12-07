import "./polyfills";
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App";
import { GameSocketProvider } from "@/components/game-socket-provider";
import { TipJarProvider } from "@/components/tip-jar";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <GameSocketProvider>
        <TipJarProvider>
          <App />
        </TipJarProvider>
      </GameSocketProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
