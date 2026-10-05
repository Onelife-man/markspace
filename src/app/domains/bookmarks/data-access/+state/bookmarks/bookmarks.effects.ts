import { BookmarksApiService } from "../../bookmarks-api.service";
import { BookmarksActions } from "./bookmarks.actions";
import { inject, Injectable } from "@angular/core";
import { BookmarksEventsService } from "@app/core/services/bookmarks-events.service";
import { StorageService } from "@app/core/services/storage.service";
import { ToastService } from "@app/core/services/toast.service";
import { bookmarkKeys, fullBookmarkSettingsKeys } from "@app/keys/bookmarks.keys";
import type { Bookmark, FullBookmarkSettings } from "@app/types/bookmarks.types";
import type { EntityNodes } from "@app/types/common.types";
import { mapNodeToEntities, uniqueId } from "@app/utils/bookmark-transformer.util";
import { generateTitleFromUrl, getTitleFromUrl, isLocalUrl } from "@app/utils/bookmarks.utils";
import { pick } from "@app/utils/object.utils";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { TranslateService } from "@ngx-translate/core";
import { concatMap, of, from, EMPTY, forkJoin } from "rxjs";
import { map, catchError, retry } from "rxjs/operators";

@Injectable()
export class BookmarksEffects {
  private readonly actions$ = inject(Actions);
  private readonly bookmarksApiService = inject(BookmarksApiService);
  private readonly bookmarksEventsService = inject(BookmarksEventsService);
  private readonly storageService = inject(StorageService);
  private readonly toastService = inject(ToastService);
  private readonly translateService = inject(TranslateService);

  private readonly t = this.translateService.instant;

  public addBookmark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookmarksActions.addBookmark),
      concatMap(action => {
        this.bookmarksEventsService.registerInternalCreate();
        const { title, url, groupId, settings } = action;
        return from(this.bookmarksApiService.addBookmark({ title, url, groupId })).pipe(
          concatMap(bookmark => {
            const { id, title, parentId, index } = bookmark;
            const saveSettings$ = settings
              ? from(this.storageService.updateBookmarkOverride({ bookmarkId: id, settings }))
              : of(undefined);

            const newBookmark: Bookmark = { id, title, url, parentId: parentId!, index: index! };

            return saveSettings$.pipe(
              map(() => BookmarksActions.addBookmarkSuccess({ bookmark: { ...newBookmark, ...settings } })),
              catchError(error => {
                this.toastService.danger({
                  message: this.t("ERROR.BOOKMARK.SETTINGS_SAVE_FAILED"),
                });
                console.error("Error adding bookmark:", error);
                return of(
                  BookmarksActions.addBookmarkSuccess({ bookmark: newBookmark }),
                  BookmarksActions.addBookmarkSettingsFailure({ bookmarkId: id, error: error.message }),
                );
              }),
            );
          }),
          catchError(error => {
            this.bookmarksEventsService.cancelInternalCreate();
            this.toastService.danger({ message: this.t("ERROR.BOOKMARK.ADD_FAILED") });
            console.error("Error adding bookmark:", error);
            return of(BookmarksActions.addBookmarkFailure({ error: error.message }));
          }),
        );
      }),
    ),
  );

  public addBookmarks$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookmarksActions.addBookmarks),
      concatMap(action => {
        const { urls, groupId } = action;

        return forkJoin(
          urls.map(url => {
            const isLocalFile = isLocalUrl({ url });
            const title$ = isLocalFile ? of(generateTitleFromUrl({ url })) : from(getTitleFromUrl({ url }));

            return title$.pipe(
              concatMap(title => {
                this.bookmarksEventsService.registerInternalCreate();
                return from(this.bookmarksApiService.addBookmark({ title, url, groupId }));
              }),
              map(bookmark => ({
                id: bookmark.id,
                index: bookmark.index!,
                parentId: bookmark.parentId!,
                title: bookmark.title,
                url: bookmark.url!,
              })),
            );
          }),
        ).pipe(
          map(bookmarks => BookmarksActions.addBookmarksSuccess({ bookmarks })),
          catchError(error => {
            this.bookmarksEventsService.cancelInternalCreate();
            this.toastService.danger({ message: this.t("ERROR.BOOKMARK.ADD_FAILED") });
            console.error("Error adding bookmarks:", error);
            return of(BookmarksActions.addBookmarksFailure({ error: error.message }));
          }),
        );
      }),
      catchError(error => {
        this.toastService.danger({ message: "ERROR.BOOKMARK.ADD_FAILED" });
        console.error("Error adding bookmarks:", error);
        return of(BookmarksActions.addBookmarksFailure({ error: error.message }));
      }),
    ),
  );

  public copyBookmark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookmarksActions.copyBookmark),
      concatMap(action =>
        from(this.bookmarksApiService.getTreeNode({ id: action.bookmarkId })).pipe(
          concatMap(bookmark => {
            this.bookmarksEventsService.registerInternalCreate();
            return from(
              this.bookmarksApiService.addBookmark({
                title: bookmark.title,
                url: bookmark.url!,
                groupId: action.newGroupId,
              }),
            ).pipe(
              concatMap(bookmark => {
                return forkJoin({
                  globalSettings: from(this.storageService.getDefaultBookmarkSettings()),
                  overridesSettings: from(this.storageService.getBookmarksOverrides()),
                }).pipe(
                  concatMap(({ globalSettings, overridesSettings }) => {
                    const settings: FullBookmarkSettings = {
                      ...globalSettings,
                      ...overridesSettings[action.bookmarkId],
                    };
                    return from(this.storageService.updateBookmarkOverride({ bookmarkId: bookmark.id, settings })).pipe(
                      map(() => {
                        const { id, title, url, parentId, index } = bookmark;
                        return BookmarksActions.copyBookmarkSuccess({
                          bookmark: {
                            id,
                            title,
                            url: url!,
                            parentId: parentId!,
                            index: index!,
                            ...settings,
                          },
                        });
                      }),
                    );
                  }),
                  catchError(error => {
                    this.toastService.danger({ message: this.t("ERROR.BOOKMARK.SETTINGS_SAVE_FAILED") });
                    console.error("Error adding bookmark:", error);
                    const { id, title, url, parentId, index } = bookmark;
                    return of(
                      BookmarksActions.copyBookmarkSuccess({
                        bookmark: {
                          id,
                          title,
                          url: url!,
                          parentId: parentId!,
                          index: index!,
                        },
                      }),
                      BookmarksActions.copyBookmarkSettingsFailure({ bookmarkId: id, error: error.message }),
                    );
                  }),
                );
              }),
              catchError(error => {
                this.bookmarksEventsService.cancelInternalCreate();
                this.toastService.danger({ message: this.t("ERROR.BOOKMARK.ADD_FAILED") });
                console.error("Error adding bookmark:", error);
                return of(BookmarksActions.copyBookmarkFailure({ error: error.message }));
              }),
            );
          }),
        ),
      ),
    ),
  );

  public updateBookmark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookmarksActions.updateBookmark),
      concatMap(({ bookmarkId, update }) => {
        const { title, url } = update;
        const settings: Partial<FullBookmarkSettings> = pick(update, fullBookmarkSettingsKeys);
        const changes: Partial<Bookmark> = pick(update, bookmarkKeys);

        return from(this.storageService.updateBookmarkOverride({ bookmarkId, settings })).pipe(
          concatMap(() => {
            if (!title && !url) {
              return of(BookmarksActions.updateBookmarkSuccess({ bookmark: { id: bookmarkId, changes } }));
            }

            this.bookmarksEventsService.registerInternalCreate();

            return from(this.bookmarksApiService.updateBookmark({ bookmarkId, title, url })).pipe(
              map(() => BookmarksActions.updateBookmarkSuccess({ bookmark: { id: bookmarkId, changes } })),
              catchError(error => {
                this.bookmarksEventsService.cancelInternalCreate();
                this.toastService.danger({ message: this.t("ERROR.BOOKMARK.MOVE_FAILED") });
                console.error("Error updating bookmark:", error);
                return of(BookmarksActions.updateBookmarkFailure({ error: error.message }));
              }),
            );
          }),
          catchError(error => {
            this.toastService.danger({ message: this.t("ERROR.BOOKMARK.SETTINGS_SAVE_FAILED") });
            console.error("Error updating bookmark:", error);
            return of(BookmarksActions.updateBookmarkFailure({ error: error.message }));
          }),
        );
      }),
    ),
  );

  public moveBookmark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookmarksActions.moveBookmark),
      concatMap(({ bookmarkId, oldGroupId, newGroupId, fromIndex, toIndex }) => {
        this.bookmarksEventsService.registerInternalCreate();
        return from(
          this.bookmarksApiService.moveBookmark({ bookmarkId, oldGroupId, newGroupId, fromIndex, toIndex }),
        ).pipe(
          concatMap(() => {
            const result: EntityNodes = { bookmarksNode: [], groupsNode: [], columnsNode: [], pagesNode: [] };
            if (oldGroupId === newGroupId) {
              return from(this.bookmarksApiService.getTreeNode({ id: newGroupId })).pipe(
                retry({ count: 2, delay: 300 }),
                map(newParent => {
                  mapNodeToEntities({ node: newParent, expectedType: "group", result });
                  return BookmarksActions.moveBookmarkSuccess({
                    updatedBookmarks: result.bookmarksNode.map(b => ({ id: b.id, changes: b })),
                    updatedGroups: result.groupsNode.map(g => ({ id: g.id, changes: g })),
                  });
                }),
                catchError(error => {
                  this.toastService.warning({ message: this.t("ERROR.BOOKMARK.MOVE_SYNC_FAILED"), duration: 0 });
                  console.warn("Store may be out of sync with browser bookmarks:", error);
                  return of(BookmarksActions.bookmarksSyncFailure({ error: error.message }));
                }),
              );
            }
            return forkJoin({
              oldGroupNodes: this.bookmarksApiService.getTreeNode({ id: oldGroupId }),
              newGroupNodes: this.bookmarksApiService.getTreeNode({ id: newGroupId }),
            }).pipe(
              retry({ count: 2, delay: 300 }),
              map(({ oldGroupNodes, newGroupNodes }) => {
                mapNodeToEntities({ node: oldGroupNodes, expectedType: "group", result });
                mapNodeToEntities({ node: newGroupNodes, expectedType: "group", result });

                return BookmarksActions.moveBookmarkSuccess({
                  updatedBookmarks: uniqueId(result.bookmarksNode).map(b => ({ id: b.id, changes: b })),
                  updatedGroups: uniqueId(result.groupsNode).map(g => ({ id: g.id, changes: g })),
                });
              }),
              catchError(error => {
                this.toastService.warning({ message: this.t("ERROR.BOOKMARK.MOVE_SYNC_FAILED"), duration: 0 });
                console.warn("Store may be out of sync with browser bookmarks:", error);
                return of(BookmarksActions.bookmarksSyncFailure({ error: error.message }));
              }),
            );
          }),
          catchError(error => {
            this.bookmarksEventsService.cancelInternalCreate();
            this.toastService.danger({ message: this.t("ERROR.BOOKMARK.MOVE_FAILED") });
            console.error("Error moving bookmark:", error);
            return of(BookmarksActions.moveBookmarkFailure({ error: error.message }));
          }),
        );
      }),
    ),
  );

  public removeBookmark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookmarksActions.removeBookmark),
      concatMap(({ bookmarkId, groupId }) => {
        this.bookmarksEventsService.registerInternalCreate();
        return from(this.bookmarksApiService.removeBookmark({ bookmarkId })).pipe(
          concatMap(() =>
            from(this.bookmarksApiService.getTreeNode({ id: groupId })).pipe(
              retry({ count: 2, delay: 300 }),
              map(groupNode => {
                const result: EntityNodes = { bookmarksNode: [], groupsNode: [], columnsNode: [], pagesNode: [] };
                mapNodeToEntities({ node: groupNode, expectedType: "group", result });
                return BookmarksActions.removeBookmarkSuccess({
                  removedBookmarkId: bookmarkId,
                  updatedGroups: result.groupsNode.map(g => ({ id: g.id, changes: g })),
                  bookmarkSiblings: result.bookmarksNode.map(b => ({ id: b.id, changes: b })),
                });
              }),
              catchError(error => {
                this.toastService.warning({ message: this.t("ERROR.BOOKMARK.REMOVE_SYNC_FAILED"), duration: 0 });
                console.error("Store may be out of sync with browser bookmarks:", error);
                return of(BookmarksActions.bookmarksSyncFailure({ error: error.message }));
              }),
            ),
          ),
          catchError(error => {
            this.bookmarksEventsService.cancelInternalCreate();
            this.toastService.danger({ message: this.t("ERROR.BOOKMARK.REMOVE_FAILED") });
            console.error("Error removing bookmark:", error);
            return of(BookmarksActions.removeBookmarkFailure({ error: error.message }));
          }),
        );
      }),
    ),
  );

  public removeBookmarkSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(BookmarksActions.removeBookmarkSuccess),
        concatMap(action =>
          from(this.storageService.removeBookmarkOverride({ bookmarkId: action.removedBookmarkId })).pipe(
            catchError(error => {
              this.toastService.warning({ message: this.t("ERROR.BOOKMARK.SETTINGS_REMOVE_FAILED") });
              console.warn("Failed to remove bookmark settings override:", error);
              return EMPTY;
            }),
          ),
        ),
      ),
    { dispatch: false },
  );
}
