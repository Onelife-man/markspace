export const DEFAULT_CACHE_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 днів
export const DEFAULT_FALLBACK_ICON = "./images/default-favicon.bmp";

export const MULTI_TENANT_HOSTS = new Set([
  "github.io",
  "gitlab.io",
  "codepen.io",
  "vercel.app",
  "netlify.app",
  "pages.dev", // Cloudflare Pages
  "web.app", // Firebase
  "firebaseapp.com",
]);
