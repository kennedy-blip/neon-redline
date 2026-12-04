/**
 * NEON-REDLINE — Native Offline-First IndexedDB Vault (`neon_redline_db_v1`)
 * 5 Object Stores: driver_profile, garage_cars, custom_events, replays_ghosts, offline_sync_queue.
 */

const DB_NAME = 'neon_redline_db_v1';
const DB_VERSION = 1;

const STORE_NAMES = [
  'driver_profile',
  'garage_cars',
  'custom_events',
  'replays_ghosts',
  'offline_sync_queue'
];

export const DEFAULT_DRIVER_PROFILE = {
  id: 'primary_driver',
  driverName: 'NIGHT_RUNNER',
  cash: 45000,
  reputation: 1250,
  repLevel: 4,
  elo: 1620,
  topSpeedKmh: 0,
  bestDriftScore: 0,
  bestLapTimes: {},
  unlockedCars: ['raiden-gtx', 'kitsune-rx', 'stallion-mk7', 'valkyrie-v10', 'hachi-touge']
};

class IndexedDbRedlineVault {
  constructor() {
    this.db = null;
    this.memoryFallback = {
      driver_profile: { primary_driver: { ...DEFAULT_DRIVER_PROFILE } },
      garage_cars: {},
      custom_events: {},
      replays_ghosts: {},
      offline_sync_queue: {}
    };
  }

  async open() {
    if (this.db) return this.db;
    if (typeof indexedDB === 'undefined') return null;

    return new Promise((resolve) => {
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          for (const store of STORE_NAMES) {
            if (!db.objectStoreNames.contains(store)) {
              db.createObjectStore(store, { keyPath: 'id' });
            }
          }
        };
        req.onsuccess = () => {
          this.db = req.result;
          resolve(this.db);
        };
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  async put(storeName, item) {
    this.memoryFallback[storeName][item.id] = item;
    const db = await this.open();
    if (!db) return item;
    return new Promise((resolve) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(JSON.parse(JSON.stringify(item)));
      tx.oncomplete = () => resolve(item);
      tx.onerror = () => resolve(item);
    });
  }

  async get(storeName, id) {
    const db = await this.open();
    if (!db) return this.memoryFallback[storeName][id] || null;
    return new Promise((resolve) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(id);
      req.onsuccess = () => resolve(req.result || this.memoryFallback[storeName][id] || null);
      req.onerror = () => resolve(this.memoryFallback[storeName][id] || null);
    });
  }

  async getAll(storeName) {
    const db = await this.open();
    if (!db) return Object.values(this.memoryFallback[storeName]);
    return new Promise((resolve) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || Object.values(this.memoryFallback[storeName]));
      req.onerror = () => resolve(Object.values(this.memoryFallback[storeName]));
    });
  }

  async loadProfile() {
    const existing = await this.get('driver_profile', 'primary_driver');
    if (existing) return existing;
    await this.put('driver_profile', DEFAULT_DRIVER_PROFILE);
    return { ...DEFAULT_DRIVER_PROFILE };
  }

  async saveProfile(profile) {
    return this.put('driver_profile', { ...DEFAULT_DRIVER_PROFILE, ...profile, id: 'primary_driver' });
  }

  async saveCarConfig(carId, tune, livery) {
    return this.put('garage_cars', {
      id: carId,
      tune,
      livery,
      updatedAt: new Date().toISOString()
    });
  }

  async saveCustomEvent(eventObj) {
    const id = eventObj.id || `evt-${Date.now()}`;
    return this.put('custom_events', { ...eventObj, id });
  }

  async saveReplayGhost(id, name, frames) {
    return this.put('replays_ghosts', {
      id,
      name,
      frameCount: frames.length,
      frames: frames.slice(0, 1200),
      savedAt: new Date().toISOString()
    });
  }

  async queueLeaderboardSubmission(payload) {
    const entry = {
      id: `sync-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      status: 'PENDING_SYNC',
      payload,
      createdAt: new Date().toISOString()
    };
    await this.put('offline_sync_queue', entry);
    return entry;
  }

  async flushSyncQueue() {
    const items = await this.getAll('offline_sync_queue');
    const pending = items.filter((i) => i.status === 'PENDING_SYNC');
    const synced = [];
    for (const item of pending) {
      try {
        const resp = await fetch('/api/redline_events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item.payload)
        });
        if (resp.ok) {
          const updated = { ...item, status: 'SYNCED', syncedAt: new Date().toISOString() };
          await this.put('offline_sync_queue', updated);
          synced.push(updated);
        }
      } catch {
        // Stay PENDING_SYNC cleanly offline
      }
    }
    return { pendingCount: pending.length - synced.length, syncedCount: synced.length };
  }

  async exportAllJson() {
    const [profile, garageCars, customEvents, replaysGhosts, syncQueue] = await Promise.all([
      this.getAll('driver_profile'),
      this.getAll('garage_cars'),
      this.getAll('custom_events'),
      this.getAll('replays_ghosts'),
      this.getAll('offline_sync_queue')
    ]);
    return JSON.stringify(
      {
        app: 'NEON-REDLINE',
        schema: DB_NAME,
        exportedAt: new Date().toISOString(),
        driver_profile: profile,
        garage_cars: garageCars,
        custom_events: customEvents,
        replays_ghosts: replaysGhosts,
        offline_sync_queue: syncQueue
      },
      null,
      2
    );
  }
}

export const redlineVault = new IndexedDbRedlineVault();
