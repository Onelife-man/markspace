import { ClipboardKey, type Clipboard, type ClipboardAction, type ClipboardData } from "@app/types/clipboard";

export function copyBookmarkToClipboard(payload: { bookmarkId: string; action: ClipboardAction }): void {
  const data: Clipboard = {
    clipboard: {
      action: payload.action,
      type: "bookmark",
      id: payload.bookmarkId,
    },
  };

  browser.storage.session.set(data);
}

export function copyGroupToClipboard(payload: { groupId: string; action: ClipboardAction }): void {
  const data: Clipboard = {
    clipboard: {
      action: payload.action,
      type: "group",
      id: payload.groupId,
    },
  };

  browser.storage.session.set(data);
}

export async function getClipboard(): Promise<ClipboardData | undefined> {
  return browser.storage.session.get(ClipboardKey.Clipboard).then(({ clipboard }) => clipboard);
}

export function clearClipboard(): void {
  browser.storage.session.remove(ClipboardKey.Clipboard);
}
