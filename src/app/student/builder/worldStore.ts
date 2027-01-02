import { blockId, diffWorld, identifyBlocks, type BuilderWorld } from "@/lib/builder-sync";
import type { ISettingsValue } from "@/models/Settings";

export type BuilderSettings = ISettingsValue & { version?: string };
export type SyncState = "loading" | "saving" | "saved" | "offline" | "queued" | "unavailable" | "conflict" | "signin" | "paused";
interface Batch {
  world: BuilderWorld;
  undos: string[];
  description: string;
}
interface Snapshot {
  base: BuilderWorld;
  settings: BuilderSettings;
  sending?: Batch;
  pending?: Batch;
}
interface Listeners {
  world: (world: BuilderWorld) => void;
  settings: (settings: BuilderSettings) => void;
  status: (status: SyncState) => void;
  live: (isClassTime: boolean, balance?: number) => void;
  storageError: () => void;
}

let database: Promise<IDBDatabase> | undefined;
function databaseConnection() {
  database ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("quiz-builder", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("worlds");
    request.onerror = () => {
      database = undefined;
      reject(request.error);
    };
    request.onsuccess = () => resolve(request.result);
  });
  return database;
}

async function storage(id: string, data?: Snapshot | null) {
  const db = await databaseConnection();
  return new Promise<Snapshot | undefined>((resolve, reject) => {
    const tx = db.transaction("worlds", data === undefined ? "readonly" : "readwrite");
    const store = tx.objectStore("worlds");
    const read = data === undefined ? store.get(id) : undefined;
    if (data === null) store.delete(id);
    else if (data) store.put(data, id);
    tx.oncomplete = () => resolve(read?.result);
    tx.onabort = () => reject(tx.error);
  });
}

const POLL_MS = 30_000;
const SETTINGS_MS = 10 * 60_000;

function builderRequest(id: string, path: string, body?: unknown) {
  return fetch(path, {
    method: body ? "PUT" : "GET",
    cache: "no-store",
    headers: { "X-Builder-Student": id, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15_000),
  });
}

function normalizeWorld(live: Partial<BuilderWorld> & Pick<BuilderWorld, "pointsBalance" | "builderVersion">): BuilderWorld {
  return {
    landSize: 50, activeAvatar: "boy", unlockedAvatars: ["boy"], customColors: [], customProducts: [],
    isClassTime: false, ...live,
    worldBlocks: identifyBlocks(live.worldBlocks || []),
  };
}

// The installed app normally launches at /revision. Download the first world
// once for assigned students even if they haven't entered the editor yet.
export async function prepareFirstWorld(id: string, cancelled: () => boolean) {
  const db = await databaseConnection();
  const exists = db.transaction("worlds").objectStore("worlds").count(id);
  const found = await new Promise<boolean>((resolve, reject) => {
    exists.onsuccess = () => resolve(exists.result > 0);
    exists.onerror = () => reject(exists.error);
  });
  if (cancelled()) return;
  if (!found) {
    const [response, config] = await Promise.all([
      builderRequest(id, "/api/builder"), builderRequest(id, "/api/settings?scope=builder"),
    ]);
    if (!response.ok || !config.ok || cancelled()) return;
    const snapshot = { base: normalizeWorld(await response.json()), settings: await config.json() };
    if (cancelled()) return;
    // add() cannot overwrite a draft created in another tab during the fetch.
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("worlds", "readwrite");
      tx.objectStore("worlds").add(snapshot, id);
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
    });
  }
  if (!cancelled()) {
    localStorage.setItem("builder:last", id);
    return true;
  }
}

// One writer per open editor. Keep the exact in-flight batch until acknowledged,
// even across reloads, while further edits accumulate in a separate batch.
export class WorldStore {
  private snapshot?: Snapshot;
  private busy = false;
  private stopped = false;
  private blocked = false;
  private timer?: ReturnType<typeof setTimeout>;
  private checkpoint?: ReturnType<typeof setTimeout>;
  private poll?: ReturnType<typeof setInterval>;
  private settingsChecked = 0;
  private classTime = false;
  private listeners: Listeners;
  private id: string;

  constructor(id: string, listeners: Listeners) {
    this.id = id;
    this.listeners = listeners;
  }

  private async persist() {
    clearTimeout(this.checkpoint);
    this.checkpoint = undefined;
    if (!this.snapshot) return;
    try {
      await storage(this.id, this.snapshot);
      return true;
    } catch {
      this.listeners.storageError();
    }
  }

  private request(path: string, body?: unknown) {
    return builderRequest(this.id, path, body);
  }

  private offline = () => {
    if (this.blocked || this.stopped) return;
    this.listeners.status(!this.snapshot ? "unavailable" :
      this.snapshot.pending || this.snapshot.sending ? "queued" : "offline");
  };

  private visibility = () => {
    if (document.hidden) {
      if (this.snapshot?.pending) void this.persist();
      void this.flush();
    } else {
      void this.refresh();
    }
  };

  async start() {
    let saved: Snapshot | undefined;
    try { saved = await storage(this.id); } catch { this.listeners.storageError(); }
    if (this.stopped) return;
    this.snapshot = saved;
    window.addEventListener("online", this.refresh);
    window.addEventListener("offline", this.offline);
    document.addEventListener("visibilitychange", this.visibility);
    this.poll = setInterval(() => {
      if (!document.hidden && navigator.onLine) void this.refresh();
    }, POLL_MS);
    await this.refresh(true);
  }

  private restore() {
    const data = this.snapshot;
    if (!data) return;
    const world = (data.pending || data.sending)?.world || data.base;
    this.classTime = !!data.base.isClassTime;
    this.listeners.settings(data.settings);
    this.listeners.world({ ...world, isClassTime: this.classTime });
  }

  private refresh = async (initial: boolean | Event = false) => {
    if (this.busy || this.stopped || this.blocked) return;
    if (!navigator.onLine) {
      if (initial === true) this.restore();
      this.offline();
      return;
    }
    this.busy = true;
    const saved = this.snapshot;
    const version = saved?.base.builderVersion;
    const checkConfig = !saved || Date.now() - this.settingsChecked >= SETTINGS_MS;
    const first = initial === true || !saved;
    try {
      const [response, config] = await Promise.all([
        this.request(first ? "/api/builder?version=" + (version || "") : "/api/builder?status=1"),
        checkConfig ? this.request("/api/settings?scope=builder&version=" + (saved?.settings.version || "")) : null,
      ]);
      if (this.stopped) return;
      if (response.status === 401 || response.status === 404) return this.block("signin");
      if (!response.ok || (config && !config.ok)) throw new Error("Sync failed");
      const live = await response.json();
      const settings = config && config.status !== 204 ? await config.json() : saved?.settings;
      if (this.stopped || !settings) return;
      if (config) this.settingsChecked = Date.now();
      const dirty = saved?.sending || saved?.pending;
      if (dirty && live.builderVersion !== version && live.builderVersion !== saved.sending?.world.builderVersion) {
        if (first) this.restore();
        return this.block("conflict");
      }
      if (!first && !dirty && live.builderVersion !== version) {
        // Don't switch the ground under a moving player or a block being edited.
        return this.block("conflict");
      }
      const liveChanged = this.classTime !== !!live.isClassTime || (!dirty && saved?.base.pointsBalance !== live.pointsBalance);
      this.classTime = !!live.isClassTime;
      if (!saved || (!dirty && live.builderVersion !== version)) {
        this.snapshot = { base: normalizeWorld(live), settings };
      } else {
        saved.settings = settings;
        saved.base.isClassTime = this.classTime;
        if (!dirty) saved.base.pointsBalance = live.pointsBalance;
      }
      if (first) {
        this.restore();
      } else {
        this.listeners.live(this.classTime, dirty ? undefined : live.pointsBalance);
        if (config?.status === 200) this.listeners.settings(settings);
      }
      if (first || config?.status === 200 || liveChanged) {
        void this.persist().then(success => {
          if (first && success && !this.stopped) {
            try {
              localStorage.setItem("builder:last", this.id);
              window.dispatchEvent(new CustomEvent("builder-world-ready", { detail: this.id }));
            } catch { this.listeners.storageError(); }
          }
        });
      }
      if (!dirty) this.listeners.status("saved");
      else if (this.classTime) this.listeners.status("paused");
    } catch {
      if (first) this.restore();
      this.offline();
      return;
    } finally {
      this.busy = false;
    }
    void this.flush();
  };

  queue(world: BuilderWorld, description: string, undoId?: string) {
    const saved = this.snapshot;
    if (!saved || this.blocked) return;
    const undos = saved.pending?.undos || [];
    if (undoId) undos.push(undoId);
    saved.pending = { world: { ...world, builderVersion: blockId() }, description, undos };
    this.listeners.status(navigator.onLine ? "saving" : "queued");
    // Coalesce rapid taps without continuously serializing a large world.
    if (!this.checkpoint) this.checkpoint = setTimeout(() => {
      this.checkpoint = undefined;
      void this.persist();
    }, 200);
    clearTimeout(this.timer);
    this.timer = setTimeout(this.flush, 1500);
  }

  flush = async () => {
    const saved = this.snapshot;
    if (!saved || this.blocked || this.busy || (!saved.pending && !saved.sending)) return;
    if (this.classTime) return this.listeners.status("paused");
    if (!navigator.onLine) return this.offline();
    this.busy = true;
    try {
      while (saved.sending || saved.pending) {
        if (!saved.sending) {
          saved.sending = saved.pending;
          saved.pending = undefined;
        }
        const batch = saved.sending!;
        await this.persist();
        const version = batch.world.builderVersion;
        const res = await this.request("/api/builder", {
          previous: saved.base.builderVersion, version, description: batch.description,
          changes: diffWorld(saved.base, batch.world, batch.undos),
        });
        if (res.status === 401 || res.status === 404) return this.block("signin");
        if (res.status === 423) {
          this.classTime = true;
          saved.base.isClassTime = true;
          if (!this.stopped) {
            this.listeners.live(true);
            this.listeners.status("paused");
          }
          void this.persist();
          return;
        }
        if (res.status === 400 || res.status === 409) return this.block("conflict");
        if (!res.ok) throw new Error("Save failed");
        const ack = await res.json();
        if (ack.version !== version || !Number.isFinite(ack.pointsBalance)) throw new Error("Invalid save response");
        const correction = ack.pointsBalance - batch.world.pointsBalance;
        saved.base = { ...batch.world, pointsBalance: ack.pointsBalance, isClassTime: false };
        saved.sending = undefined;
        if (saved.pending) saved.pending.world.pointsBalance += correction;
        if (!this.stopped) this.listeners.live(false, saved.pending?.world.pointsBalance ?? ack.pointsBalance);
        void this.persist();
      }
      if (!this.stopped) this.listeners.status("saved");
    } catch {
      this.offline();
    } finally {
      this.busy = false;
    }
  };

  private block(status: "signin" | "conflict") {
    this.blocked = true;
    if (status === "signin") {
      try { localStorage.removeItem("builder:last"); } catch {}
    }
    this.listeners.status(status);
  }

  async reload() {
    const draft = this.snapshot?.pending || this.snapshot?.sending;
    if (draft) {
      const url = URL.createObjectURL(new Blob([JSON.stringify(draft.world)], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = "my-world-draft.json";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    clearTimeout(this.checkpoint);
    await storage(this.id, null).catch(() => {});
    this.snapshot = undefined;
    window.location.reload();
  }

  stop() {
    this.stopped = true;
    clearInterval(this.poll);
    clearTimeout(this.timer);
    clearTimeout(this.checkpoint);
    this.checkpoint = undefined;
    window.removeEventListener("online", this.refresh);
    window.removeEventListener("offline", this.offline);
    document.removeEventListener("visibilitychange", this.visibility);
    if (this.snapshot?.pending) {
      void this.persist();
      void this.flush();
    }
  }
}
