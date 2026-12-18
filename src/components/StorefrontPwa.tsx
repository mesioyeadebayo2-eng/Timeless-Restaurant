"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const subscribeNoop = () => () => {};

function getStandaloneSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

let deferredPromptCache: BeforeInstallPromptEvent | null = null;
const promptListeners = new Set<() => void>();

export function StorefrontPwa({
  mode = "register-only",
}: {
  mode?: "register-only" | "footer-button";
}) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(
    () => deferredPromptCache
  );
  const detectedStandalone = useSyncExternalStore(
    subscribeNoop,
    getStandaloneSnapshot,
    () => false
  );

  useEffect(() => {
    if (isAdmin) return;

    if (mode === "register-only" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    }

    const syncPrompt = () => setInstallPrompt(deferredPromptCache);
    promptListeners.add(syncPrompt);

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      deferredPromptCache = event as BeforeInstallPromptEvent;
      promptListeners.forEach((fn) => fn());
    };

    const onInstalled = () => {
      deferredPromptCache = null;
      promptListeners.forEach((fn) => fn());
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      promptListeners.delete(syncPrompt);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, [isAdmin, mode]);

  useEffect(() => {
    if (mode !== "register-only" || isAdmin || !pathname) return;
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventType: "page_view", path: pathname }),
      keepalive: true,
    }).catch(() => {});
  }, [mode, isAdmin, pathname]);

  if (mode !== "footer-button" || isAdmin || detectedStandalone || !installPrompt) {
    return null;
  }

  const handleInstall = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") {
      deferredPromptCache = null;
      promptListeners.forEach((fn) => fn());
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleInstall()}
      className="inline-flex items-center justify-center border border-[#fdd835]/50 bg-[#090808] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.1em] text-[#fdd835] transition-colors hover:border-[#fdd835] hover:bg-[#fdd835]/10"
    >
      Install App
    </button>
  );
}
