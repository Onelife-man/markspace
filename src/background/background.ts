import "./polyfill.js";

let creatingRoot: Promise<void> | null = null;
const STORAGE_KEY_ROOT_ID = "rootId";

browser.runtime.onMessage.addListener(message => {
  switch (message.type) {
    case "FETCH_PAGE_TITLE":
      return fetchPageTitle({ url: message.url });

    case "GET_APP_ROOT_TREE":
      return getOrCreateAppRootTree();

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

async function getAppRoot(): Promise<browser.bookmarks.BookmarkTreeNode> {
  const rootId = (await browser.storage.local.get(STORAGE_KEY_ROOT_ID))[STORAGE_KEY_ROOT_ID];

  if (rootId) {
    try {
      console.log("rootId", rootId);
      return (await browser.bookmarks.getSubTree(rootId))[0];
    } catch {
      console.log("rootId not found");
      await browser.storage.local.remove(STORAGE_KEY_ROOT_ID);
    }
  }

  const found = (await browser.bookmarks.search({ title: "_markspace_" }))[0];
  console.log("found", found);
  if (found) {
    await browser.storage.local.set({ [STORAGE_KEY_ROOT_ID]: found.id });
  }

  return found;
}

async function createDefaultStructure() {
  const root = await browser.bookmarks.create({ title: "_markspace_" });
  await browser.storage.local.set({ [STORAGE_KEY_ROOT_ID]: root.id });

  const page = await browser.bookmarks.create({ title: "Home", parentId: root.id });
  const columns = await Promise.all(
    [1, 2, 3, 4].map(async () => await browser.bookmarks.create({ title: `column-${Date.now()}`, parentId: page.id })),
  );
  await browser.bookmarks.create({ title: "My Bookmarks", parentId: columns[0].id });
}

async function getOrCreateAppRootTree(): Promise<browser.bookmarks.BookmarkTreeNode | null> {
  let rootTree = await getAppRoot();

  if (!rootTree) {
    console.log("creating root");
    creatingRoot ??= createDefaultStructure();
    await creatingRoot;
    creatingRoot = null;
    rootTree = await getAppRoot();
  }

  return rootTree;
}
