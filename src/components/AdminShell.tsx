"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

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

export function AdminShell({ children }: { children: ReactNode }) {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const detectedStandalone = useSyncExternalStore(
    subscribeNoop,
    getStandaloneSnapshot,
    () => false
  );
  const [installedOverride, setInstalledOverride] = useState(false);
  const isInstalled = detectedStandalone || installedOverride;

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/admin-sw.js", { scope: "/admin" })
        .catch(() => {
          // Ignore registration issues in unsupported or insecure local contexts.
        });
    }

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };

    const onInstalled = () => {
      setInstalledOverride(true);
      setInstallPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setInstallPrompt(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#010200] text-[#f8f2f2]">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#010200]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
          <div className="flex items-center gap-3.5">
            <span className="inline-flex items-center justify-center rounded-sm bg-white p-1">
              <Image
                src="/assets/timeless-restaurant-logo.webp"
                alt="TIMELESS RESTAURANT"
                width={1024}
                height={869}
                unoptimized
                className="h-9 w-auto block object-contain"
              />
            </span>
            <div>
              <p className="font-display text-sm font-bold tracking-[0.06em] text-white sm:text-base">
                TIMELESS ADMIN
              </p>
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#fdd835]">
                Standalone Operations Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {installPrompt && !isInstalled && (
              <button
                type="button"
                onClick={handleInstallClick}
                className="border border-[#f4161c] bg-[#a40b07] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#f4161c]"
              >
                Install Admin App
              </button>
            )}
            {isInstalled && (
              <span className="border border-emerald-500/40 bg-emerald-950/30 px-3 py-1.5 text-[11px] uppercase tracking-[0.12em] text-emerald-300">
                App Installed
              </span>
            )}
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="border border-white/20 px-3.5 py-2 text-xs uppercase tracking-[0.12em] text-[#c7c7c7] transition-colors hover:border-white hover:text-white"
            >
              Website ↗
            </a>
          </div>
        </div>
      </header>

      {children}
    </div>
  );
}
