import { BookmarksApiService } from "../../bookmarks-api.service";
import { BookmarksDeepCopyService } from "../../bookmarks-deep-copy.service";
import { PagesActions } from "./pages.actions";
import { inject, Injectable } from "@angular/core";
import { Router } from "@angular/router";
import { BookmarksEventsService } from "@app/core/services/bookmarks-events.service";
import { StorageService } from "@app/core/services/storage.service";
import { fullPageSettingsKeys } from "@app/keys/pages.keys";
import type { Column } from "@app/types/columns.types";
import type { EntityNodes } from "@app/types/common.types";
import type { PageSettings } from "@app/types/pages.types";
import { clearLastPageIdIfCurrent, mapNodeToEntities, pick } from "@app/utils";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, concatMap, defer, EMPTY, forkJoin, from, map, of } from "rxjs";

@Injectable()
export class PagesEffects {
  private readonly actions$ = inject(Actions);
  private readonly bookmarksApiService = inject(BookmarksApiService);
  private readonly bookmarksEventsService = inject(BookmarksEventsService);
  private readonly storageService = inject(StorageService);
  private readonly bookmarksDeepCopyService = inject(BookmarksDeepCopyService);
  private readonly router = inject(Router);

  public addPage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PagesActions.addPage),
      concatMap(({ title }) => {
        this.bookmarksEventsService.registerInternalCreate();
        return forkJoin({
          page: this.bookmarksApiService.addPage({ title }),
          globalSettings: this.storageService.getGlobalSettings(),
        }).pipe(
          concatMap(({ page, globalSettings }) => {
            const columnRequests = Array.from({ length: globalSettings.columnsCount }, () => {
              this.bookmarksEventsService.registerInternalCreate();
              return from(this.bookmarksApiService.addColumn({ pageId: page.id }));
            });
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
              catchError(error => {
                Array.from({ length: globalSettings.columnsCount }).forEach(() =>
                  this.bookmarksEventsService.cancelInternalCreate(),
                );
                return of(PagesActions.addPageFailure({ error: error.message }));
              }),
            );
          }),
          catchError(error => {
            this.bookmarksEventsService.cancelInternalCreate();
            return of(PagesActions.addPageFailure({ error: error.message }));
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
              this.bookmarksDeepCopyService.copyPage({
                sourceNode: sourceTree,
                globalSettings,
                overridesSettings,
              }),
            ).pipe(
              map(({ page, columns, groups, bookmarks }) => {
                return PagesActions.duplicatePageSuccess({ page, columns, groups, bookmarks });
              }),
              catchError(error => of(PagesActions.duplicatePageFailure({ error: error.message }))),
            ),
          ),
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
        const { title } = update;
        const settings: PageSettings = pick(update, fullPageSettingsKeys);

        return from(this.storageService.updatePageOverride({ pageId, settings })).pipe(
          concatMap(() => {
            if (!title) {
              return of(PagesActions.updatePageSuccess({ page: { id: pageId, changes: update } }));
            }

            this.bookmarksEventsService.registerInternalCreate();
            return from(this.bookmarksApiService.updatePage({ pageId, title })).pipe(
              map(() => PagesActions.updatePageSuccess({ page: { id: pageId, changes: update } })),
              catchError(error => {
                this.bookmarksEventsService.cancelInternalCreate();
                return of(PagesActions.updatePageFailure({ error: error.message }));
              }),
            );
          }),
          catchError(error => of(PagesActions.updatePageFailure({ error: error.message }))),
        );
      }),
    ),
  );

  public movePage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PagesActions.movePage),
      concatMap(({ pageId, fromIndex, toIndex }) => {
        this.bookmarksEventsService.registerInternalCreate();
        return from(this.bookmarksApiService.movePage({ pageId, fromIndex, toIndex })).pipe(
          concatMap(() =>
            from(this.bookmarksApiService.getAppRootTree()).pipe(
              map(root =>
                PagesActions.movePageSuccess({
                  updatedPages: (root.children || []).map(p => ({ id: p.id, changes: { index: p.index! } })),
                }),
              ),
              catchError(error => of(PagesActions.movePageFailure({ error: error.message }))),
            ),
          ),
          catchError(error => {
            this.bookmarksEventsService.cancelInternalCreate();
            return of(PagesActions.movePageFailure({ error: error.message }));
          }),
        );
      }),
    ),
  );

  public removePage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(PagesActions.removePage),
      concatMap(({ pageId }) =>
        from(this.bookmarksApiService.getTreeNode({ id: pageId })).pipe(
          concatMap(treeNode => {
            const result: EntityNodes = { pagesNode: [], columnsNode: [], groupsNode: [], bookmarksNode: [] };
            mapNodeToEntities({ node: treeNode, expectedType: "page", result });
            const nestedColumnIds = result.columnsNode.map(c => c.id);
            const nestedGroupIds = result.groupsNode.map(g => g.id);
            const nestedBookmarkIds = result.bookmarksNode.map(b => b.id);

            this.bookmarksEventsService.registerInternalCreate();
            return from(this.bookmarksApiService.removePage({ pageId })).pipe(
              map(() => PagesActions.removePageSuccess({ pageId, nestedColumnIds, nestedGroupIds, nestedBookmarkIds })),
              catchError(error => {
                this.bookmarksEventsService.cancelInternalCreate();
                return of(PagesActions.removePageFailure({ error: error.message }));
              }),
            );
          }),
          catchError(error => of(PagesActions.removePageFailure({ error: error.message }))),
        ),
      ),
    ),
  );

  public removePageSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(PagesActions.removePageSuccess),
        concatMap(({ pageId, nestedColumnIds, nestedGroupIds, nestedBookmarkIds }) => {
          clearLastPageIdIfCurrent({ pageId: pageId });

          const redirect$ = defer(() =>
            from(this.bookmarksApiService.getAppRootTree()).pipe(
              map(rootTree => {
                const firstPage = rootTree.children?.[0];
                if (firstPage) {
                  this.router.navigate([`/newtab/page/${firstPage.id}`]);
                } else {
                  this.router.navigate(["/newtab/welcome"]);
                }
              }),
              catchError(() => EMPTY),
            ),
          );

          const removedOverrides$ = defer(() =>
            from(
              this.storageService.removeOverrides({
                pageIds: [pageId],
                columnIds: nestedColumnIds,
                groupIds: nestedGroupIds,
                bookmarkIds: nestedBookmarkIds,
              }),
            ).pipe(catchError(() => EMPTY)),
          );

          return forkJoin([redirect$, removedOverrides$]);
        }),
      ),
    {
      dispatch: false,
    },
  );
}
