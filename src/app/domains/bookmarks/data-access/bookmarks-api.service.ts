import { Injectable } from "@angular/core";

@Injectable({
  providedIn: "root",
})
export class BookmarksApiService {
  async getAppRoot() {
    const root = await browser.bookmarks.search({ title: "_markspace_" });
    return browser.bookmarks.getSubTree(root[0].id);
  }
}
