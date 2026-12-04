/** Minimal key-value persistence backend interface so localStorage can be swapped for a remote backend later. */
export interface StorageBackend {
  readRaw(key: string): string | null;
  writeRaw(key: string, value: string): void;
  removeRaw(key: string): void;
}

class LocalStorageBackend implements StorageBackend {
  readRaw(key: string): string | null {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  writeRaw(key: string, value: string): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore quota or private browsing write failures gracefully.
    }
  }

  removeRaw(key: string): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage removal errors.
    }
  }
}

export const defaultStorageBackend: StorageBackend = new LocalStorageBackend();
