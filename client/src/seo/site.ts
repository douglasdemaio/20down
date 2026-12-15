export const SITE_URL = "https://20-down.com";
export const SITE_NAME = "20 Down";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og/20-down-table.png`;
export const DEFAULT_OG_IMAGE_ALT =
  "A 20 Down card table showing a trick in progress with hearts as trump.";
export const LOCALE_EN = "en";
export const LOCALE_DE = "de";

export interface PageMeta {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  locale?: string;
  type?: "website" | "article";
  noindex?: boolean;
}

export function absoluteUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}
