export interface FaviconCacheEntry {
  id?: number;
  url: string;
  data: string;
  size: number;
  timestamp: number;
  expiresAt: number;
}

export interface FaviconOptions {
  size?: number;
  fallbackIcon?: string;
  cacheDuration?: number;
}

export interface FaviconLoadOptions {
  size?: number;
  fallbackIcon?: string;
  cacheDuration?: number;
  forceRefresh?: boolean;
}
