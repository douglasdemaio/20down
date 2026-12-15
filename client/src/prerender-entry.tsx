import React from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { App } from "./App";
import { GameSocketProvider } from "@/components/game-socket-provider";
import { TipJarProvider } from "@/components/tip-jar";

export { PAGE_META, INDEXABLE_PATHS, PRERENDER_PATHS, jsonLdForPath } from "./seo/pages";
export { absoluteUrl, SITE_NAME, DEFAULT_OG_IMAGE, DEFAULT_OG_IMAGE_ALT } from "./seo/site";

export function render(url: string): string {
  return renderToString(
    <React.StrictMode>
      <StaticRouter location={url}>
        <GameSocketProvider>
          <TipJarProvider>
            <App />
          </TipJarProvider>
        </GameSocketProvider>
      </StaticRouter>
    </React.StrictMode>,
  );
}
