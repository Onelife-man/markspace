import { BookmarksApiService } from "../../bookmarks-api.service";
import { ColumnsActions, type ReassignedGroup } from "./columns.actions";
import { inject, Injectable } from "@angular/core";
import type { SortableColumnChild } from "@app/types/sortable";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, concatMap, forkJoin, from, map, of } from "rxjs";

@Injectable()
export class ColumnsEffects {
  private readonly actions$ = inject(Actions);
  private readonly bookmarksApiService = inject(BookmarksApiService);

  public addColumn$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ColumnsActions.addColumn),
      concatMap(({ pageId }) =>
        from(this.bookmarksApiService.addColumn({ parentId: pageId })).pipe(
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
          catchError(error => of(ColumnsActions.addColumnFailure({ error: error.message }))),
        ),
      ),
    ),
  );

  public addColumns$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ColumnsActions.addColumns),
      concatMap(({ pageId, count }) => {
        const columnRequests = Array.from({ length: count }, () =>
          from(this.bookmarksApiService.addColumn({ parentId: pageId })),
        );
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
          catchError(error => of(ColumnsActions.addColumnsFailure({ error: error.message }))),
        );
      }),
    ),
  );

  public moveColumn$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ColumnsActions.moveColumn),
      concatMap(({ columnId, parentId, fromIndex, toIndex }) =>
        from(this.bookmarksApiService.moveColumn({ columnId, parentId, fromIndex, toIndex })).pipe(
          concatMap(() => from(this.bookmarksApiService.getTreeNode({ id: parentId }))),
          map(parentNode => {
            const parentChildren: SortableColumnChild[] = (parentNode.children ?? []).map(child => ({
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

  public removeColumn$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ColumnsActions.removeColumn),
      concatMap(({ columnId, pageId }) =>
        from(this.bookmarksApiService.removeColumn({ id: columnId })).pipe(
          concatMap(() =>
            from(this.bookmarksApiService.getTreeNode({ id: pageId })).pipe(
              map(pageNode => {
                const parentChildren: SortableColumnChild[] = (pageNode.children ?? []).map(child => ({
                  id: child.id,
                  index: child.index!,
                }));
                return ColumnsActions.removeColumnSuccess({ columnId, pageId, parentChildren });
              }),
              catchError(error => of(ColumnsActions.removeColumnFailure({ error: error.message }))),
            ),
          ),
        ),
      ),
    ),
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

            const moveRequests: ReturnType<typeof from>[] = [];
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

                if (maxTargetIndex >= 0) {
                  targetIndex = targetIndex < maxTargetIndex ? targetIndex + 1 : 0;
                }
              }
            }

            const move$ = moveRequests.length > 0 ? forkJoin(moveRequests) : of([]);

            return move$.pipe(
              concatMap(() =>
                from(this.bookmarksApiService.removeColumns({ ids: deletedColumnsNodes.map(c => c.id) })).pipe(
                  concatMap(() =>
                    from(this.bookmarksApiService.getTreeNode({ id: pageId })).pipe(
                      map(updatedPageNode => {
                        const columns = new Map<string, ReassignedGroup[]>();
                        const columnsIds: string[] = [];

                        for (const columnNode of updatedPageNode.children ?? []) {
                          columnsIds.push(columnNode.id);
                          columns.set(
                            columnNode.id,
                            (columnNode.children ?? []).map(groupNode => ({
                              id: groupNode.id,
                              index: groupNode.index!,
                              columnId: columnNode.id,
                            })),
                          );
                        }

                        return ColumnsActions.removeLatestColumnsSuccess({
                          columns,
                          columnsIds,
                          deletedColumnsIds: deletedColumnsNodes.map(c => c.id),
                          pageId,
                        });
                      }),
                      catchError(error => of(ColumnsActions.removeLatestColumnsFailure({ error: error.message }))),
                    ),
                  ),
                ),
              ),
            );
          }),
        ),
      ),
    ),
  );
}
