import { Injectable } from "@angular/core";

@Injectable({
  providedIn: "root",
})
export class BookmarksApiService {
  private getAppRoot() {
    return browser.bookmarks.search({ title: "_markspace_" });
  }

  public async getAppRootTree() {
    const root = await this.getAppRoot();
    return browser.bookmarks.getSubTree(root[0].id);
  }

  // ----------BOOKMARKS----------

  public async addBookmark(payload: { title?: string; url: string; parentId: string }) {
    const { url, parentId } = payload;
    let title = payload.title;
    if (!title) {
      title = payload.url
        .replace(/^https?:\/\//, "")
        .replace(/^www\./, "")
        .split("/")[0]
        .split("?")[0];
      if (title.includes(".")) {
        title = title.split(".")[0];
        title = title.charAt(0).toUpperCase() + title.slice(1);
      }
    }
    return await browser.bookmarks.create({ title: title, url, parentId });
  }

  async updateBookmark(payload: { id: string; title?: string; url?: string }) {
    const { id, title, url } = payload;
    await browser.bookmarks.update(id, {
      title: title,
      url: url,
    });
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

  async updateGroup(payload: { id: string; title?: string }) {
    const { id, title } = payload;
    await browser.bookmarks.update(id, {
      title: title,
    });
  }

  async deleteGroup(payload: { id: string }) {
    await browser.bookmarks.removeTree(payload.id);
  }

  // ----------PAGES----------
  public async addPage(payload: { title: string }) {
    const root = await this.getAppRoot();
    return await browser.bookmarks.create({
      title: payload.title,
      parentId: root[0].id,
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
