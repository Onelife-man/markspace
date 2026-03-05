import { BookmarksApiService } from "../../bookmarks-api.service";
import { PagesActions } from "./pages.actions";
import { inject, Injectable } from "@angular/core";
import { StorageService } from "@app/core/services/storage.service";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, concatMap, EMPTY, forkJoin, from, map, of } from "rxjs";

@Injectable()
export class PagesEffects {
  private readonly actions$ = inject(Actions);
  private readonly bookmarksApiService = inject(BookmarksApiService);
  private readonly storageService = inject(StorageService);

  public addPage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PagesActions.addPage),
      concatMap(action => {
        const { title } = action;
        return forkJoin({
          page: this.bookmarksApiService.addPage({ title }),
          settings: this.storageService.getDefaultPageSettings(),
        }).pipe(
          map(({ page, settings }) =>
            PagesActions.addPageSuccess({
              page: {
                id: page.id,
                index: page.index!,
                parentId: page.parentId!,
                title: page.title,
                columnsIds: page.children?.map(child => child.id) || [],
                ...settings,
              },
            }),
          ),
          catchError(error => of(PagesActions.addPageFailure({ error: error.message }))),
        );
      }),
    ),
  );

  public updatePage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PagesActions.updatePage),
      concatMap(action => {
        const { pageId, update } = action;
        if (update.title) {
          return forkJoin({
            page: this.bookmarksApiService.updatePage({ id: pageId, title: update.title }),
            settings: this.storageService.updatePageOverride({ pageId, settings: update }),
          }).pipe(
            map(() => PagesActions.updatePageSuccess({ page: { id: pageId, changes: update } })),
            catchError(error => of(PagesActions.updatePageFailure({ error: error.message }))),
          );
        } else {
          return from(this.storageService.updatePageOverride({ pageId, settings: update })).pipe(
            map(() => PagesActions.updatePageSuccess({ page: { id: pageId, changes: update } })),
            catchError(error => of(PagesActions.updatePageFailure({ error: error.message }))),
          );
        }
      }),
    ),
  );

  public deletePage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PagesActions.deletePage),
      concatMap(action =>
        from(this.bookmarksApiService.deletePage({ id: action.id })).pipe(
          map(() => PagesActions.deletePageSuccess({ id: action.id })),
          catchError(error => of(PagesActions.deletePageFailure({ error: error.message }))),
        ),
      ),
    ),
  );

  public deletePageSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(PagesActions.deletePageSuccess),
        concatMap(action =>
          from(this.storageService.deletePageOverride({ pageId: action.id })).pipe(catchError(() => EMPTY)),
        ),
      ),
    {
      dispatch: false,
    },
  );
}
