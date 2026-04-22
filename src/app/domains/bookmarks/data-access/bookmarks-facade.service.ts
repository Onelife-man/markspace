import { BookmarksDomainActions } from "./+state/bookmarks-domain.actions";
import { BookmarksActions } from "./+state/bookmarks/bookmarks.actions";
import { fromBookmarks } from "./+state/bookmarks/bookmarks.reducer";
import { ColumnsActions } from "./+state/columns/columns.actions";
import { fromColumns } from "./+state/columns/columns.reducer";
import { GroupsActions } from "./+state/groups/groups.actions";
import { fromGroups } from "./+state/groups/groups.reducer";
import { PagesActions } from "./+state/pages/pages.actions";
import { fromPages } from "./+state/pages/pages.reducer";
import { inject, Injectable } from "@angular/core";
import type { Bookmark } from "@app/types/bookmarks";
import type { Column } from "@app/types/columns";
import type { Group } from "@app/types/groups";
import type { Page } from "@app/types/pages";
import { Store } from "@ngrx/store";
import { firstValueFrom, map, type Observable } from "rxjs";

@Injectable({
  providedIn: "root",
})
export class BookmarksFacadeService {
  private readonly store = inject(Store);

  public readonly pages$ = this.store.select(fromPages.selectAll);
  public pageById$(id: string): Observable<Page | undefined> {
    return this.store.select(fromPages.selectEntities).pipe(map(entities => entities[id]));
  }
  public columnById$(id: string): Observable<Column | undefined> {
    return this.store.select(fromColumns.selectEntities).pipe(map(entities => entities[id]));
  }
  public groupById$(id: string): Observable<Group | undefined> {
    return this.store.select(fromGroups.selectEntities).pipe(map(entities => entities[id]));
  }
  public groupChildrenCount(id: string): Observable<number> {
    return this.store.select(fromGroups.selectBookmarksCount(id));
  }
  public bookmarkById$(id: string): Observable<Bookmark | undefined> {
    return this.store.select(fromBookmarks.selectEntities).pipe(map(entities => entities[id]));
  }

  public async getBookmarksByGroupId(payload: { bookmarkIds: string[] }) {
    return await firstValueFrom(this.store.select(fromBookmarks.selectBookmarks(payload.bookmarkIds)));
  }

  initWholeStore(): void {
    this.store.dispatch(BookmarksDomainActions.initWholeStore());
  }

  // ---------- BOOKMARKS ----------
  public addBookmark(payload: { title: string; url: string; parentId: string }) {
    this.store.dispatch(BookmarksActions.addBookmark(payload));
  }

  public updateBookmark(payload: { bookmarkId: string; update: Partial<Bookmark> }) {
    this.store.dispatch(BookmarksActions.updateBookmark(payload));
  }

  public moveBookmark(payload: {
    bookmarkId: string;
    oldParentId: string;
    newParentId: string;
    fromIndex: number;
    toIndex: number;
  }) {
    this.store.dispatch(BookmarksActions.moveBookmark(payload));
  }

  public removeBookmark(payload: { bookmarkId: string }) {
    this.store.dispatch(BookmarksActions.removeBookmark({ id: payload.bookmarkId }));
  }

  // ---------- GROUPS ----------
  public addGroup(payload: { title: string; parentId: string }) {
    this.store.dispatch(GroupsActions.addGroup(payload));
  }

  public updateGroup(payload: { groupId: string; update: Partial<Group> }) {
    this.store.dispatch(GroupsActions.updateGroup(payload));
  }

  public copyGroup(payload: { groupId: string; newParentId: string; index?: number }) {
    this.store.dispatch(GroupsActions.copyGroup(payload));
  }

  public moveGroup(payload: {
    groupId: string;
    oldParentId: string;
    newParentId: string;
    fromIndex: number;
    toIndex: number;
  }) {
    this.store.dispatch(GroupsActions.moveGroup(payload));
  }

  public removeGroup(payload: { id: string; parentId: string }) {
    this.store.dispatch(GroupsActions.removeGroup(payload));
  }

  // ---------- COLUMNS ----------
  public addColumn(payload: { pageId: string }) {
    this.store.dispatch(ColumnsActions.addColumn(payload));
  }

  public addColumns(payload: { pageId: string; count: number }) {
    this.store.dispatch(ColumnsActions.addColumns(payload));
  }

  public moveColumn(payload: { columnId: string; parentId: string; fromIndex: number; toIndex: number }) {
    this.store.dispatch(ColumnsActions.moveColumn(payload));
  }

  public removeColumn(payload: { columnId: string; pageId: string }) {
    this.store.dispatch(ColumnsActions.removeColumn(payload));
  }

  public removeColumns(payload: { pageId: string; count: number }) {
    this.store.dispatch(ColumnsActions.removeLatestColumns(payload));
  }

  // ---------- PAGES ----------
  public addPage(payload: { title: string }) {
    this.store.dispatch(PagesActions.addPage(payload));
  }

  public duplicatePage(payload: { pageId: string }) {
    this.store.dispatch(PagesActions.duplicatePage(payload));
  }

  public updatePage(payload: { pageId: string; update: Partial<Page> }) {
    this.store.dispatch(PagesActions.updatePage(payload));
  }

  public movePage(payload: { pageId: string; fromIndex: number; toIndex: number }) {
    this.store.dispatch(PagesActions.movePage(payload));
  }

  public removePage(payload: { id: string }) {
    this.store.dispatch(PagesActions.removePage(payload));
  }
}
