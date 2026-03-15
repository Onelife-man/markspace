import { computed, Injectable, signal } from "@angular/core";
import { db } from "@app/db";
import type { FaviconCacheEntry, FaviconOptions } from "@app/types/favicon";
import { catchError, from, of } from "rxjs";
import { DEFAULT_CACHE_DURATION, DEFAULT_FALLBACK_ICON, MULTI_TENANT_HOSTS } from "src/app/constants";

@Injectable({
  providedIn: "root",
})
export class FaviconService {
  private readonly loadingCount = signal(0);
  public isLoading = computed(() => this.loadingCount() > 0);
  private memoryCache = new Map<string, FaviconCacheEntry>();
  private inFlight = new Map<string, Promise<string>>();

  constructor() {
    this.cleanExpiredCache();
  }

  public getFavicon(payload: { url: string; options: FaviconOptions }) {
    const { size = 16, fallbackIcon = DEFAULT_FALLBACK_ICON, cacheDuration = DEFAULT_CACHE_DURATION } = payload.options;
    const domain = this.extractDomain({ url: payload.url });

    return from(this.getOrFetchFavicon({ domain, size, cacheDuration })).pipe(
      catchError(() => {
        return of(fallbackIcon);
      }),
    );
  }

  private async getOrFetchFavicon(payload: { domain: string; size: number; cacheDuration: number }): Promise<string> {
    const { domain, size, cacheDuration } = payload;
    const cacheKey = this.createCacheKey({ domain, size });
    const memoryHit = this.getFromMemoryCache({ domain, size });
    if (memoryHit) {
      return memoryHit.data;
    }

    const cached = await this.getFaviconFromCache({ domain, size });
    if (cached && !this.isCacheExpired({ cache: cached })) {
      this.memoryCache.set(cacheKey, cached);
      return cached.data;
    }

    const existing = this.inFlight.get(cacheKey);
    if (existing) {
      return existing;
    }

    const promise = this.fetchAndCacheFavicon({ size, cacheDuration, domain });
    this.inFlight.set(cacheKey, promise);
    try {
      return await promise;
    } finally {
      this.inFlight.delete(cacheKey);
    }
  }

  private getFromMemoryCache(payload: { domain: string; size: number }): FaviconCacheEntry | null {
    const { domain, size } = payload;
    const cached = this.memoryCache.get(this.createCacheKey({ domain, size }));
    if (!cached) {
      return null;
    }
    if (this.isCacheExpired({ cache: cached })) {
      this.memoryCache.delete(this.createCacheKey({ domain, size }));
      return null;
    }
    return cached;
  }

  /**
   * Отримує favicon з кешу
   */
  private async getFaviconFromCache(payload: { domain: string; size: number }): Promise<FaviconCacheEntry | undefined> {
    const cached = await db.favicons.where("[url+size]").equals([payload.domain, payload.size]).first();
    if (!cached) {
      return undefined;
    }
    if (this.isCacheExpired({ cache: cached })) {
      await db.favicons.delete(cached.id);
      return undefined;
    }
    return cached;
  }

  /**
   * Витягує домен з URL
   */
  private extractDomain(payload: { url: string }): string {
    try {
      const { hostname, pathname } = new URL(payload.url);

      if (this.isMultiTenantHost(hostname)) {
        const pathSegment = pathname.split("/").filter(Boolean)[0] ?? "";
        const normalizedKey = pathSegment ? `${hostname}/${pathSegment}` : hostname;
        return normalizedKey;
      }

      return hostname;
    } catch {
      return payload.url;
    }
  }

  /**
   * Перевіряє чи застарів кеш
   */
  private isCacheExpired(payload: { cache: FaviconCacheEntry }): boolean {
    return Date.now() > payload.cache.expiresAt;
  }

  /**
   * Завантажує та зберігає favicon
   */
  private async fetchAndCacheFavicon(payload: {
    size: number;
    cacheDuration: number;
    domain: string;
  }): Promise<string> {
    const { size, cacheDuration, domain } = payload;

    this.loadingCount.update(n => n + 1);

    try {
      const faviconData = await this.downloadWithFallbacks({ domain, size });

      if (faviconData) {
        await this.saveFaviconToCache({ domain, size, faviconData, cacheDuration });
        this.memoryCache.set(this.createCacheKey({ domain, size }), {
          url: domain,
          size,
          data: faviconData,
          timestamp: Date.now(),
          expiresAt: Date.now() + cacheDuration,
        });
        return faviconData;
      }
      return DEFAULT_FALLBACK_ICON;
    } catch (error) {
      console.error(`Failed to fetch favicon for ${domain}:`, error);
      return DEFAULT_FALLBACK_ICON;
    } finally {
      this.loadingCount.update(n => n - 1);
    }
  }

  /**
   * Завантажує favicon як base64
   */
  private async downloadFavicon(payload: { faviconUrl: string; signal?: AbortSignal }): Promise<string | null> {
    try {
      const response = await fetch(payload.faviconUrl, { signal: payload.signal });

      if (!response.ok) {
        return null;
      }

      const blob = await response.blob();
      return await this.blobToBase64({ blob });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return null;
      }
      console.log("Error downloading favicon:", error);
      return null;
    }
  }

  private async downloadWithFallbacks(payload: { domain: string; size: number }): Promise<string | null> {
    const { domain, size } = payload;
    const urls = [this.tryGoogleFavicon({ domain, size }), this.tryDuckGoFavicon({ domain })];
    const controller = new AbortController();
    const tasks = urls.map(faviconUrl =>
      this.downloadFavicon({ faviconUrl, signal: controller.signal }).then(result => {
        if (!result) {
          return Promise.reject(new Error("No favicon found"));
        }
        return result;
      }),
    );

    try {
      const result = await Promise.any(tasks);
      controller.abort();
      return result;
    } catch {
      return null;
    }
  }

  /**
   * Конвертує Blob в base64
   */
  private blobToBase64(payload: { blob: Blob }): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(payload.blob);
    });
  }

  /**
   * Зберігає favicon в кеш
   */
  private async saveFaviconToCache(payload: {
    domain: string;
    size: number;
    faviconData: string;
    cacheDuration: number;
  }): Promise<void> {
    const { domain, size, faviconData, cacheDuration } = payload;
    const now = Date.now();

    await db.favicons.where("[url+size]").equals([domain, size]).delete();
    await db.favicons.put({
      url: domain,
      size,
      data: faviconData,
      timestamp: now,
      expiresAt: now + cacheDuration,
    });
  }

  /**
   * Будує URL для Google Favicon Service
   */
  private tryGoogleFavicon(payload: { domain: string; size: number }): string {
    return `https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://${payload.domain}&size=${payload.size}`;
  }

  private tryDuckGoFavicon(payload: { domain: string }): string {
    return `https://icons.duckduckgo.com/ip3/${payload.domain}.ico`;
  }

  private createCacheKey(payload: { domain: string; size: number }): string {
    return `${payload.domain}-${payload.size}`;
  }

  private isMultiTenantHost(hostname: string): boolean {
    return [...MULTI_TENANT_HOSTS].some(host => hostname.endsWith(host));
  }

  private async cleanExpiredCache(): Promise<void> {
    const now = Date.now();
    console.log(now);
    await db.favicons
      .where("expiresAt")
      .below(now)
      .delete()
      .then(n => {
        console.log(`Deleted ${n} expired favicons`);
      });
  }
}
