async function fetchPageTitleViaBackground(payload: { url: string }): Promise<string | null> {
  const response = await browser.runtime.sendMessage({ type: "FETCH_PAGE_TITLE", url: payload.url });
  return (response as { title: string | null }).title ?? null;
}

export function isLocalUrl(payload: { url: string }): boolean {
  return /^file:\/\//i.test(payload.url);
}

export function generateTitleFromUrl(payload: { url: string }): string {
  if (/^file:\/\//i.test(payload.url)) {
    const path = decodeURIComponent(payload.url.replace(/^file:\/\//i, ""));
    const parts = path.split("/").filter(Boolean);
    const lastPart = parts.at(-1) ?? path;
    return lastPart.charAt(0).toUpperCase() + lastPart.slice(1);
  }

  let title = payload.url
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split("/")[0]
    .split("?")[0];

  if (title.includes(".")) {
    title = title.split(".")[0];
    title = title.charAt(0).toUpperCase() + title.slice(1);
  }

  return title;
}

export async function getTitleFromUrl(payload: { url: string }): Promise<string> {
  return (await fetchPageTitleViaBackground(payload)) ?? generateTitleFromUrl(payload);
}

export function normalizeUrl(payload: { url: string }): string {
  const url = payload.url.trim();

  // Already has the correct protocol
  if (/^(https?|file|ftp):\/\//i.test(url)) {
    return url;
  }

  // Unix/Linux/macOS
  if (/^(\/|~\/)/.test(url)) {
    return `file://${url.startsWith("~") ? url.replace("~", "") : url}`;
  }

  // Windows
  if (/^[a-zA-Z]:[/\\]/.test(url)) {
    return `file://${url.replace(/\\/g, "/")}`;
  }

  return `https://${url}`;
}
