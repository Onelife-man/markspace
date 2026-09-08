import { BookmarksApiService } from "../../bookmarks-api.service";
import { BookmarksDeepCopyService } from "../../bookmarks-deep-copy.service";
import { GroupsActions } from "./groups.actions";
import { inject, Injectable } from "@angular/core";
import { BookmarksEventsService } from "@app/core/services/bookmarks-events.service";
import { StorageService } from "@app/core/services/storage.service";
import { ToastService } from "@app/core/services/toast.service";
import { fullGroupSettingsKeys, groupKeys } from "@app/keys/groups.keys";
import type { EntityNodes } from "@app/types/common.types";
import type { Group, GroupSettings } from "@app/types/groups.types";
import { mapNodeToEntities, uniqueId } from "@app/utils/bookmark-transformer.util";
import { pick } from "@app/utils/object.utils";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { TranslateService } from "@ngx-translate/core";
import { of, catchError, map, concatMap, forkJoin, from, EMPTY } from "rxjs";

@Injectable()
export class GroupsEffects {
  private readonly actions$ = inject(Actions);
  private readonly bookmarksApiService = inject(BookmarksApiService);
  private readonly bookmarksEventsService = inject(BookmarksEventsService);
  private readonly storageService = inject(StorageService);
  private readonly bookmarksDeepCopyService = inject(BookmarksDeepCopyService);
  private readonly toastService = inject(ToastService);
  private readonly translateService = inject(TranslateService);

  private readonly t = this.translateService.instant;

  public addGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GroupsActions.addGroup),
      concatMap(({ title, parentId }) => {
        this.bookmarksEventsService.registerInternalCreate();
        return forkJoin({
          group: this.bookmarksApiService.addGroup({ title, parentId }),
          settings: this.storageService.getDefaultGroupSettings(),
        }).pipe(
          map(({ group, settings }) =>
            GroupsActions.addGroupSuccess({
              group: {
                id: group.id,
                parentId: group.parentId!,
                index: group.index!,
                title: group.title!,
                childIds: [],
                ...settings,
              },
            }),
          ),
          catchError(error => {
            this.bookmarksEventsService.cancelInternalCreate();
            this.toastService.danger({ message: this.t("ERROR.GROUP.ADD_FAILED") });
            console.error("Error adding group:", error);
            return of(GroupsActions.addGroupFailure({ error: error.message }));
          }),
        );
      }),
    ),
  );

  public updateGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GroupsActions.updateGroup),
      concatMap(({ groupId, update }) => {
        const { title } = update;
        const settings: Partial<GroupSettings> = pick(update, fullGroupSettingsKeys);
        const changes: Partial<Group> = pick(update, groupKeys);

        return from(this.storageService.updateGroupOverride({ groupId, settings })).pipe(
          concatMap(() => {
            if (!title) {
              return of(GroupsActions.updateGroupSuccess({ group: { id: groupId, changes } }));
            }

            this.bookmarksEventsService.registerInternalCreate();
            return from(this.bookmarksApiService.updateGroup({ groupId, title })).pipe(
              map(() => GroupsActions.updateGroupSuccess({ group: { id: groupId, changes } })),
              catchError(error => {
                this.bookmarksEventsService.cancelInternalCreate();
                this.toastService.danger({ message: this.t("ERROR.GROUP.UPDATE_FAILED") });
                console.error("Error updating group:", error);
                return of(GroupsActions.updateGroupFailure({ error: error.message }));
              }),
            );
          }),
          catchError(error => {
            this.toastService.danger({ message: this.t("ERROR.GROUP.SETTINGS_SAVE_FAILED") });
            console.error("Error updating group:", error);
            return of(GroupsActions.updateGroupFailure({ error: error.message }));
          }),
        );
      }),
    ),
  );

  public copyGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GroupsActions.copyGroup),
      concatMap(({ groupId, newParentId }) =>
        forkJoin({
          sourceTree: from(this.bookmarksApiService.getTreeNode({ id: groupId })),
          globalSettings: from(this.storageService.getGlobalSettings()),
          overridesSettings: from(this.storageService.getOverridesSettings()),
        }).pipe(
          concatMap(({ sourceTree, globalSettings, overridesSettings }) =>
            from(
              this.bookmarksDeepCopyService.copyGroup({
                sourceNode: sourceTree,
                newParentId,
                globalSettings,
                overridesSettings,
              }),
            ),
          ),
          map(({ group, nestedGroups, bookmarks }) =>
            GroupsActions.copyGroupSuccess({ group, nestedGroups, bookmarks }),
          ),
          catchError(error => {
            this.toastService.danger({ message: this.t("ERROR.GROUP.COPY_FAILED") });
            console.error("Error copying group:", error);
            return of(GroupsActions.copyGroupFailure({ error: error.message }));
          }),
        ),
      ),
    ),
  );

  public moveGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GroupsActions.moveGroup),
      concatMap(({ groupId, oldParentId, newParentId, fromIndex, toIndex, oldParentType, newParentType }) => {
        this.bookmarksEventsService.registerInternalCreate();
        return from(this.bookmarksApiService.moveGroup({ groupId, oldParentId, newParentId, fromIndex, toIndex })).pipe(
          concatMap(() => {
            const result: EntityNodes = { bookmarksNode: [], groupsNode: [], columnsNode: [], pagesNode: [] };
            if (oldParentId === newParentId) {
              return from(this.bookmarksApiService.getTreeNode({ id: newParentId })).pipe(
                map(newParent => {
                  mapNodeToEntities({ node: newParent, expectedType: newParentType, result });
                  return GroupsActions.moveGroupSuccess({
                    updatedColumns: result.columnsNode.map(c => ({ id: c.id, changes: c })),
                    updatedGroups: result.groupsNode.map(g => ({ id: g.id, changes: g })),
                    updatedBookmarks: result.bookmarksNode.map(b => ({ id: b.id, changes: b })),
                  });
                }),
                catchError(error => {
                  this.toastService.warning({ message: this.t("ERROR.GROUP.MOVE_SYNC_FAILED") });
                  console.warn("Store may be out of sync with browser bookmarks:", error);
                  return of(GroupsActions.groupSyncFailure({ error: error.message }));
                }),
              );
            }

            return forkJoin({
              oldParent: from(this.bookmarksApiService.getTreeNode({ id: oldParentId })),
              newParent: from(this.bookmarksApiService.getTreeNode({ id: newParentId })),
            }).pipe(
              map(({ newParent, oldParent }) => {
                mapNodeToEntities({ node: newParent, expectedType: newParentType, result });
                mapNodeToEntities({ node: oldParent, expectedType: oldParentType, result });

                return GroupsActions.moveGroupSuccess({
                  updatedColumns: uniqueId(result.columnsNode).map(c => ({ id: c.id, changes: c })),
                  updatedGroups: uniqueId(result.groupsNode).map(g => ({ id: g.id, changes: g })),
                  updatedBookmarks: uniqueId(result.bookmarksNode).map(b => ({ id: b.id, changes: b })),
                });
              }),
              catchError(error => {
                this.toastService.warning({ message: this.t("ERROR.GROUP.MOVE_SYNC_FAILED") });
                console.warn("Store may be out of sync with browser bookmarks:", error);
                return of(GroupsActions.groupSyncFailure({ error: error.message }));
              }),
            );
          }),
          catchError(error => {
            this.bookmarksEventsService.cancelInternalCreate();
            this.toastService.danger({ message: this.t("ERROR.GROUP.MOVE_FAILED") });
            console.error("Error moving group:", error);
            return of(GroupsActions.moveGroupFailure({ error: error.message }));
          }),
        );
      }),
    ),
  );

  public removeGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GroupsActions.removeGroup),
      concatMap(action => {
        const { groupId, parentId, parentType } = action;
        return from(this.bookmarksApiService.getTreeNode({ id: groupId })).pipe(
          concatMap(groupNode => {
            const nodesForRemoval: EntityNodes = { bookmarksNode: [], groupsNode: [], columnsNode: [], pagesNode: [] };
            mapNodeToEntities({ node: groupNode, expectedType: "group", result: nodesForRemoval });
            const removedBookmarkIds = nodesForRemoval.bookmarksNode.map(b => b.id);
            const removedGroupIds = nodesForRemoval.groupsNode.map(g => g.id);

            this.bookmarksEventsService.registerInternalCreate();
            return from(this.bookmarksApiService.removeGroup({ groupId })).pipe(
              concatMap(() =>
                from(this.bookmarksApiService.getTreeNode({ id: parentId })).pipe(
                  map(parentNode => {
                    const updatedNodes: EntityNodes = {
                      bookmarksNode: [],
                      groupsNode: [],
                      columnsNode: [],
                      pagesNode: [],
                    };
                    mapNodeToEntities({ node: parentNode, expectedType: parentType, result: updatedNodes });
                    const updatedColumn = updatedNodes.columnsNode[0];

                    return GroupsActions.removeGroupSuccess({
                      removedBookmarkIds,
                      removedGroupIds,
                      updatedBookmarks: updatedNodes.bookmarksNode.map(b => ({ id: b.id, changes: b })),
                      updatedGroups: updatedNodes.groupsNode.map(g => ({ id: g.id, changes: g })),
                      updatedColumn: updatedColumn ? { id: updatedColumn.id, changes: updatedColumn } : undefined,
                    });
                  }),
                  catchError(error => {
                    this.toastService.warning({ message: this.t("ERROR.GROUP.REMOVE_SYNC_FAILED") });
                    console.warn("Store may be out of sync with browser bookmarks:", error);
                    return of(GroupsActions.groupSyncFailure({ error: error.message }));
                  }),
                ),
              ),
              catchError(error => {
                this.bookmarksEventsService.cancelInternalCreate();
                this.toastService.danger({ message: this.t("ERROR.GROUP.REMOVE_FAILED") });
                console.error("Error removing group:", error);
                return of(GroupsActions.removeGroupFailure({ error: error.message }));
              }),
            );
          }),
          catchError(error => {
            this.toastService.danger({ message: this.t("ERROR.GROUP.REMOVE_FAILED") });
            console.error("Error removing group:", error);
            return of(GroupsActions.removeGroupFailure({ error: error.message }));
          }),
        );
      }),
    ),
  );

  public removeGroupSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(GroupsActions.removeGroupSuccess),
        concatMap(({ removedBookmarkIds, removedGroupIds }) =>
          from(
            this.storageService.removeOverrides({
              groupIds: removedGroupIds,
              bookmarkIds: removedBookmarkIds,
            }),
          ).pipe(
            catchError(error => {
              this.toastService.warning({ message: this.t("ERROR.GROUP.SETTINGS_REMOVE_FAILED") });
              console.warn("Error removing group settings:", error);
              return EMPTY;
            }),
          ),
        ),
      ),
    { dispatch: false },
  );
}
