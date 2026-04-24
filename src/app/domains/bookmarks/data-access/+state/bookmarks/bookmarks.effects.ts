import { BookmarksApiService } from "../../bookmarks-api.service";
import { BookmarksActions } from "./bookmarks.actions";
import { inject, Injectable } from "@angular/core";
import { StorageService } from "@app/core/services/storage.service";
import type { SortableGroupChild } from "@app/types/sortable";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { concatMap, of, from, EMPTY, forkJoin } from "rxjs";
import { map, catchError } from "rxjs/operators";

@Injectable()
export class BookmarksEffects {
  private readonly actions$ = inject(Actions);
  private readonly bookmarksApiService = inject(BookmarksApiService);
  private readonly storageService = inject(StorageService);

  public addBookmark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookmarksActions.addBookmark),
      concatMap(action => {
        const { title, url, groupId } = action;
        return from(this.bookmarksApiService.addBookmark({ title, url, groupId })).pipe(
          map(result => {
            const { id, title, url, parentId, index } = result;
            return BookmarksActions.addBookmarkSuccess({
              bookmark: { id, title, url: url!, parentId: parentId!, index: index! },
            });
          }),
          catchError(error => of(BookmarksActions.addBookmarkFailure({ error: error.message }))),
        );
      }),
    ),
  );

  public updateBookmark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookmarksActions.updateBookmark),
      concatMap(({ bookmarkId, update }) => {
        const { title, url } = update;
        return from(this.bookmarksApiService.updateBookmark({ bookmarkId, title, url })).pipe(
          map(() => BookmarksActions.updateBookmarkSuccess({ bookmark: { id: bookmarkId, changes: update } })),
          catchError(error => of(BookmarksActions.updateBookmarkFailure({ error: error.message }))),
        );
      }),
    ),
  );

  public moveBookmark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookmarksActions.moveBookmark),
      concatMap(({ bookmarkId, oldGroupId, newGroupId, fromIndex, toIndex }) =>
        from(this.bookmarksApiService.moveBookmark({ bookmarkId, oldGroupId, newGroupId, fromIndex, toIndex })).pipe(
          concatMap(() => {
            const parentIds = [...new Set([oldGroupId, newGroupId])];
            return forkJoin(parentIds.map(id => from(this.bookmarksApiService.getTreeNode({ id }))));
          }),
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
        ),
      ),
    ),
  );

  public removeBookmark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookmarksActions.removeBookmark),
      concatMap(({ bookmarkId, groupId }) => {
        return from(this.bookmarksApiService.removeBookmark({ bookmarkId })).pipe(
          map(() => BookmarksActions.removeBookmarkSuccess({ bookmarkId, groupId })),
          catchError(error => of(BookmarksActions.removeBookmarkFailure({ error: error.message }))),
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
