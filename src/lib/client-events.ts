import { useSyncExternalStore } from "react";

function subscribeOnline(listener: () => void) {
  window.addEventListener("online", listener);
  window.addEventListener("offline", listener);
  return () => {
    window.removeEventListener("online", listener);
    window.removeEventListener("offline", listener);
  };
}

export function useOnlineStatus() {
  return useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
}

// Let effect cleanup cancel pending work before starting a request, including
// the first mount during React Strict Mode's setup and cleanup cycle.
export function scheduleLoad(load: () => void) {
  let cancelled = false;
  queueMicrotask(() => {
    if (!cancelled) load();
  });
  return () => { cancelled = true; };
}
