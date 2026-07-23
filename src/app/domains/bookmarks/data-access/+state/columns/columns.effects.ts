import { BookmarksApiService } from "../../bookmarks-api.service";
import { ColumnsActions } from "./columns.actions";
import { inject, Injectable } from "@angular/core";
import { BookmarksEventsService } from "@app/core/services/bookmarks-events.service";
import { StorageService } from "@app/core/services/storage.service";
import type { EntityNodes, ID } from "@app/types/common.types";
import { mapNodeToEntities } from "@app/utils";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, concat, concatMap, defer, EMPTY, forkJoin, from, map, of } from "rxjs";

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
              map(pageNode => {
                const result: EntityNodes = { bookmarksNode: [], groupsNode: [], columnsNode: [], pagesNode: [] };
                mapNodeToEntities({ node: pageNode, expectedType: "page", result });
                const page = result.pagesNode[0];

                return ColumnsActions.moveColumnSuccess({
                  updatedPage: { id: page.id, changes: page },
                  updatedColumns: result.columnsNode.map(c => ({ id: c.id, changes: c })),
                });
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
      concatMap(action => {
        const { columnId, pageId } = action;
        return from(this.bookmarksApiService.getTreeNode({ id: columnId })).pipe(
          concatMap(columnNode => {
            const nodesForRemoval: EntityNodes = { bookmarksNode: [], groupsNode: [], columnsNode: [], pagesNode: [] };
            mapNodeToEntities({ node: columnNode, expectedType: "column", result: nodesForRemoval });
            const removedColumnId: ID = columnNode.id;
            const removedGroupIds: ID[] = nodesForRemoval.groupsNode.map(g => g.id);
            const removedBookmarkIds: ID[] = nodesForRemoval.bookmarksNode.map(b => b.id);

            this.bookmarksEventsService.registerInternalCreate();
            return from(this.bookmarksApiService.removeColumn({ columnId })).pipe(
              concatMap(() =>
                from(this.bookmarksApiService.getTreeNode({ id: pageId })).pipe(
                  map(pageNode => {
                    const updatedNodes: EntityNodes = {
                      bookmarksNode: [],
                      groupsNode: [],
                      columnsNode: [],
                      pagesNode: [],
                    };
                    mapNodeToEntities({ node: pageNode, expectedType: "page", result: updatedNodes });
                    const updatedPageNode = updatedNodes.pagesNode[0];
                    return ColumnsActions.removeColumnSuccess({
                      removedColumnId,
                      removedGroupIds,
                      removedBookmarkIds,
                      updatedPage: { id: updatedPageNode.id, changes: updatedPageNode },
                      updatedColumns: updatedNodes.columnsNode.map(c => ({ id: c.id, changes: c })),
                    });
                  }),
                  catchError(error => of(ColumnsActions.removeColumnFailure({ error: error.message }))),
                ),
              ),
              catchError(error => {
                this.bookmarksEventsService.cancelInternalCreate();
                return of(ColumnsActions.moveColumnFailure({ error: error.message }));
              }),
            );
          }),
          catchError(error => of(ColumnsActions.removeColumnFailure({ error: error.message }))),
        );
      }),
    ),
  );

  public removeColumnSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ColumnsActions.removeColumnSuccess),
        concatMap(({ removedColumnId, removedGroupIds, removedBookmarkIds }) =>
          from(
            this.storageService.removeOverrides({
              columnIds: [removedColumnId],
              groupIds: removedGroupIds,
              bookmarkIds: removedBookmarkIds,
            }),
          ).pipe(catchError(() => EMPTY)),
        ),
      ),
    { dispatch: false },
  );

  public removeLatestColumns$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ColumnsActions.removeLatestColumns),
      concatMap(({ pageId, count }) =>
        from(this.bookmarksApiService.getTreeNode({ id: pageId })).pipe(
          concatMap(pageNode => {
            const removedColumnNodes = pageNode.children?.slice(-count) ?? [];
            const firstColumnId = pageNode.children?.[0].id;
            if (removedColumnNodes.length === 0 || !firstColumnId) {
              return of(ColumnsActions.removeLatestColumnsFailure({ error: "No columns to remove" }));
            }

            const groupsToMove = removedColumnNodes.flatMap(c => c.children ?? []);

            const moveOperations$ = groupsToMove.map(group =>
              defer(() => {
                this.bookmarksEventsService.registerInternalCreate();
                return from(
                  this.bookmarksApiService.moveGroup({
                    groupId: group.id,
                    oldParentId: group.parentId!,
                    newParentId: firstColumnId,
                    fromIndex: group.index,
                    toIndex: undefined,
                  }),
                ).pipe(
                  catchError(error => {
                    this.bookmarksEventsService.cancelInternalCreate();
                    throw error;
                  }),
                );
              }),
            );

            const removeOperations$ = removedColumnNodes.map(column =>
              defer(() => {
                this.bookmarksEventsService.registerInternalCreate();
                return from(this.bookmarksApiService.removeColumn({ columnId: column.id })).pipe(
                  catchError(error => {
                    this.bookmarksEventsService.cancelInternalCreate();
                    throw error;
                  }),
                );
              }),
            );

            return concat(...moveOperations$, forkJoin(removeOperations$)).pipe(
              concatMap(() =>
                from(this.bookmarksApiService.getTreeNode({ id: pageId })).pipe(
                  map(pageNode => {
                    const updatedNodes: EntityNodes = {
                      bookmarksNode: [],
                      groupsNode: [],
                      columnsNode: [],
                      pagesNode: [],
                    };
                    mapNodeToEntities({ node: pageNode, expectedType: "page", result: updatedNodes });
                    const page = updatedNodes.pagesNode[0];

                    return ColumnsActions.removeLatestColumnsSuccess({
                      removedColumnIds: removedColumnNodes.map(c => c.id),
                      updatedPage: { id: page.id, changes: page },
                      updatedColumns: updatedNodes.columnsNode.map(c => ({ id: c.id, changes: c })),
                      updatedGroups: updatedNodes.groupsNode.map(g => ({ id: g.id, changes: g })),
                    });
                  }),
                  catchError(error => of(ColumnsActions.removeLatestColumnsFailure({ error: error.message }))),
                ),
              ),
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
        concatMap(({ removedColumnIds }) =>
          from(this.storageService.removeOverrides({ columnIds: removedColumnIds })).pipe(catchError(() => EMPTY)),
        ),
      ),
    { dispatch: false },
  );
}
