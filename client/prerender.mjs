import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, "dist");
const template = await readFile(path.join(distDir, "index.html"), "utf8");

const vite = await createServer({
  root: __dirname,
  configFile: path.resolve(__dirname, "vite.config.ts"),
  server: { middlewareMode: true },
  appType: "custom",
});

try {
  // Match production runtime config so prerendered markup hydrates cleanly.
  globalThis.__20DOWN_CONFIG__ = {
    apiBaseUrl: "https://20down-backend.douglasdemaio.workers.dev",
    wsUrl: "",
    mock: false,
  };
  const mod = await vite.ssrLoadModule("/src/prerender-entry.tsx");
  const { render, PRERENDER_PATHS, PAGE_META, absoluteUrl, SITE_NAME, DEFAULT_OG_IMAGE, DEFAULT_OG_IMAGE_ALT, jsonLdForPath } = mod;

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function headFor(route) {
    const meta = PAGE_META[route] ?? PAGE_META["/"];
    const url = absoluteUrl(meta.path);
    const image = meta.image ?? DEFAULT_OG_IMAGE;
    const imageAlt = meta.imageAlt ?? DEFAULT_OG_IMAGE_ALT;
    const locale = meta.locale === "de" ? "de_DE" : "en_US";
    const robots = meta.noindex ? "noindex,follow" : "index,follow,max-image-preview:large";
    const jsonLd = (jsonLdForPath(route) || []).map((obj) =>
      `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`
    );
    return [
      `<title>${escapeHtml(meta.title)}</title>`,
      `<meta name="description" content="${escapeHtml(meta.description)}" />`,
      `<meta name="robots" content="${robots}" />`,
      `<link rel="canonical" href="${escapeHtml(url)}" />`,
      `<meta property="og:type" content="${meta.type ?? "website"}" />`,
      `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
      `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
      `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
      `<meta property="og:url" content="${escapeHtml(url)}" />`,
      `<meta property="og:image" content="${escapeHtml(image)}" />`,
      `<meta property="og:image:alt" content="${escapeHtml(imageAlt)}" />`,
      `<meta property="og:locale" content="${locale}" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
      `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
      `<meta name="twitter:image" content="${escapeHtml(image)}" />`,
      ...jsonLd,
    ].join("\n    ");
  }

  for (const route of PRERENDER_PATHS) {
    const appHtml = render(route);
    let out = template;
    out = out.replace(/<title>[^<]*<\/title>/, "");
    out = out.replace(/<meta\s+name="description"[^>]*>\s*/i, "");
    out = out.replace("</head>", `    ${headFor(route)}\n  </head>`);
    out = out.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
    const meta = PAGE_META[route] ?? PAGE_META["/"];
    const lang = meta.locale === "de" ? "de" : "en";
    out = out.replace(/<html lang="[^"]*">/, `<html lang="${lang}">`);
    const filePath =
      route === "/"
        ? path.join(distDir, "index.html")
        : path.join(distDir, route.replace(/^\//, ""), "index.html");
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, out, "utf8");
    console.log(`prerendered ${route} -> ${path.relative(distDir, filePath)}`);
  }

  const notFound = template
    .replace(/<title>[^<]*<\/title>/, `<title>Page not found | 20 Down</title>`)
    .replace(/<meta\s+name="description"[^>]*>\s*/i, "")
    .replace(
      "</head>",
      `    <meta name="description" content="This page was not found on 20 Down." />\n    <meta name="robots" content="noindex,follow" />\n  </head>`,
    );
  await writeFile(path.join(distDir, "404.html"), notFound, "utf8");
  console.log("wrote 404.html (noindex SPA fallback)");
} finally {
  await vite.close();
}
