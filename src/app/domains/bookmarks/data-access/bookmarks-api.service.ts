import { Injectable } from "@angular/core";
import { StorageKey } from "@app/types/storage.types";

@Injectable({
  providedIn: "root",
})
export class BookmarksApiService {
  private getAdjustedIndex(payload: {
    oldParentId: string;
    newParentId: string;
    fromIndex?: number;
    toIndex?: number;
  }): number | undefined {
    const { oldParentId, newParentId, fromIndex, toIndex } = payload;
    if (oldParentId === newParentId && fromIndex !== undefined && toIndex !== undefined) {
      return toIndex > fromIndex ? toIndex + 1 : toIndex;
    } else {
      return toIndex;
    }
  }

  public async getAppRootTree(): Promise<browser.bookmarks.BookmarkTreeNode> {
    const rootTree = await browser.runtime.sendMessage({ type: "GET_APP_ROOT_TREE" });
    if (!rootTree) {
      throw new Error("Root tree not found");
    }
    return rootTree;
  }

  public async getTreeNode(payload: { id: string }): Promise<browser.bookmarks.BookmarkTreeNode> {
    return (await browser.bookmarks.getSubTree(payload.id))[0];
  }

  // ----------BOOKMARKS----------

  public async addBookmark(payload: { title: string; url: string; groupId: string }) {
    const { title, url, groupId: parentId } = payload;
    return await browser.bookmarks.create({ title, url, parentId });
  }

  async updateBookmark(payload: { bookmarkId: string; title?: string; url?: string }) {
    const { bookmarkId, title, url } = payload;
    await browser.bookmarks.update(bookmarkId, { title, url });
  }

  async moveBookmark(payload: {
    bookmarkId: string;
    oldGroupId: string;
    newGroupId: string;
    fromIndex: number;
    toIndex: number;
  }) {
    const { bookmarkId, oldGroupId: oldParentId, newGroupId: newParentId, fromIndex, toIndex } = payload;
    const adjustedIndex = this.getAdjustedIndex({ oldParentId, newParentId, fromIndex, toIndex });
    await browser.bookmarks.move(bookmarkId, { parentId: newParentId, index: adjustedIndex });
  }

  async removeBookmark(payload: { bookmarkId: string }) {
    await browser.bookmarks.remove(payload.bookmarkId);
  }

  // ----------GROUPS----------
  public async addGroup(payload: { title: string; parentId: string }) {
    return await browser.bookmarks.create({
      title: payload.title,
      parentId: payload.parentId,
    });
  }

  async updateGroup(payload: { groupId: string; title: string }) {
    const { groupId, title } = payload;
    await browser.bookmarks.update(groupId, { title: title });
  }

  async moveGroup(payload: {
    groupId: string;
    oldParentId: string;
    newParentId: string;
    fromIndex?: number;
    toIndex?: number;
  }) {
    const { groupId, oldParentId, newParentId, fromIndex, toIndex } = payload;
    const adjustedIndex = this.getAdjustedIndex({ oldParentId, newParentId, fromIndex, toIndex });
    return await browser.bookmarks.move(groupId, { parentId: newParentId, index: adjustedIndex });
  }

  async removeGroup(payload: { groupId: string }) {
    await browser.bookmarks.removeTree(payload.groupId);
  }

  // ----------COLUMNS----------
  public async addColumn(payload: { pageId: string }) {
    return await browser.bookmarks.create({ title: `column-${Date.now()}`, parentId: payload.pageId });
  }

  public async moveColumn(payload: { columnId: string; pageId: string; fromIndex: number; toIndex: number }) {
    const { columnId, pageId: parentId, fromIndex, toIndex } = payload;
    const adjustedIndex = this.getAdjustedIndex({ oldParentId: parentId, newParentId: parentId, fromIndex, toIndex });
    await browser.bookmarks.move(columnId, { parentId, index: adjustedIndex });
  }

  public async removeColumn(payload: { columnId: string }) {
    await browser.bookmarks.removeTree(payload.columnId);
  }

  public async removeColumns(payload: { columnIds: string[] }) {
    for (const columnId of payload.columnIds) {
      this.removeColumn({ columnId });
    }
  }

  // ----------PAGES----------
  public async addPage(payload: { title: string }) {
    const rootId = (await browser.storage.local.get(StorageKey.ROOT_ID))[StorageKey.ROOT_ID];
    if (!rootId) {
      throw new Error("Root not found");
    }
    return await browser.bookmarks.create({
      title: payload.title,
      parentId: rootId,
    });
  }

  public async updatePage(payload: { pageId: string; title?: string }) {
    const { pageId, title } = payload;
    await browser.bookmarks.update(pageId, {
      title: title,
    });
  }

  public async movePage(payload: { pageId: string; fromIndex: number; toIndex: number }) {
    const { pageId, fromIndex, toIndex } = payload;
    const adjustedIndex = toIndex > fromIndex ? toIndex + 1 : toIndex;
    await browser.bookmarks.move(pageId, { index: adjustedIndex });
  }

  public async removePage(payload: { pageId: string }) {
    await browser.bookmarks.removeTree(payload.pageId);
  }
}
