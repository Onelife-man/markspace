import { BookmarksDomainActions } from "./+state/bookmarks-domain.actions";
import { fromGroupsDomain } from "./+state/bookmarks-domain.reducer";
import { BookmarksActions } from "./+state/bookmarks/bookmarks.actions";
import { fromBookmarks } from "./+state/bookmarks/bookmarks.reducer";
import { ColumnsActions } from "./+state/columns/columns.actions";
import { fromColumns } from "./+state/columns/columns.reducer";
import { GroupsActions } from "./+state/groups/groups.actions";
import { fromGroups } from "./+state/groups/groups.reducer";
import { PagesActions } from "./+state/pages/pages.actions";
import { fromPages } from "./+state/pages/pages.reducer";
import { inject, Injectable } from "@angular/core";
import type { Bookmark, FullBookmarkSettings } from "@app/types/bookmarks.types";
import type { Column } from "@app/types/columns.types";
import type { EntityType, ID, SelectedEntity } from "@app/types/common.types";
import type { Group } from "@app/types/groups.types";
import type { Page } from "@app/types/pages.types";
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

  public bookmarksByQuery$(payload: { query: string }) {
    return this.store.select(fromBookmarks.selectBookmarksBySearchQuery(payload.query));
  }

  public async getBookmarksByGroupId(payload: { bookmarkIds: string[] }) {
    return await firstValueFrom(this.store.select(fromBookmarks.selectBookmarks(payload.bookmarkIds)));
  }

  public readonly groupsDomainLoading$ = this.store.select(fromGroupsDomain.selectLoading);
  public readonly editMode$ = this.store.select(fromGroupsDomain.selectEditMode);
  public readonly selectedEntitiesMap = this.store.selectSignal(fromGroupsDomain.selectSelectedEntitiesMap);
  public readonly selectedEntities = this.store.selectSignal(fromGroupsDomain.selectSelectedEntities);
  public readonly countSelectedEntities$ = this.store.select(fromGroupsDomain.selectCountSelectedEntities);

  initWholeStore(): void {
    this.store.dispatch(BookmarksDomainActions.initWholeStore());
  }

  // ---------- BOOKMARKS ----------
  public addBookmark(payload: { title: string; url: string; groupId: string; settings?: FullBookmarkSettings }) {
    const { title, url, groupId, settings } = payload;
    this.store.dispatch(BookmarksActions.addBookmark({ title, url, groupId, settings }));
  }

  public addBookmarks(payload: { urls: string[]; groupId: string }) {
    const { urls, groupId } = payload;
    this.store.dispatch(BookmarksActions.addBookmarks({ urls, groupId }));
  }

  public copyBookmark(payload: { bookmarkId: ID; newGroupId: ID }) {
    const { bookmarkId, newGroupId } = payload;
    this.store.dispatch(BookmarksActions.copyBookmark({ bookmarkId, newGroupId }));
  }

  public updateBookmark(payload: { bookmarkId: string; update: Partial<Bookmark> }) {
    const { bookmarkId, update } = payload;
    this.store.dispatch(BookmarksActions.updateBookmark({ bookmarkId, update }));
  }

  public moveBookmark(payload: {
    bookmarkId: string;
    oldGroupId: string;
    newGroupId: string;
    fromIndex: number;
    toIndex: number;
  }) {
    const { bookmarkId, oldGroupId, newGroupId, fromIndex, toIndex } = payload;
    this.store.dispatch(BookmarksActions.moveBookmark({ bookmarkId, oldGroupId, newGroupId, fromIndex, toIndex }));
  }

  public removeBookmark(payload: { bookmarkId: string; groupId: string }) {
    const { bookmarkId, groupId } = payload;
    this.store.dispatch(BookmarksActions.removeBookmark({ bookmarkId, groupId }));
  }

  // ---------- GROUPS ----------
  public addGroup(payload: { title: string; parentId: string }) {
    const { title, parentId } = payload;
    this.store.dispatch(GroupsActions.addGroup({ title, parentId }));
  }

  public updateGroup(payload: { groupId: string; update: Partial<Group> }) {
    const { groupId, update } = payload;
    this.store.dispatch(GroupsActions.updateGroup({ groupId, update }));
  }

  public copyGroup(payload: { groupId: string; newParentId: string; index?: number }) {
    const { groupId, newParentId } = payload;
    this.store.dispatch(GroupsActions.copyGroup({ groupId, newParentId }));
  }

  public moveGroup(payload: {
    groupId: string;
    oldParentId: string;
    newParentId: string;
    fromIndex: number;
    toIndex: number;
    oldParentType: EntityType;
    newParentType: EntityType;
  }) {
    const { groupId, oldParentId, newParentId, fromIndex, toIndex, oldParentType, newParentType } = payload;
    this.store.dispatch(
      GroupsActions.moveGroup({ groupId, oldParentId, newParentId, fromIndex, toIndex, oldParentType, newParentType }),
    );
  }

  public removeGroup(payload: { groupId: string; parentId: string; parentType: EntityType }) {
    const { groupId, parentId, parentType } = payload;
    this.store.dispatch(GroupsActions.removeGroup({ groupId, parentId, parentType }));
  }

  // ---------- COLUMNS ----------
  public addColumn(payload: { pageId: string }) {
    const { pageId } = payload;
    this.store.dispatch(ColumnsActions.addColumn({ pageId }));
  }

  public addColumns(payload: { pageId: string; count: number }) {
    const { pageId, count } = payload;
    this.store.dispatch(ColumnsActions.addColumns({ pageId, count }));
  }

  public moveColumn(payload: { columnId: string; pageId: string; fromIndex: number; toIndex: number }) {
    const { columnId, pageId, fromIndex, toIndex } = payload;
    this.store.dispatch(ColumnsActions.moveColumn({ columnId, pageId, fromIndex, toIndex }));
  }

  public removeColumn(payload: { columnId: string; pageId: string }) {
    const { columnId, pageId } = payload;
    this.store.dispatch(ColumnsActions.removeColumn({ columnId, pageId }));
  }

  public removeColumns(payload: { pageId: string; count: number }) {
    const { pageId, count } = payload;
    this.store.dispatch(ColumnsActions.removeLatestColumns({ pageId, count }));
  }

  // ---------- PAGES ----------
  public addPage(payload: { title: string }) {
    const { title } = payload;
    this.store.dispatch(PagesActions.addPage({ title }));
  }

  public duplicatePage(payload: { pageId: string }) {
    const { pageId } = payload;
    this.store.dispatch(PagesActions.duplicatePage({ pageId }));
  }

  public updatePage(payload: { pageId: string; update: Partial<Page> }) {
    const { pageId, update } = payload;
    this.store.dispatch(PagesActions.updatePage({ pageId, update }));
  }

  public movePage(payload: { pageId: string; fromIndex: number; toIndex: number }) {
    const { pageId, fromIndex, toIndex } = payload;
    this.store.dispatch(PagesActions.movePage({ pageId, fromIndex, toIndex }));
  }

  public removePage(payload: { pageId: string }) {
    const { pageId } = payload;
    this.store.dispatch(PagesActions.removePage({ pageId }));
  }

  // ---------- EDIT MODE ----------
  public toggleEditMode() {
    this.store.dispatch(BookmarksDomainActions.toggleEditMode());
  }

  public toggleSelection(payload: { selectedEntity: SelectedEntity }) {
    this.store.dispatch(BookmarksDomainActions.toggleSelection({ selectedEntity: payload.selectedEntity }));
  }

  public deselection(payload: { selectedEntity: SelectedEntity }) {
    this.store.dispatch(BookmarksDomainActions.deselection({ selectedEntity: payload.selectedEntity }));
  }
  public clearSelection() {
    this.store.dispatch(BookmarksDomainActions.clearSelection());
  }

  public async bulkCopy(payload: { target: { id: ID; type: EntityType } }) {
    const { target } = payload;
    const selectedEntities = this.selectedEntities();

    selectedEntities.forEach(async entity => {
      switch (entity.type) {
        case "bookmark": {
          return this.copyBookmark({ bookmarkId: entity.id, newGroupId: target.id });
        }
        case "group":
          return this.copyGroup({ groupId: entity.id, newParentId: target.id });
      }
    });

    this.clearSelection();
  }

  public bulkMove(payload: { target: { id: ID; type: EntityType } }) {
    const { target } = payload;
    const selectedEntities = this.selectedEntities();

    selectedEntities.forEach(entity => {
      switch (entity.type) {
        case "bookmark":
          return this.moveBookmark({
            bookmarkId: entity.id,
            newGroupId: target.id,
            oldGroupId: entity.parentId,
            fromIndex: 0,
            toIndex: 0,
          });
        case "group":
          return this.moveGroup({
            groupId: entity.id,
            oldParentId: entity.parentId,
            newParentId: target.id,
            fromIndex: 0,
            toIndex: 0,
            oldParentType: entity.parentType,
            newParentType: target.type,
          });
      }
    });

    this.clearSelection();
  }

  public bulkRemove(): void {
    const selectedEntities = this.selectedEntities();

    selectedEntities.forEach(entity => {
      switch (entity.type) {
        case "bookmark":
          return this.removeBookmark({ bookmarkId: entity.id, groupId: entity.parentId });
        case "group":
          return this.removeGroup({ groupId: entity.id, parentId: entity.parentId, parentType: entity.parentType });
      }
    });

    this.clearSelection();
  }
}
