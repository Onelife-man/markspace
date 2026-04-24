import { BookmarksApiService } from "../../bookmarks-api.service";
import { PagesActions } from "./pages.actions";
import { inject, Injectable } from "@angular/core";
import { StorageService } from "@app/core/services/storage.service";
import type { Column } from "@app/types/columns";
import type { SortableColumnChild } from "@app/types/sortable";
import { clearLastPageIdIfCurrent, collectPageNestedIds, copyPageAsync } from "@app/utils";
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
          globalSettings: this.storageService.getGlobalSettings(),
        }).pipe(
          concatMap(({ page, globalSettings }) => {
            const columnRequests = Array.from({ length: globalSettings.pages.columnsCount }, () =>
              from(this.bookmarksApiService.addColumn({ parentId: page.id })),
            );
            return forkJoin(columnRequests).pipe(
              map(columnResults => {
                const columns: Column[] = columnResults.map(c => ({
                  id: c.id,
                  index: c.index!,
                  parentId: c.parentId!,
                  groupsIds: [],
                }));
                return PagesActions.addPageSuccess({
                  page: {
                    id: page.id,
                    index: page.index!,
                    parentId: page.parentId!,
                    title: page.title,
                    columnsIds: columns.map(c => c.id),
                    ...globalSettings.pages,
                  },
                  columns,
                });
              }),
              catchError(error => of(PagesActions.addPageFailure({ error: error.message }))),
            );
          }),
        );
      }),
    ),
  );

  public duplicatePage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PagesActions.duplicatePage),
      concatMap(action =>
        forkJoin({
          sourceTree: this.bookmarksApiService.getTreeNode({ id: action.pageId }),
          globalSettings: this.storageService.getGlobalSettings(),
          overridesSettings: this.storageService.getOverridesSettings(),
        }).pipe(
          concatMap(({ sourceTree, globalSettings, overridesSettings }) =>
            from(
              copyPageAsync({
                sourceNode: sourceTree,
                globalSettings,
                overridesSettings,
                services: { bookmarksApiService: this.bookmarksApiService, storageService: this.storageService },
              }),
            ),
          ),
          map(({ page, columns, groups, bookmarks }) => {
            console.log(page);
            return PagesActions.duplicatePageSuccess({ page, columns, groups, bookmarks });
          }),
          catchError(error => of(PagesActions.duplicatePageFailure({ error: error.message }))),
        ),
      ),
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
            settings: this.storageService.updatePageOverride({
              pageId,
              settings: { columnsCount: update.columnsCount },
            }),
          }).pipe(
            map(() => PagesActions.updatePageSuccess({ page: { id: pageId, changes: update } })),
            catchError(error => of(PagesActions.updatePageFailure({ error: error.message }))),
          );
        } else {
          return from(
            this.storageService.updatePageOverride({ pageId, settings: { columnsCount: update.columnsCount } }),
          ).pipe(
            map(() => PagesActions.updatePageSuccess({ page: { id: pageId, changes: update } })),
            catchError(error => of(PagesActions.updatePageFailure({ error: error.message }))),
          );
        }
      }),
    ),
  );

  public movePage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PagesActions.movePage),
      concatMap(({ pageId, fromIndex, toIndex }) =>
        from(this.bookmarksApiService.movePage({ pageId, fromIndex, toIndex })).pipe(
          concatMap(() => from(this.bookmarksApiService.getAppRoot())),
          map(root => {
            const parentChildren: SortableColumnChild[] = (root.children ?? []).map(child => ({
              id: child.id,
              index: child.index!,
            }));
            return PagesActions.movePageSuccess({ parentChildren });
          }),
          catchError(error => of(PagesActions.movePageFailure({ error: error.message }))),
        ),
      ),
    ),
  );

  public removePage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PagesActions.removePage),
      concatMap(action =>
        from(this.bookmarksApiService.getTreeNode({ id: action.id })).pipe(
          concatMap(treeNode => {
            const { nestedColumnIds, nestedBookmarkIds, nestedGroupIds } = collectPageNestedIds({ node: treeNode });
            return from(this.bookmarksApiService.removePage({ id: action.id })).pipe(
              map(() =>
                PagesActions.removePageSuccess({ id: action.id, nestedColumnIds, nestedGroupIds, nestedBookmarkIds }),
              ),
              catchError(error => of(PagesActions.removePageFailure({ error: error.message }))),
            );
          }),
        ),
      ),
    ),
  );

  public removePageSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(PagesActions.removePageSuccess),
        concatMap(action => {
          clearLastPageIdIfCurrent({ pageId: action.id });
          return from(
            this.storageService.removeOverrides({
              pageIds: [action.id],
              columnIds: action.nestedColumnIds,
              groupIds: action.nestedGroupIds,
              bookmarkIds: action.nestedBookmarkIds,
            }),
          ).pipe(catchError(() => EMPTY));
        }),
      ),
    {
      dispatch: false,
    },
  );
}
