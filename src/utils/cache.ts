// ============================================
// Simple In-Memory Cache
// ============================================

interface CacheItem<T> {
  data: T;
  expiry: number;
}

export class SimpleCache<T> {
  private cache = new Map<string, CacheItem<T>>();

  /**
   * Set a value in cache with TTL
   * @param key - Cache key
   * @param data - Data to cache
   * @param ttl - Time to live in milliseconds
   */
  set(key: string, data: T, ttl: number): void {
    this.cache.set(key, {
      data,
      expiry: Date.now() + ttl,
    });
  }

  /**
   * Get a value from cache
   * @param key - Cache key
   * @returns Cached data or null if expired/not found
   */
  get(key: string): T | null {
    const item = this.cache.get(key);

    if (!item) {
      return null;
    }

    // Check if expired
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }

    return item.data;
  }

  /**
   * Delete a value from cache
   * @param key - Cache key
   */
  delete(key: string): void {
    this.cache.delete(key);
  }

  /**
   * Clear all cache
   */
  clear(): void {
    this.cache.clear();
  }

  /**
   * Get cache size
   */
  size(): number {
    return this.cache.size;
  }
}

// Export singleton instances for common use cases
export const configCache = new SimpleCache<unknown>();
