import { BookmarksApiService } from "../../bookmarks-api.service";
import { BookmarksActions } from "./bookmarks.actions";
import { inject, Injectable } from "@angular/core";
import { BookmarksEventsService } from "@app/core/services/bookmarks-events.service";
import { StorageService } from "@app/core/services/storage.service";
import type { EntityNodes } from "@app/types/common.types";
import { mapNodeToEntities, uniqueId } from "@app/utils";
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
        return from(this.bookmarksApiService.addBookmark({ title, url, groupId })).pipe(
          concatMap(bookmark =>
            from(this.storageService.updateBookmarkOverride({ bookmarkId: bookmark.id, settings })).pipe(
              map(() => {
                return BookmarksActions.addBookmarkSuccess({
                  bookmark: {
                    id: bookmark.id,
                    title: bookmark.title,
                    url: bookmark.url!,
                    parentId: bookmark.parentId!,
                    index: bookmark.index!,
                    ...settings,
                  },
                });
              }),
              catchError(error => of(BookmarksActions.addBookmarkFailure({ error: error.message }))),
            ),
          ),
          catchError(error => {
            this.bookmarksEventsService.cancelInternalCreate();
            return of(BookmarksActions.addBookmarkFailure({ error: error.message }));
          }),
        );
      }),
    ),
  );

  public updateBookmark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookmarksActions.updateBookmark),
      concatMap(({ bookmarkId, update }) => {
        if (update.title || update.url) {
          this.bookmarksEventsService.registerInternalCreate();

          return forkJoin({
            bookmark: this.bookmarksApiService.updateBookmark({ bookmarkId, title: update.title, url: update.url }),
            settings: this.storageService.updateBookmarkOverride({ bookmarkId, settings: update }),
          }).pipe(
            map(() => BookmarksActions.updateBookmarkSuccess({ bookmark: { id: bookmarkId, changes: update } })),
            catchError(error => {
              this.bookmarksEventsService.cancelInternalCreate();
              return of(BookmarksActions.updateBookmarkFailure({ error: error.message }));
            }),
          );
        } else {
          return from(this.storageService.updateBookmarkOverride({ bookmarkId, settings: update })).pipe(
            map(() => BookmarksActions.updateBookmarkSuccess({ bookmark: { id: bookmarkId, changes: update } })),
            catchError(error => of(BookmarksActions.updateBookmarkFailure({ error: error.message }))),
          );
        }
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
                map(newParent => {
                  mapNodeToEntities({ node: newParent, expectedType: "group", result });
                  return BookmarksActions.moveBookmarkSuccess({
                    updatedBookmarks: result.bookmarksNode.map(b => ({ id: b.id, changes: b })),
                    updatedGroups: result.groupsNode.map(g => ({ id: g.id, changes: g })),
                  });
                }),
                catchError(error => of(BookmarksActions.moveBookmarkFailure({ error: error.message }))),
              );
            }
            return forkJoin({
              oldGroupNodes: this.bookmarksApiService.getTreeNode({ id: oldGroupId }),
              newGroupNodes: this.bookmarksApiService.getTreeNode({ id: newGroupId }),
            }).pipe(
              map(({ oldGroupNodes, newGroupNodes }) => {
                mapNodeToEntities({ node: oldGroupNodes, expectedType: "group", result });
                mapNodeToEntities({ node: newGroupNodes, expectedType: "group", result });

                return BookmarksActions.moveBookmarkSuccess({
                  updatedBookmarks: uniqueId(result.bookmarksNode).map(b => ({ id: b.id, changes: b })),
                  updatedGroups: uniqueId(result.groupsNode).map(g => ({ id: g.id, changes: g })),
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
          concatMap(() =>
            from(this.bookmarksApiService.getTreeNode({ id: groupId })).pipe(
              map(groupNode => {
                const result: EntityNodes = { bookmarksNode: [], groupsNode: [], columnsNode: [], pagesNode: [] };
                mapNodeToEntities({ node: groupNode, expectedType: "group", result });
                return BookmarksActions.removeBookmarkSuccess({
                  removedBookmarkId: bookmarkId,
                  updatedGroups: result.groupsNode.map(g => ({ id: g.id, changes: g })),
                  bookmarkSiblings: result.bookmarksNode.map(b => ({ id: b.id, changes: b })),
                });
              }),
            ),
          ),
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
          from(this.storageService.removeBookmarkOverride({ bookmarkId: action.removedBookmarkId })).pipe(
            catchError(() => EMPTY),
          ),
        ),
      ),
    { dispatch: false },
  );
}
