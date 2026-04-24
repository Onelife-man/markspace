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
        const { title, url, parentId } = action;
        return from(this.bookmarksApiService.addBookmark({ title, url, parentId })).pipe(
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
      concatMap(action => {
        const id = action.bookmarkId;
        const { title, url } = action.update;
        return from(this.bookmarksApiService.updateBookmark({ id, title, url })).pipe(
          map(() => BookmarksActions.updateBookmarkSuccess({ bookmark: { id: id, changes: action.update } })),
          catchError(error => of(BookmarksActions.updateBookmarkFailure({ error: error.message }))),
        );
      }),
    ),
  );

  public moveBookmark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookmarksActions.moveBookmark),
      concatMap(({ bookmarkId: id, oldParentId, newParentId, fromIndex, toIndex }) =>
        from(this.bookmarksApiService.moveBookmark({ id, oldParentId, newParentId, fromIndex, toIndex })).pipe(
          concatMap(() => {
            const parentIds = [...new Set([oldParentId, newParentId])];
            return forkJoin(parentIds.map(id => from(this.bookmarksApiService.getTreeNode({ id }))));
          }),
          map(parentNodes => {
            const getChildren = (node: browser.bookmarks.BookmarkTreeNode): SortableGroupChild[] =>
              (node.children ?? []).map(child => ({
                id: child.id,
                index: child.index!,
                type: child.url ? "bookmark" : "group",
              }));

            const oldParentNode = parentNodes.find(node => node.id === oldParentId)!;
            const newParentNode = parentNodes.find(node => node.id === newParentId) ?? oldParentNode;

            return BookmarksActions.moveBookmarkSuccess({
              bookmarkId: id,
              oldParentId,
              newParentId,
              oldParentChildren: getChildren(oldParentNode),
              newParentChildren: getChildren(newParentNode),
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
      concatMap(action => {
        return from(this.bookmarksApiService.removeBookmark({ id: action.id })).pipe(
          map(() => BookmarksActions.removeBookmarkSuccess({ id: action.id })),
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
          from(this.storageService.removeBookmarkOverride({ bookmarkId: action.id })).pipe(catchError(() => EMPTY)),
        ),
      ),
    { dispatch: false },
  );
}
