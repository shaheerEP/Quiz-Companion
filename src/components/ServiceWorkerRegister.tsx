"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { prepareFirstWorld } from "@/app/student/builder/worldStore";

export default function ServiceWorkerRegister() {
  const { user, offlineBuilderId, refreshAuth } = useAuth();
  const path = usePathname();
  const builder = user?.role === "student" && (user.student?.assignedGame === "builder" || path === "/student/builder");
  const preloadId = builder && path !== "/student/builder" ? user.id : undefined;
  const [assetsReady, setAssetsReady] = useState(false);
  const [worldReady, setWorldReady] = useState<string>();
  useEffect(() => {
    const ready = (event: Event) => setWorldReady((event as CustomEvent<string>).detail);
    window.addEventListener("builder-world-ready", ready);
    return () => window.removeEventListener("builder-world-ready", ready);
  }, []);
  useEffect(() => {
    if (!preloadId || process.env.NODE_ENV !== "production") return;
    let cancelled = false;
    void prepareFirstWorld(preloadId, () => cancelled).then(ready => {
      if (ready && !cancelled) setWorldReady(preloadId);
    }).catch(() => {
      // The editor will retry on first open if storage or network was unavailable.
    });
    return () => { cancelled = true; };
  }, [preloadId]);

  useEffect(() => {
    if (!offlineBuilderId) return;
    window.addEventListener("online", refreshAuth);
    return () => window.removeEventListener("online", refreshAuth);
  }, [offlineBuilderId, refreshAuth]);
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .catch((err) => {
          console.warn("[SW] Registration failed:", err);
        });
    }
  }, []);

  useEffect(() => {
    if (!builder || process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const prepare = () => navigator.serviceWorker.ready.then(reg => {
      reg.active?.postMessage({ type: "PREPARE_BUILDER", release: process.env.BUILDER_RELEASE });
    }).catch(() => {});
    const ready = (event: MessageEvent) => {
      if (event.data?.type === "BUILDER_ASSETS_READY") setAssetsReady(true);
    };
    void prepare();
    navigator.serviceWorker.addEventListener("message", ready);
    window.addEventListener("online", prepare);
    navigator.serviceWorker.addEventListener("controllerchange", prepare);
    return () => {
      navigator.serviceWorker.removeEventListener("controllerchange", prepare);
      navigator.serviceWorker.removeEventListener("message", ready);
      window.removeEventListener("online", prepare);
    };
  }, [builder]);

  const ready = builder && assetsReady && worldReady === user.id;
  if ((offlineBuilderId || ready) && path === "/revision") {
    return <a href="/student/builder" className="fixed bottom-4 left-4 z-50 rounded-2xl bg-sky-700 px-4 py-3 text-sm font-bold text-white shadow-lg">
      Open World Builder{ready && <span className="block text-xs text-sky-100">Offline ready ✓</span>}
    </a>;
  }
  if (ready && path === "/student/builder") {
    return <span className="fixed top-[4.35rem] left-3 md:left-6 z-20 text-[11px] rounded-full bg-emerald-950/80 px-2 py-1 font-bold text-white pointer-events-none">Offline ready ✓</span>;
  }
  return null;
}
