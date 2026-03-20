export function generateTitleFromUrl(payload: { url: string }): string {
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

export function normalizeUrl(payload: { url: string }): string {
  return /^https?:\/\//i.test(payload.url) ? payload.url : `https://${payload.url}`;
}
