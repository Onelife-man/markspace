// eslint-disable-next-line @softarc/sheriff/encapsulation
import "./polyfill.js";

console.log("Background script is running");

browser.runtime.onInstalled.addListener(() => {
  console.log("Extension installed");
});

browser.bookmarks.getTree().then(tree => {
  console.log(tree);
});

browser.runtime.onMessage.addListener(message => {
  switch (message.type) {
    case "FETCH_PAGE_TITLE":
    return fetchPageTitle({ url: message.url });

    default:
      break;
  }
  return new Promise(() => null);
});

// ==================== Helpers ==================================================
async function fetchPageTitle(payload: { url: string }): Promise<{ title: string | null }> {
  try {
    const response = await fetch(payload.url);
    const html = await decodeResponseText({ response });
    const match = html.match(/<title[^>]*>(.*?)<\/title>/is);
    const rawTitle = match ? match[1].trim() : null;
    return { title: rawTitle ? await decodeHtmlEntities({ text: rawTitle }) : null };
  } catch {
    return { title: null };
  }
}

async function decodeResponseText(payload: { response: Response }): Promise<string> {
  const buffer = await payload.response.arrayBuffer();

  // 1. Let's try to determine the charset from the Content-Type header
  const contentType = payload.response.headers.get("content-type") ?? "";
  const charsetMatch = contentType.match(/charset=([\w-]+)/i);

  if (charsetMatch) {
    return new TextDecoder(charsetMatch[1]).decode(buffer);
  }

  // 2.If it is not in the header, look for it in <meta charset> or <meta http-equiv>
  const preliminaryText = new TextDecoder("utf-8").decode(buffer);
  const metaCharsetMatch =
    preliminaryText.match(/<meta[^>]+charset=["']?([\w-]+)/i) ??
    preliminaryText.match(/<meta[^>]+content=["'][^"']*charset=([\w-]+)/i);

  if (metaCharsetMatch) {
    return new TextDecoder(metaCharsetMatch[1]).decode(buffer);
  }

  // 3. If nothing is found, use UTF-8
  return preliminaryText;
}

async function decodeHtmlEntities(payload: { text: string }): Promise<string> {
  return payload.text
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([a-f0-9]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ");
}
