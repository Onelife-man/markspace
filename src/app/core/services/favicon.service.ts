import { computed, Injectable, signal } from "@angular/core";
import { db } from "@app/db/index";
import { FaviconCacheEntry, FaviconOptions } from "@app/types/favicon";
import { catchError, from, of } from "rxjs";
import { DEFAULT_CACHE_DURATION, DEFAULT_FALLBACK_ICON } from "src/app/constants";

@Injectable({
  providedIn: "root",
})
export class FaviconService {
  private loadingUrls = signal<Set<string>>(new Set());
  public isLoading = computed(() => this.loadingUrls().size > 0);
  private memoryCache = new Map<string, FaviconCacheEntry>();
  private inFlight = new Map<string, Promise<string>>();
  private readonly isChrome = navigator.userAgent.includes("Chrome/");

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
      const urlObj = new URL(payload.url);
      return urlObj.hostname;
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

    this.loadingUrls.update(urls => {
      const newSet = new Set(urls);
      newSet.add(domain);
      return newSet;
    });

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
      this.loadingUrls.update(urls => {
        const newSet = new Set(urls);
        newSet.delete(domain);
        return newSet;
      });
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
    const controllers: AbortController[] = [];
    const tasks: Promise<string | null>[] = [];

    const addTask = (faviconUrl: string) => {
      const controller = new AbortController();
      controllers.push(controller);
      const task = this.downloadFavicon({ faviconUrl, signal: controller.signal });
      tasks.push(task);
    };

    addTask(this.tryGoogleFavicon({ domain, size }));
    addTask(this.tryDuckGoFavicon({ domain }));
    if (this.isChrome) {
      addTask(this.tryChromiumFavicon({ domain, size }));
    }

    try {
      for (const task of tasks) {
        try {
          const result = await task;
          if (result) {
            controllers.forEach(c => c.abort());
          }
          return result;
        } catch (error) {
          console.error("Error downloading favicon:", error);
          continue;
        }
      }
      return null;
    } catch (error) {
      console.error("Error downloading favicon:", error);
      return null;
    } finally {
      controllers.forEach(c => c.abort());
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

  private tryChromiumFavicon(payload: { domain: string; size: number }): string {
    const { domain, size } = payload;
    const url = new URL(browser.runtime.getURL("/_favicon/"));
    url.searchParams.set("pageUrl", domain);
    url.searchParams.set("size", String(size));
    return url.toString();
  }

  private tryDuckGoFavicon(payload: { domain: string }): string {
    return `https://icons.duckduckgo.com/ip3/${payload.domain}.ico`;
  }

  private createCacheKey(payload: { domain: string; size: number }): string {
    return `${payload.domain}-${payload.size}`;
  }
}
