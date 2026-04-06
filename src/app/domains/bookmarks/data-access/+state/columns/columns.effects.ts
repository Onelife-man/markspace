import { BookmarksApiService } from "../../bookmarks-api.service";
import { ColumnsActions } from "./columns.actions";
import { inject, Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, concatMap, from, map, of } from "rxjs";

@Injectable()
export class ColumnsEffects {
  private readonly actions$ = inject(Actions);
  private readonly bookmarksApiService = inject(BookmarksApiService);

  public moveColumn$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ColumnsActions.moveColumn),
      concatMap(({ columnId, parentId, fromIndex, toIndex }) =>
        from(this.bookmarksApiService.moveColumn({ columnId, parentId, fromIndex, toIndex })).pipe(
          map(() => ColumnsActions.moveColumnSuccess({ columnId, parentId, fromIndex, toIndex })),
          catchError(error => of(ColumnsActions.moveColumnFailure({ error: error.message }))),
        ),
      ),
    ),
  );
}
