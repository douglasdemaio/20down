export interface RuntimeConfig {
  apiBaseUrl: string;
  wsUrl: string;
  mock: boolean;
}

declare global {
  interface Window {
    __20DOWN_CONFIG__?: Partial<RuntimeConfig>;
  }
}

const defaults: RuntimeConfig = {
  apiBaseUrl: "http://localhost:8787",
  wsUrl: "",
  mock: true,
};

const runtime =
  typeof window !== "undefined"
    ? (window.__20DOWN_CONFIG__ ?? {})
    : ((globalThis as unknown as { __20DOWN_CONFIG__?: Partial<RuntimeConfig> }).__20DOWN_CONFIG__ ?? {});

export const config: RuntimeConfig = {
  ...defaults,
  ...runtime,
  apiBaseUrl: (runtime.apiBaseUrl ?? defaults.apiBaseUrl).replace(/\/$/, ""),
};

export const API_BASE_URL = config.apiBaseUrl;

export const WS_URL = (() => {
  if (config.wsUrl) return config.wsUrl;
  const base = config.apiBaseUrl.replace(/^http/, "ws");
  return `${base}/ws`;
})();
