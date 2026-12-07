import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Copy, Heart, X } from "lucide-react";
import QRCode from "react-qr-code";
import {
  ALREADY_TIPPED_LABEL,
  COPIED_LABEL,
  COPY_ADDRESS_LABEL,
  EURC_SECTION_TITLE,
  EURC_SOLANA_ADDRESS,
  PAYPAL_BUTTON_LABEL,
  PAYPAL_SECTION_TITLE,
  PAYPAL_URL,
  TIP_JAR_BODY,
  TIP_JAR_FOOTER,
  TIP_JAR_NOTE,
  TIP_JAR_TITLE,
  TIP_REMINDER_EVERY_N_HANDS,
  TIPS_DISMISSED_KEY,
  TIPS_HANDS_KEY,
  TIPS_LAST_PROMPT_HAND_KEY,
} from "@/lib/tips";

interface TipJarContextValue {
  openTipJar: () => void;
  closeTipJar: () => void;
  recordCompletedHand: () => void;
}

const TipJarContext = createContext<TipJarContextValue | null>(null);

function readStorageNumber(key: string): number {
  try {
    const raw = localStorage.getItem(key);
    const value = raw ? Number(raw) : 0;
    return Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
  } catch {
    return 0;
  }
}

function readStorageFlag(key: string): boolean {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function writeStorage(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function TipJarProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [storageOk, setStorageOk] = useState(true);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  const refreshStorageOk = useCallback(() => {
    try {
      const k = "__20down_tip_test__";
      localStorage.setItem(k, "1");
      localStorage.removeItem(k);
      setStorageOk(true);
      return true;
    } catch {
      setStorageOk(false);
      return false;
    }
  }, []);

  useEffect(() => {
    refreshStorageOk();
  }, [refreshStorageOk]);

  const closeTipJar = useCallback(() => {
    setOpen(false);
    setCopied(false);
    const el = lastFocusRef.current;
    if (el && typeof el.focus === "function") {
      setTimeout(() => el.focus(), 0);
    }
  }, []);

  const openTipJar = useCallback(() => {
    lastFocusRef.current = (document.activeElement as HTMLElement) ?? null;
    setCopied(false);
    setOpen(true);
  }, []);

  const maybePromptAfterHand = useCallback(() => {
    if (!refreshStorageOk()) return;
    if (readStorageFlag(TIPS_DISMISSED_KEY)) return;
    const hands = readStorageNumber(TIPS_HANDS_KEY);
    if (hands <= 0 || hands % TIP_REMINDER_EVERY_N_HANDS !== 0) return;
    const lastPrompt = readStorageNumber(TIPS_LAST_PROMPT_HAND_KEY);
    if (lastPrompt === hands) return;
    if (!writeStorage(TIPS_LAST_PROMPT_HAND_KEY, String(hands))) return;
    lastFocusRef.current = (document.activeElement as HTMLElement) ?? null;
    setCopied(false);
    setOpen(true);
  }, [refreshStorageOk]);

  const recordCompletedHand = useCallback(() => {
    if (!refreshStorageOk()) return;
    if (readStorageFlag(TIPS_DISMISSED_KEY)) return;
    const next = readStorageNumber(TIPS_HANDS_KEY) + 1;
    if (!writeStorage(TIPS_HANDS_KEY, String(next))) {
      setStorageOk(false);
    }
  }, [refreshStorageOk]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => closeRef.current?.focus(), 0);
    return () => {
      document.body.style.overflow = previous;
      clearTimeout(t);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeTipJar();
        return;
      }
      if (event.key !== "Tab") return;
      const root = dialogRef.current;
      if (!root) return;
      const focusable = Array.from(
        root.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => !el.hasAttribute("disabled"));
      if (focusable.length === 0) return;
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      const active = document.activeElement as HTMLElement | null;
      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, closeTipJar]);

  const copyAddress = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(EURC_SOLANA_ADDRESS);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Fallback for older browsers / denied clipboard.
      const area = document.createElement("textarea");
      area.value = EURC_SOLANA_ADDRESS;
      area.setAttribute("readonly", "true");
      area.style.position = "absolute";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      } finally {
        document.body.removeChild(area);
      }
    }
  }, []);

  const markAlreadyTipped = useCallback(() => {
    writeStorage(TIPS_DISMISSED_KEY, "1");
    closeTipJar();
  }, [closeTipJar]);

  const value = useMemo(
    () => ({ openTipJar, closeTipJar, recordCompletedHand }),
    [openTipJar, closeTipJar, recordCompletedHand],
  );

  return (
    <TipJarContext.Provider value={value}>
      {children}
      {open ? (
        <div
          className="fixed inset-0 z-[100] overflow-y-auto bg-ink-950/80 p-4 backdrop-blur-sm"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeTipJar();
          }}
        >
          <div className="flex min-h-full items-center justify-center">
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="tip-jar-title"
              aria-describedby="tip-jar-body"
              className="panel my-4 w-full max-w-3xl overflow-hidden"
              onMouseDown={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-white/10 bg-gradient-to-r from-brass-500/15 via-transparent to-felt-500/15 px-5 py-5 sm:px-6">
                <div>
                  <p className="label flex items-center gap-2">
                    <Heart className="h-3.5 w-3.5" /> Optional support
                  </p>
                  <h2 id="tip-jar-title" className="mt-1 font-display text-3xl text-parchment-100">
                    {TIP_JAR_TITLE}
                  </h2>
                  <p id="tip-jar-body" className="mt-2 max-w-2xl text-sm leading-relaxed text-parchment-200/70">
                    {TIP_JAR_BODY}
                  </p>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  className="btn-quiet !px-2 !py-2"
                  aria-label="Close tip jar"
                  onClick={closeTipJar}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid gap-4 px-5 py-5 sm:px-6 md:grid-cols-2">
                <section className="rounded-2xl border border-white/10 bg-ink-950/35 p-4">
                  <p className="label">{PAYPAL_SECTION_TITLE}</p>
                  <div className="mt-3 flex justify-center rounded-xl border border-brass-400/20 bg-[#f2ead8] p-3">
                    <QRCode
                      value={PAYPAL_URL}
                      size={168}
                      bgColor="#f2ead8"
                      fgColor="#141820"
                      level="M"
                    />
                  </div>
                  <p className="mt-2 text-center font-mono text-[10px] uppercase tracking-wider text-parchment-200/35">
                    Scan to open PayPal
                  </p>
                  <a
                    href={PAYPAL_URL}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="btn-primary mt-4 w-full"
                  >
                    {PAYPAL_BUTTON_LABEL}
                  </a>
                </section>

                <section className="rounded-2xl border border-white/10 bg-ink-950/35 p-4">
                  <p className="label">{EURC_SECTION_TITLE}</p>
                  <div className="mt-3 flex justify-center rounded-xl border border-brass-400/20 bg-[#f2ead8] p-3">
                    <QRCode
                      value={EURC_SOLANA_ADDRESS}
                      size={168}
                      bgColor="#f2ead8"
                      fgColor="#141820"
                      level="M"
                    />
                  </div>
                  <p className="mt-2 text-center font-mono text-[10px] uppercase tracking-wider text-parchment-200/35">
                    Scan to copy/use address
                  </p>
                  <div className="mt-4 rounded-xl border border-white/10 bg-ink-950/60 px-3 py-2">
                    <p className="break-all font-mono text-[11px] leading-relaxed text-parchment-200/75">
                      {EURC_SOLANA_ADDRESS}
                    </p>
                  </div>
                  <button type="button" className="btn-ghost mt-3 w-full" onClick={copyAddress}>
                    <Copy className="h-4 w-4" /> {copied ? COPIED_LABEL : COPY_ADDRESS_LABEL}
                  </button>
                </section>
              </div>

              <div className="flex flex-col gap-3 border-t border-white/10 bg-ink-950/40 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div className="space-y-1">
                  <p className="text-xs text-parchment-200/55">{TIP_JAR_FOOTER}</p>
                  <p className="text-[11px] text-parchment-200/40">{TIP_JAR_NOTE}</p>
                  {!storageOk ? (
                    <p className="text-[11px] text-parchment-200/35">
                      Tip reminders are unavailable because browser storage is disabled.
                    </p>
                  ) : null}
                </div>
                <button type="button" className="btn-quiet justify-start px-0 text-xs sm:px-3" onClick={markAlreadyTipped}>
                  {ALREADY_TIPPED_LABEL}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
      {/* Expose prompt check through context consumer hook side effect via custom event hook pattern */}
      <TipPromptBridge onPrompt={maybePromptAfterHand} />
    </TipJarContext.Provider>
  );
}

function TipPromptBridge({ onPrompt }: { onPrompt: () => void }) {
  useEffect(() => {
    const handler = () => onPrompt();
    window.addEventListener("20down:hand-completed", handler);
    return () => window.removeEventListener("20down:hand-completed", handler);
  }, [onPrompt]);
  return null;
}

export function useTipJar(): TipJarContextValue {
  const context = useContext(TipJarContext);
  if (!context) throw new Error("useTipJar must be used inside TipJarProvider");
  return context;
}

export function notifyHandCompleted(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("20down:hand-completed"));
}
