import { BookmarksApiService } from "../../bookmarks-api.service";
import { ColumnsActions, type ReassignedGroup } from "./columns.actions";
import { inject, Injectable } from "@angular/core";
import { BookmarksEventsService } from "@app/core/services/bookmarks-events.service";
import { StorageService } from "@app/core/services/storage.service";
import type { SortableColumnChild } from "@app/types/sortable";
import { collectNestedIds } from "@app/utils";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, concatMap, EMPTY, forkJoin, from, map, of } from "rxjs";

@Injectable()
export class ColumnsEffects {
  private readonly actions$ = inject(Actions);
  private readonly bookmarksApiService = inject(BookmarksApiService);
  private readonly bookmarksEventsService = inject(BookmarksEventsService);
  private readonly storageService = inject(StorageService);

  public addColumn$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ColumnsActions.addColumn),
      concatMap(({ pageId }) => {
        this.bookmarksEventsService.registerInternalCreate();
        return from(this.bookmarksApiService.addColumn({ pageId })).pipe(
          map(column =>
            ColumnsActions.addColumnSuccess({
              column: {
                id: column.id,
                parentId: column.parentId!,
                index: column.index!,
                groupsIds: [],
              },
            }),
          ),
          catchError(error => {
            this.bookmarksEventsService.cancelInternalCreate();
            return of(ColumnsActions.addColumnFailure({ error: error.message }));
          }),
        );
      }),
    ),
  );

  public addColumns$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ColumnsActions.addColumns),
      concatMap(({ pageId, count }) => {
        const columnRequests = Array.from({ length: count }, () => {
          this.bookmarksEventsService.registerInternalCreate();
          return from(this.bookmarksApiService.addColumn({ pageId }));
        });
        return forkJoin(columnRequests).pipe(
          map(columnsNode =>
            ColumnsActions.addColumnsSuccess({
              columns: columnsNode.map(column => ({
                id: column.id,
                parentId: column.parentId!,
                index: column.index!,
                groupsIds: [],
              })),
            }),
          ),
          catchError(error => {
            Array.from({ length: count }).forEach(() => this.bookmarksEventsService.cancelInternalCreate());
            return of(ColumnsActions.addColumnsFailure({ error: error.message }));
          }),
        );
      }),
    ),
  );

  public moveColumn$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ColumnsActions.moveColumn),
      concatMap(({ columnId, pageId, fromIndex, toIndex }) => {
        this.bookmarksEventsService.registerInternalCreate();
        return from(this.bookmarksApiService.moveColumn({ columnId, pageId, fromIndex, toIndex })).pipe(
          concatMap(() =>
            from(this.bookmarksApiService.getTreeNode({ id: pageId })).pipe(
              map(parentNode => {
                const pageColumns: SortableColumnChild[] = (parentNode.children ?? []).map(child => ({
                  id: child.id,
                  index: child.index!,
                }));
                return ColumnsActions.moveColumnSuccess({ columnId, pageId, pageColumns });
              }),
              catchError(error => of(ColumnsActions.moveColumnFailure({ error: error.message }))),
            ),
          ),
          catchError(error => {
            this.bookmarksEventsService.cancelInternalCreate();
            return of(ColumnsActions.moveColumnFailure({ error: error.message }));
          }),
        );
      }),
    ),
  );

  public removeColumn$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ColumnsActions.removeColumn),
      concatMap(({ columnId, pageId }) => {
        this.bookmarksEventsService.registerInternalCreate();
        return from(this.bookmarksApiService.removeColumn({ columnId })).pipe(
          concatMap(() =>
            from(this.bookmarksApiService.getTreeNode({ id: pageId })).pipe(
              map(pageNode => {
                const pageColumns: SortableColumnChild[] = (pageNode.children ?? []).map(child => ({
                  id: child.id,
                  index: child.index!,
                }));
                const { nestedGroupIds, nestedBookmarkIds } = collectNestedIds({ node: pageNode });
                return ColumnsActions.removeColumnSuccess({
                  columnId,
                  pageId,
                  pageColumns,
                  nestedGroupIds,
                  nestedBookmarkIds,
                });
              }),
              catchError(error => of(ColumnsActions.removeColumnFailure({ error: error.message }))),
            ),
          ),
          catchError(error => {
            this.bookmarksEventsService.cancelInternalCreate();
            return of(ColumnsActions.removeColumnFailure({ error: error.message }));
          }),
        );
      }),
    ),
  );

  public removeColumnSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ColumnsActions.removeColumnSuccess),
        concatMap(({ columnId, nestedGroupIds, nestedBookmarkIds }) =>
          from(
            this.storageService.removeOverrides({
              columnIds: [columnId],
              groupIds: nestedGroupIds,
              bookmarkIds: nestedBookmarkIds,
            }),
          ).pipe(catchError(() => EMPTY)),
        ),
      ),
    { dispatch: false },
  );

  public removeLatestColumns$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ColumnsActions.removeLatestColumns),
      concatMap(({ count, pageId }) =>
        from(this.bookmarksApiService.getTreeNode({ id: pageId })).pipe(
          concatMap(pageNode => {
            const columnsNodes = pageNode.children || [];
            const deletedColumnsNodes = columnsNodes.splice(-count);
            const remainingColumnIds = columnsNodes.map(c => c.id);

            const moveRequests: ReturnType<typeof from<Promise<browser.bookmarks.BookmarkTreeNode>>>[] = [];
            let targetIndex = 0;
            const maxTargetIndex = remainingColumnIds.length - 1;

            for (const columnNode of deletedColumnsNodes) {
              for (const groupNode of columnNode.children ?? []) {
                moveRequests.push(
                  from(
                    this.bookmarksApiService.moveGroup({
                      groupId: groupNode.id,
                      oldParentId: groupNode.parentId!,
                      newParentId: remainingColumnIds[targetIndex],
                      fromIndex: groupNode.index,
                      toIndex: undefined,
                    }),
                  ),
                );
                this.bookmarksEventsService.registerInternalCreate();

                if (maxTargetIndex >= 0) {
                  targetIndex = targetIndex < maxTargetIndex ? targetIndex + 1 : 0;
                }
              }
            }

            const move$ = moveRequests.length > 0 ? forkJoin(moveRequests) : of([]);

            return move$.pipe(
              concatMap(() => {
                Array.from({ length: deletedColumnsNodes.length }).forEach(() =>
                  this.bookmarksEventsService.registerInternalCreate(),
                );
                return from(
                  this.bookmarksApiService.removeColumns({ columnIds: deletedColumnsNodes.map(c => c.id) }),
                ).pipe(
                  concatMap(() =>
                    from(this.bookmarksApiService.getTreeNode({ id: pageId })).pipe(
                      map(updatedPageNode => {
                        const reassignedGroups = new Map<string, ReassignedGroup[]>();
                        const columnsIds: string[] = [];

                        for (const columnNode of updatedPageNode.children ?? []) {
                          columnsIds.push(columnNode.id);
                          reassignedGroups.set(
                            columnNode.id,
                            (columnNode.children ?? []).map(groupNode => ({
                              id: groupNode.id,
                              index: groupNode.index!,
                              columnId: columnNode.id,
                            })),
                          );
                        }

                        return ColumnsActions.removeLatestColumnsSuccess({
                          reassignedGroups,
                          columnsIds,
                          deletedColumnsIds: deletedColumnsNodes.map(c => c.id),
                          pageId,
                        });
                      }),
                      catchError(error => of(ColumnsActions.removeLatestColumnsFailure({ error: error.message }))),
                    ),
                  ),
                  catchError(error => {
                    Array.from({ length: deletedColumnsNodes.length }).forEach(() =>
                      this.bookmarksEventsService.cancelInternalCreate(),
                    );
                    return of(ColumnsActions.removeLatestColumnsFailure({ error: error.message }));
                  }),
                );
              }),
              catchError(error => {
                moveRequests.forEach(() => this.bookmarksEventsService.cancelInternalCreate());
                return of(ColumnsActions.removeLatestColumnsFailure({ error: error.message }));
              }),
            );
          }),
          catchError(error => of(ColumnsActions.removeLatestColumnsFailure({ error: error.message }))),
        ),
      ),
    ),
  );

  public removeLatestColumnsSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ColumnsActions.removeLatestColumnsSuccess),
        concatMap(({ deletedColumnsIds }) =>
          from(this.storageService.removeOverrides({ columnIds: deletedColumnsIds })).pipe(catchError(() => EMPTY)),
        ),
      ),
    { dispatch: false },
  );
}
