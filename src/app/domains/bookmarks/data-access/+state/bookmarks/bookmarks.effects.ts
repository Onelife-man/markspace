import { BookmarksApiService } from "../../bookmarks-api.service";
import { BookmarksActions } from "./bookmarks.actions";
import { inject, Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { switchMap, of, scheduled, asyncScheduler } from "rxjs";
import { map, catchError } from "rxjs/operators";

@Injectable()
export class BookmarksEffects {
  private readonly actions$ = inject(Actions);
  private readonly bookmarksApiService = inject(BookmarksApiService);

  public addBookmark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookmarksActions.addBookmark),
      switchMap(action => {
        const { title, url, parentId } = action;
        return scheduled(this.bookmarksApiService.addBookmark({ title, url, parentId }), asyncScheduler).pipe(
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
      switchMap(action => {
        const id = action.bookmarkId;
        const { title, url } = action.update;
        return scheduled(this.bookmarksApiService.updateBookmark({ id, title, url }), asyncScheduler).pipe(
          map(() => BookmarksActions.updateBookmarkSuccess({ bookmark: { id: id, changes: action.update } })),
          catchError(error => of(BookmarksActions.updateBookmarkFailure({ error: error.message }))),
        );
      }),
    ),
  );

  public deleteBookmark$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookmarksActions.deleteBookmark),
      switchMap(action => {
        return scheduled(this.bookmarksApiService.deleteBookmark({ id: action.id }), asyncScheduler).pipe(
          map(() => BookmarksActions.deleteBookmarkSuccess({ id: action.id })),
          catchError(error => of(BookmarksActions.deleteBookmarkFailure({ error: error.message }))),
        );
      }),
    ),
  );
}
