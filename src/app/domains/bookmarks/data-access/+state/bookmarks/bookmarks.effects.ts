import { BookmarksApiService } from "../../bookmarks-api.service";
import { BookmarksActions } from "./bookmarks.actions";
import { inject, Injectable } from "@angular/core";
import { BookmarksEventsService } from "@app/core/services/bookmarks-events.service";
import { StorageService } from "@app/core/services/storage.service";
import type { SortableGroupChild } from "@app/types/sortable";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { concatMap, of, from, EMPTY, forkJoin } from "rxjs";
import { map, catchError } from "rxjs/operators";

@Injectable()
export class BookmarksEffects {
  private readonly actions$ = inject(Actions);
  private readonly bookmarksApiService = inject(BookmarksApiService);
  private readonly bookmarksEventsService = inject(BookmarksEventsService);
  private readonly storageService = inject(StorageService);

  public addBookmark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookmarksActions.addBookmark),
      concatMap(action => {
        this.bookmarksEventsService.registerInternalCreate();
        const { title, url, groupId, settings } = action;
        return forkJoin({
          bookmark: this.bookmarksApiService.addBookmark({ title, url, groupId }),
          defaultSettings: this.storageService.getDefaultBookmarkSettings(),
        }).pipe(
          map(({ bookmark, defaultSettings }) => {
            return BookmarksActions.addBookmarkSuccess({
              bookmark: {
                id: bookmark.id,
                title: bookmark.title,
                url: bookmark.url!,
                parentId: bookmark.parentId!,
                index: bookmark.index!,
                ...defaultSettings,
                ...settings,
              },
              settings: { ...defaultSettings, ...settings },
            });
          }),
          catchError(error => {
            this.bookmarksEventsService.cancelInternalCreate();
            return of(BookmarksActions.addBookmarkFailure({ error: error.message }));
          }),
        );
      }),
    ),
  );

  public addBookmarkSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(BookmarksActions.addBookmarkSuccess),
        concatMap(({ bookmark, settings }) =>
          from(this.storageService.updateBookmarkOverride({ bookmarkId: bookmark.id, settings })).pipe(
            catchError(() => EMPTY),
          ),
        ),
      ),
    { dispatch: false },
  );

  public updateBookmark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookmarksActions.updateBookmark),
      concatMap(({ bookmarkId, update }) => {
        this.bookmarksEventsService.registerInternalCreate();
        const { title, url } = update;
        return forkJoin({
          bookmark: this.bookmarksApiService.updateBookmark({ bookmarkId, title, url }),
          settings: this.storageService.updateBookmarkOverride({ bookmarkId, settings: update }),
        }).pipe(
          map(() => BookmarksActions.updateBookmarkSuccess({ bookmark: { id: bookmarkId, changes: update } })),
          catchError(error => {
            this.bookmarksEventsService.cancelInternalCreate();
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
            const parentIds = [...new Set([oldGroupId, newGroupId])];
            return forkJoin(parentIds.map(id => from(this.bookmarksApiService.getTreeNode({ id })))).pipe(
              map(parentNodes => {
                const getChildren = (node: browser.bookmarks.BookmarkTreeNode): SortableGroupChild[] =>
                  (node.children ?? []).map(child => ({
                    id: child.id,
                    index: child.index!,
                    type: child.url ? "bookmark" : "group",
                  }));

                const oldParentNode = parentNodes.find(node => node.id === oldGroupId)!;
                const newParentNode = parentNodes.find(node => node.id === newGroupId) ?? oldParentNode;

                return BookmarksActions.moveBookmarkSuccess({
                  bookmarkId,
                  oldGroupId,
                  newGroupId,
                  oldGroupChildren: getChildren(oldParentNode),
                  newGroupChildren: getChildren(newParentNode),
                });
              }),
              catchError(error => of(BookmarksActions.moveBookmarkFailure({ error: error.message }))),
            );
          }),
          catchError(error => {
            this.bookmarksEventsService.cancelInternalCreate();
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
          map(() => BookmarksActions.removeBookmarkSuccess({ bookmarkId, groupId })),
          catchError(error => {
            this.bookmarksEventsService.cancelInternalCreate();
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
          from(this.storageService.removeBookmarkOverride({ bookmarkId: action.bookmarkId })).pipe(
            catchError(() => EMPTY),
          ),
        ),
      ),
    { dispatch: false },
  );
}
