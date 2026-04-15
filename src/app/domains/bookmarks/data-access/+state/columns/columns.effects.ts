import { BookmarksApiService } from "../../bookmarks-api.service";
import { ColumnsActions } from "./columns.actions";
import { inject, Injectable } from "@angular/core";
import type { PageTreeChild } from "@app/types/sortable";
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
          concatMap(() => from(this.bookmarksApiService.getTreeNode({ id: parentId }))),
          map(parentNode => {
            const parentChildren: PageTreeChild[] = (parentNode.children ?? []).map(child => ({
              id: child.id,
              index: child.index!,
            }));
            return ColumnsActions.moveColumnSuccess({ columnId, parentId, parentChildren });
          }),
          catchError(error => of(ColumnsActions.moveColumnFailure({ error: error.message }))),
        ),
      ),
    ),
  );
}
