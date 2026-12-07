const TURN_TIMEOUT_MS = 60_000;
import { isAllowedOrigin, isGeoBlocked, jsonResponse, requestCountry } from "./config.js";
import type { Env } from "./types.js";

export { LobbyDurableObject } from "./do/lobby.js";
export { TableDurableObject } from "./do/table.js";

const MAX_BODY_BYTES = 16 * 1024;

export default {
  async fetch(request: Request<unknown, IncomingRequestCfProperties>, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (isGeoBlocked(requestCountry(request), env)) {
      return jsonResponse({ error: "20 Down is not available in your region." }, request, env, 403);
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsPreflightHeaders(request, env) });
    }

    if ((url.pathname === "/ws" || url.pathname === "/ws/lobby") && isUpgrade(request)) {
      if (!isAllowedOrigin(request.headers.get("Origin"), env)) {
        return new Response("Forbidden origin", { status: 403 });
      }
      return env.LOBBY_DO.getByName("global").fetch(request);
    }

    const tableMatch = url.pathname.match(/^\/ws\/table\/([^/]+)$/);
    if (tableMatch && isUpgrade(request)) {
      if (!isAllowedOrigin(request.headers.get("Origin"), env)) {
        return new Response("Forbidden origin", { status: 403 });
      }
      const target = new URL(request.url);
      target.searchParams.set("tableId", decodeURIComponent(tableMatch[1] ?? ""));
      return env.TABLE_DO.getByName(decodeURIComponent(tableMatch[1] ?? "")).fetch(
        new Request(target, request),
      );
    }

    if (request.method === "GET" && url.pathname === "/health") {
      return jsonResponse(
        {
          ok: true,
          service: "20down-backend",
          now: Date.now(),
        },
        request,
        env,
      );
    }

    if (request.method === "GET" && url.pathname === "/api/config") {
      return jsonResponse(
        {
          turnTimeoutMs: TURN_TIMEOUT_MS,
          wsPath: "/ws",
        },
        request,
        env,
      );
    }

    if (request.method === "GET" && url.pathname === "/api/lobby") {
      const tables = await env.LOBBY_DO.getByName("global").listTables();
      return jsonResponse({ tables }, request, env);
    }

    if (request.method === "GET" && url.pathname === "/api/verify") {
      const roomId = (url.searchParams.get("room") ?? "").trim();
      if (!roomId) return jsonResponse({ error: "Room is required" }, request, env, 400);
      const all = await env.TABLE_DO.getByName(roomId).allRecords();
      if (!all) return jsonResponse({ error: "Room not found" }, request, env, 404);
      const requested = Number(url.searchParams.get("round") ?? all.round);
      const round = Number.isFinite(requested) ? requested : all.round;
      const record = all.records.find((entry) => entry.round === round);
      if (!record) {
        return jsonResponse({ error: "No published round with that number yet" }, request, env, 404);
      }
      return jsonResponse(
        {
          room: roomId,
          record,
        },
        request,
        env,
      );
    }

    if (request.method === "POST") {
      // No money/tx endpoints. Reject unexpected POST bodies safely.
      try {
        await readJson(request);
      } catch {
        // ignore body parse errors for unknown endpoints
      }
      return jsonResponse({ error: "Not found" }, request, env, 404);
    }

    return jsonResponse({ error: "Not found" }, request, env, 404);
  },
} satisfies ExportedHandler<Env>;

function corsPreflightHeaders(request: Request, env: Env): HeadersInit {
  const headers = new Headers({
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  });
  const origin = request.headers.get("Origin");
  if (origin && isAllowedOrigin(origin, env)) headers.set("Access-Control-Allow-Origin", origin);
  return headers;
}

function isUpgrade(request: Request): boolean {
  return request.headers.get("Upgrade")?.toLowerCase() === "websocket";
}

async function readJson(request: Request): Promise<Record<string, unknown>> {
  const declared = Number(request.headers.get("Content-Length") ?? "0");
  if (declared > MAX_BODY_BYTES) throw new Error("Request body is too large");
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) throw new Error("Request body is too large");
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("Malformed JSON body");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Expected a JSON object");
  }
  return parsed as Record<string, unknown>;
}
