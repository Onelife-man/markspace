import { BookmarksApiService } from "../../bookmarks-api.service";
import { GroupsActions } from "./groups.actions";
import { inject, Injectable } from "@angular/core";
import { BookmarksEventsService } from "@app/core/services/bookmarks-events.service";
import { StorageService } from "@app/core/services/storage.service";
import type { SortableGroupChild } from "@app/types/sortable";
import { collectNestedIds, copyGroupAsync } from "@app/utils";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { of, catchError, map, concatMap, forkJoin, from, EMPTY } from "rxjs";

@Injectable()
export class GroupsEffects {
  private readonly actions$ = inject(Actions);
  private readonly bookmarksApiService = inject(BookmarksApiService);
  private readonly bookmarksEventsService = inject(BookmarksEventsService);
  private readonly storageService = inject(StorageService);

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
                childIds:
                  group.children?.map(child => ({ id: child.id, type: child.url ? "bookmark" : "group" })) || [],
                ...settings,
              },
            }),
          ),
          catchError(error => {
            this.bookmarksEventsService.cancelInternalCreate();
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
        if (update.title !== undefined) {
          this.bookmarksEventsService.registerInternalCreate();
          return forkJoin({
            group: this.bookmarksApiService.updateGroup({ groupId, title: update.title }),
            settings: this.storageService.updateGroupOverride({ groupId, settings: update }),
          }).pipe(
            map(() => GroupsActions.updateGroupSuccess({ group: { id: groupId, changes: update } })),
            catchError(error => {
              this.bookmarksEventsService.cancelInternalCreate();
              return of(GroupsActions.updateGroupFailure({ error: error.message }));
            }),
          );
        } else {
          return from(this.storageService.updateGroupOverride({ groupId, settings: update })).pipe(
            map(() => GroupsActions.updateGroupSuccess({ group: { id: groupId, changes: update } })),
            catchError(error => {
              this.bookmarksEventsService.cancelInternalCreate();
              return of(GroupsActions.updateGroupFailure({ error: error.message }));
            }),
          );
        }
      }),
    ),
  );

  public copyGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GroupsActions.copyGroup),
      concatMap(({ groupId, newParentId }) =>
        forkJoin({
          sourceTree: from(this.bookmarksApiService.getTreeNode({ id: groupId })),
          groupsOverrides: from(this.storageService.getGroupsOverrides()),
          groupDefaultSettings: from(this.storageService.getDefaultGroupSettings()),
        }).pipe(
          concatMap(({ sourceTree, groupsOverrides, groupDefaultSettings }) =>
            from(
              copyGroupAsync({
                sourceNode: sourceTree,
                newParentId,
                groupsOverrides,
                groupDefaultSettings,
                services: {
                  bookmarksApiService: this.bookmarksApiService,
                  storageService: this.storageService,
                  bookmarksEventService: this.bookmarksEventsService,
                },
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
      concatMap(({ groupId, oldParentId, newParentId, fromIndex, toIndex }) => {
        this.bookmarksEventsService.registerInternalCreate();
        return from(this.bookmarksApiService.moveGroup({ groupId, oldParentId, newParentId, fromIndex, toIndex })).pipe(
          concatMap(() => {
            const parentIds = [...new Set([oldParentId, newParentId])];
            return forkJoin(parentIds.map(id => from(this.bookmarksApiService.getTreeNode({ id })))).pipe(
              map(parentNodes => {
                const getChildren = (node: browser.bookmarks.BookmarkTreeNode): SortableGroupChild[] =>
                  (node.children ?? []).map(child => ({
                    id: child.id,
                    index: child.index!,
                    type: child.url ? "bookmark" : "group",
                  }));
                const oldNode = parentNodes.find(n => n.id === oldParentId)!;
                const newNode = parentNodes.find(n => n.id === newParentId) ?? oldNode;
                return GroupsActions.moveGroupSuccess({
                  groupId,
                  oldParentId,
                  newParentId,
                  oldParentChildren: getChildren(oldNode),
                  newParentChildren: getChildren(newNode),
                });
              }),
              catchError(error => of(GroupsActions.moveGroupFailure({ error: error.message }))),
            );
          }),
          catchError(error => {
            this.bookmarksEventsService.cancelInternalCreate();
            return of(GroupsActions.moveGroupFailure({ error: error.message }));
          }),
        );
      }),
    ),
  );

  public removeGroup$ = createEffect(() =>
    this.actions$.pipe(
      ofType(GroupsActions.removeGroup),
      concatMap(({ groupId, parentId }) =>
        from(this.bookmarksApiService.getTreeNode({ id: groupId })).pipe(
          concatMap(tree => {
            const { nestedGroupIds, nestedBookmarkIds } = collectNestedIds({ node: tree });
            this.bookmarksEventsService.registerInternalCreate();
            return from(this.bookmarksApiService.removeGroup({ groupId })).pipe(
              map(() => GroupsActions.removeGroupSuccess({ groupId, parentId, nestedGroupIds, nestedBookmarkIds })),
              catchError(error => {
                this.bookmarksEventsService.cancelInternalCreate();
                return of(GroupsActions.removeGroupFailure({ error: error.message }));
              }),
            );
          }),
          catchError(error => of(GroupsActions.removeGroupFailure({ error: error.message }))),
        ),
      ),
    ),
  );

  public removeGroupSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(GroupsActions.removeGroupSuccess),
        concatMap(({ groupId, nestedGroupIds, nestedBookmarkIds }) =>
          from(
            this.storageService.removeOverrides({
              groupIds: [groupId, ...nestedGroupIds],
              bookmarkIds: nestedBookmarkIds,
            }),
          ).pipe(catchError(() => EMPTY)),
        ),
      ),
    { dispatch: false },
  );
}
