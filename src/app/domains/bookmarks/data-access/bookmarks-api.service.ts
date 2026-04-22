import { Injectable } from "@angular/core";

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
    if (oldParentId === newParentId && fromIndex && toIndex) {
      return toIndex > fromIndex ? toIndex + 1 : toIndex;
    } else {
      return toIndex;
    }
  }

  public async getAppRoot() {
    return (await browser.bookmarks.search({ title: "_markspace_" }))[0];
  }

  public async getAppRootTree() {
    const root = await this.getAppRoot();
    return browser.bookmarks.getSubTree(root.id);
  }

  public async getTreeNode(payload: { id: string }): Promise<browser.bookmarks.BookmarkTreeNode> {
    return (await browser.bookmarks.getSubTree(payload.id))[0];
  }

  // ----------BOOKMARKS----------

  public async addBookmark(payload: { title: string; url: string; parentId: string }) {
    const { title, url, parentId } = payload;
    return await browser.bookmarks.create({ title, url, parentId });
  }

  async updateBookmark(payload: { id: string; title?: string; url?: string }) {
    const { id, title, url } = payload;
    await browser.bookmarks.update(id, { title, url });
  }

  async moveBookmark(payload: {
    id: string;
    oldParentId: string;
    newParentId: string;
    fromIndex: number;
    toIndex: number;
  }) {
    const { id, oldParentId, newParentId, fromIndex, toIndex } = payload;
    const adjustedIndex = this.getAdjustedIndex({ oldParentId, newParentId, fromIndex, toIndex });
    await browser.bookmarks.move(id, { parentId: newParentId, index: adjustedIndex });
  }

  async removeBookmark(payload: { id: string }) {
    await browser.bookmarks.remove(payload.id);
  }

  // ----------GROUPS----------
  public async addGroup(payload: { title: string; parentId: string }) {
    return await browser.bookmarks.create({
      title: payload.title,
      parentId: payload.parentId,
    });
  }

  async updateGroup(payload: { id: string; title: string }) {
    const { id, title } = payload;
    await browser.bookmarks.update(id, { title: title });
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

  async removeGroup(payload: { id: string }) {
    await browser.bookmarks.removeTree(payload.id);
  }

  // ----------COLUMNS----------
  public async addColumn(payload: { parentId: string }) {
    return await browser.bookmarks.create({ title: `column-${Date.now()}`, parentId: payload.parentId });
  }

  public async moveColumn(payload: { columnId: string; parentId: string; fromIndex: number; toIndex: number }) {
    const { columnId, parentId, fromIndex, toIndex } = payload;
    const adjustedIndex = this.getAdjustedIndex({ oldParentId: parentId, newParentId: parentId, fromIndex, toIndex });
    await browser.bookmarks.move(columnId, { parentId, index: adjustedIndex });
  }

  public async removeColumn(payload: { id: string }) {
    await browser.bookmarks.removeTree(payload.id);
  }

  public async removeColumns(payload: { ids: string[] }) {
    for (const id of payload.ids) {
      this.removeColumn({ id });
    }
  }

  // ----------PAGES----------
  public async addPage(payload: { title: string }) {
    const root = await this.getAppRoot();
    return await browser.bookmarks.create({
      title: payload.title,
      parentId: root.id,
    });
  }

  public async updatePage(payload: { id: string; title?: string }) {
    const { id, title } = payload;
    await browser.bookmarks.update(id, {
      title: title,
    });
  }

  public async movePage(payload: { pageId: string; fromIndex: number; toIndex: number }) {
    const { pageId, fromIndex, toIndex } = payload;
    const adjustedIndex = toIndex > fromIndex ? toIndex + 1 : toIndex;
    await browser.bookmarks.move(pageId, { index: adjustedIndex });
  }

  public async removePage(payload: { id: string }) {
    await browser.bookmarks.removeTree(payload.id);
  }
}
