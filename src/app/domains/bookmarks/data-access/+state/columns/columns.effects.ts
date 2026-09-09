import { BookmarksApiService } from "../../bookmarks-api.service";
import { ColumnsActions } from "./columns.actions";
import { inject, Injectable } from "@angular/core";
import { BookmarksEventsService } from "@app/core/services/bookmarks-events.service";
import { StorageService } from "@app/core/services/storage.service";
import { ToastService } from "@app/core/services/toast.service";
import type { EntityNodes, ID } from "@app/types/common.types";
import { mapNodeToEntities } from "@app/utils/bookmark-transformer.util";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { TranslateService } from "@ngx-translate/core";
import { catchError, concat, concatMap, defer, EMPTY, forkJoin, from, map, of, range, toArray } from "rxjs";

@Injectable()
export class ColumnsEffects {
  private readonly actions$ = inject(Actions);
  private readonly bookmarksApiService = inject(BookmarksApiService);
  private readonly bookmarksEventsService = inject(BookmarksEventsService);
  private readonly storageService = inject(StorageService);
  private readonly toastService = inject(ToastService);
  private readonly translateService = inject(TranslateService);

  private readonly t = this.translateService.instant;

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
            this.toastService.danger({ message: this.t("ERROR.COLUMN.ADD_FAILED") });
            console.error("Error adding column:", error);
            return of(ColumnsActions.addColumnFailure({ error: error.message }));
          }),
        );
      }),
    ),
  );

  public addColumns$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ColumnsActions.addColumns),
      concatMap(({ pageId, count }) =>
        range(0, count).pipe(
          concatMap(() => {
            this.bookmarksEventsService.registerInternalCreate();
            return from(this.bookmarksApiService.addColumn({ pageId }));
          }),
          toArray(),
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
            this.bookmarksEventsService.cancelInternalCreate();
            this.toastService.danger({ message: this.t("ERROR.COLUMN.ADD_FAILED") });
            console.error("Error adding columns:", error);
            return of(ColumnsActions.addColumnsFailure({ error: error.message }));
          }),
        ),
      ),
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
              catchError(error => {
                this.toastService.warning({ message: this.t("ERROR.COLUMN.MOVE_SYNC_FAILED"), duration: 0 });
                console.error("Store may be out of sync with browser bookmarks:", error);
                return of(ColumnsActions.moveColumnFailure({ error: error.message }));
              }),
            ),
          ),
          catchError(error => {
            this.bookmarksEventsService.cancelInternalCreate();
            this.toastService.danger({ message: this.t("ERROR.COLUMN.MOVE_FAILED") });
            console.error("Error moving column:", error);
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
                  catchError(error => {
                    this.toastService.warning({ message: this.t("ERROR.COLUMN.REMOVE_SYNC_FAILED"), duration: 0 });
                    console.warn("Store may be out of sync with browser bookmarks:", error);
                    return of(ColumnsActions.removeColumnFailure({ error: error.message }));
                  }),
                ),
              ),
              catchError(error => {
                this.bookmarksEventsService.cancelInternalCreate();
                this.toastService.danger({ message: this.t("ERROR.COLUMN.REMOVE_FAILED") });
                console.error("Error removing column:", error);
                return of(ColumnsActions.moveColumnFailure({ error: error.message }));
              }),
            );
          }),
          catchError(error => {
            this.toastService.danger({ message: this.t("ERROR.COLUMN.REMOVE_FAILED") });
            console.error("Error removing column:", error);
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
        concatMap(({ removedColumnId, removedGroupIds, removedBookmarkIds }) =>
          from(
            this.storageService.removeOverrides({
              columnIds: [removedColumnId],
              groupIds: removedGroupIds,
              bookmarkIds: removedBookmarkIds,
            }),
          ).pipe(
            catchError(error => {
              this.toastService.warning({ message: this.t("ERROR.OVERRIDE.SETTINGS_REMOVE_FAILED") });
              console.warn("Error removing column settings:", error);
              return EMPTY;
            }),
          ),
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
                    this.toastService.danger({ message: this.t("ERROR.GROUP.MOVE_FAILED") });
                    console.error("Error moving group:", error);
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
                  catchError(error => {
                    this.toastService.warning({ message: this.t("ERROR.COLUMN.REMOVE_SYNC_FAILED"), duration: 0 });
                    console.warn("Store may be out of sync with browser bookmarks:", error);
                    return of(ColumnsActions.removeLatestColumnsFailure({ error: error.message }));
                  }),
                ),
              ),
            );
          }),
          catchError(error => {
            this.toastService.danger({ message: this.t("ERROR.COLUMN.REMOVE_FAILED") });
            console.error("Error removing columns:", error);
            return of(ColumnsActions.removeLatestColumnsFailure({ error: error.message }));
          }),
        ),
      ),
    ),
  );

  public removeLatestColumnsSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(ColumnsActions.removeLatestColumnsSuccess),
        concatMap(({ removedColumnIds }) =>
          from(this.storageService.removeOverrides({ columnIds: removedColumnIds })).pipe(
            catchError(error => {
              this.toastService.warning({ message: this.t("ERROR.OVERRIDE.SETTINGS_REMOVE_FAILED") });
              console.warn("Error removing column settings:", error);
              return EMPTY;
            }),
          ),
        ),
      ),
    { dispatch: false },
  );
}
