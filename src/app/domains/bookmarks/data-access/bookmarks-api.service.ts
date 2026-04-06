import { Injectable } from "@angular/core";

@Injectable({
  providedIn: "root",
})
export class BookmarksApiService {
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

  async moveBookmark(payload: { id: string; parentId: string; index?: number }) {
    const { id, parentId, index } = payload;
    await browser.bookmarks.move(id, { parentId, index });
  }

  async deleteBookmark(payload: { id: string }) {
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

  async moveGroup(payload: { id: string; parentId: string; index?: number }) {
    const { id, parentId, index } = payload;
    await browser.bookmarks.move(id, { parentId, index });
  }

  async deleteGroup(payload: { id: string }) {
    await browser.bookmarks.removeTree(payload.id);
  }

  // ----------COLUMNS----------
  public async addColumn(payload: { parentId: string }) {
    return await browser.bookmarks.create({ title: `column-${Date.now()}`, parentId: payload.parentId });
  }

  public async moveColumn(payload: { columnId: string; parentId: string; fromIndex?: number; toIndex?: number }) {
    const { columnId, parentId, fromIndex, toIndex } = payload;
    const adjustedIndex =
      fromIndex !== undefined && toIndex !== undefined && toIndex > fromIndex ? toIndex + 1 : toIndex;
    await browser.bookmarks.move(columnId, { parentId, index: adjustedIndex });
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

  public async deletePage(payload: { id: string }) {
    await browser.bookmarks.removeTree(payload.id);
  }
}
