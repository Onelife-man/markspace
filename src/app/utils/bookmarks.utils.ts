async function fetchPageTitleViaBackground(payload: { url: string }): Promise<string | null> {
  const response = await browser.runtime.sendMessage({ type: "FETCH_PAGE_TITLE", url: payload.url });
  return (response as { title: string | null }).title ?? null;
}

function generateTitleFromUrl(payload: { url: string }): string {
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
  return /^https?:\/\//i.test(payload.url) ? payload.url : `https://${payload.url}`;
}
