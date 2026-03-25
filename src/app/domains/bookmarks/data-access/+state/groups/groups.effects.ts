import { BookmarksApiService } from "../../bookmarks-api.service";
import { GroupsActions } from "./groups.actions";
import { inject, Injectable } from "@angular/core";
import { StorageService } from "@app/core/services/storage.service";
import { collectNestedIds, copyGroupAsync } from "@app/utils";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { of, catchError, map, concatMap, forkJoin, from, EMPTY } from "rxjs";

@Injectable()
export class GroupsEffects {
  private readonly actions$ = inject(Actions);
  private readonly bookmarksApiService = inject(BookmarksApiService);
  private readonly storageService = inject(StorageService);

  public addGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GroupsActions.addGroup),
      concatMap(action => {
        const { title, parentId } = action;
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
                childIds:
                  group.children?.map(child => ({ id: child.id, type: child.url ? "bookmark" : "group" })) || [],
                ...settings,
              },
            }),
          ),
          catchError(error => of(GroupsActions.addGroupFailure({ error: error.message }))),
        );
      }),
    ),
  );

  public updateGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GroupsActions.updateGroup),
      concatMap(action => {
        const { groupId, update } = action;
        if (update.title !== undefined) {
          return forkJoin({
            group: this.bookmarksApiService.updateGroup({ id: groupId, title: update.title }),
            settings: this.storageService.updateGroupOverride({ groupId, settings: update }),
          }).pipe(
            map(() => GroupsActions.updateGroupSuccess({ group: { id: groupId, changes: update } })),
            catchError(error => of(GroupsActions.updateGroupFailure({ error: error.message }))),
          );
        } else {
          return from(this.storageService.updateGroupOverride({ groupId, settings: update })).pipe(
            map(() => GroupsActions.updateGroupSuccess({ group: { id: groupId, changes: update } })),
            catchError(error => of(GroupsActions.updateGroupFailure({ error: error.message }))),
          );
        }
      }),
    ),
  );

  public copyGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GroupsActions.copyGroup),
      concatMap(action =>
        forkJoin({
          sourceTree: from(this.bookmarksApiService.getTreeNode({ id: action.groupId })),
          groupsOverrides: from(this.storageService.getGroupsOverrides()),
          groupDefaultSettings: from(this.storageService.getDefaultGroupSettings()),
        }).pipe(
          concatMap(({ sourceTree, groupsOverrides, groupDefaultSettings }) =>
            from(
              copyGroupAsync({
                sourceNode: sourceTree,
                newParentId: action.newParentId,
                groupsOverrides,
                groupDefaultSettings,
                services: { bookmarksApiService: this.bookmarksApiService, storageService: this.storageService },
              }),
            ),
          ),
          map(({ group, nestedGroups, bookmarks }) =>
            GroupsActions.copyGroupSuccess({ group, nestedGroups, bookmarks }),
          ),
          catchError(error => of(GroupsActions.copyGroupFailure({ error: error.message }))),
        ),
      ),
    ),
  );

  public moveGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GroupsActions.moveGroup),
      concatMap(action => {
        const { groupId: id, oldParentId, newParentId: parentId, index } = action;
        return from(this.bookmarksApiService.moveGroup({ id, parentId, index })).pipe(
          map(() => GroupsActions.moveGroupSuccess({ group: { id, changes: { parentId, index } }, oldParentId })),
          catchError(error => of(GroupsActions.moveGroupFailure({ error: error.message }))),
        );
      }),
    ),
  );

  public deleteGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GroupsActions.deleteGroup),
      concatMap(action =>
        from(this.bookmarksApiService.getTreeNode({ id: action.id })).pipe(
          concatMap(tree => {
            const { nestedGroupIds, nestedBookmarkIds } = collectNestedIds({ node: tree });
            return from(this.bookmarksApiService.deleteGroup({ id: action.id })).pipe(
              map(() => GroupsActions.deleteGroupSuccess({ id: action.id, nestedGroupIds, nestedBookmarkIds })),
              catchError(error => of(GroupsActions.deleteGroupFailure({ error: error.message }))),
            );
          }),
          catchError(error => of(GroupsActions.deleteGroupFailure({ error: error.message }))),
        ),
      ),
    ),
  );

  public deleteGroupSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(GroupsActions.deleteGroupSuccess),
        concatMap(({ id, nestedGroupIds, nestedBookmarkIds }) =>
          from(
            this.storageService.deleteOverrides({ groupIds: [id, ...nestedGroupIds], bookmarkIds: nestedBookmarkIds }),
          ).pipe(catchError(() => EMPTY)),
        ),
      ),
    { dispatch: false },
  );
}
