import { ClipboardKey, type Clipboard, type ClipboardAction, type ClipboardData } from "@app/types/clipboard.types";
import type { EntityType } from "@app/types/common.types";

export function copyBookmarkToClipboard(payload: {
  bookmarkId: string;
  action: ClipboardAction;
  oldParentType: EntityType;
}): void {
  const data: Clipboard = {
    clipboard: {
      action: payload.action,
      type: "bookmark",
      id: payload.bookmarkId,
      oldParentType: payload.oldParentType,
    },
  };

  browser.storage.session.set(data);
}

export function copyGroupToClipboard(payload: {
  groupId: string;
  action: ClipboardAction;
  oldParentType: EntityType;
}): void {
  const data: Clipboard = {
    clipboard: {
      action: payload.action,
      type: "group",
      id: payload.groupId,
      oldParentType: payload.oldParentType,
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
