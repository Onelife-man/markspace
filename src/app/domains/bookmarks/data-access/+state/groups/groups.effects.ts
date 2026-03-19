import { BookmarksApiService } from "../../bookmarks-api.service";
import { GroupsActions } from "./groups.actions";
import { inject, Injectable } from "@angular/core";
import { StorageService } from "@app/core/services/storage.service";
import type { Bookmark } from "@app/types/bookmarks";
import type { Group, GroupChild, GroupSettings } from "@app/types/groups";
import type { GroupsOverrideSettings } from "@app/types/settings";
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
          sourceTree: from(this.bookmarksApiService.getGroupTree({ id: action.groupId })),
          groupsOverrides: from(this.storageService.getGroupsOverrides()),
          defaultSettings: from(this.storageService.getDefaultGroupSettings()),
        }).pipe(
          concatMap(({ sourceTree, groupsOverrides, defaultSettings }) =>
            from(
              this.copyGroupTreeAsync({
                sourceNode: sourceTree,
                newParentId: action.newParentId,
                groupsOverrides,
                defaultSettings,
              }),
            ),
          ),
          map(({ groups, bookmarks }) =>
            GroupsActions.copyGroupSuccess({
              groups,
              bookmarks,
              newParentId: action.newParentId,
              rootGroupId: groups[0].id,
            }),
          ),
          catchError(error => of(GroupsActions.copyGroupFailure({ error: error.message }))),
        ),
      ),
    ),
  );

  private async copyGroupTreeAsync(payload: {
    sourceNode: browser.bookmarks.BookmarkTreeNode;
    newParentId: string;
    groupsOverrides: GroupsOverrideSettings;
    defaultSettings: GroupSettings;
  }): Promise<{ groups: Group[]; bookmarks: Bookmark[] }> {
    const { sourceNode, newParentId, groupsOverrides, defaultSettings } = payload;
    const newGroupNode = await this.bookmarksApiService.addGroup({ title: sourceNode.title, parentId: newParentId });
    const inheritedSettings: GroupSettings = { ...defaultSettings, ...groupsOverrides[sourceNode.id] };
    await this.storageService.updateGroupOverride({ groupId: newGroupNode.id, settings: inheritedSettings });

    const childIds: GroupChild[] = [];
    const nestedGroups: Group[] = [];
    const allBookmarks: Bookmark[] = [];
    for (const child of sourceNode.children ?? []) {
      if (child.url) {
        const newBookmark = await this.bookmarksApiService.addBookmark({
          title: child.title,
          url: child.url,
          parentId: newGroupNode.id,
        });
        allBookmarks.push({
          id: newBookmark.id,
          parentId: newBookmark.parentId!,
          index: newBookmark.index!,
          title: newBookmark.title!,
          url: newBookmark.url!,
        });
        childIds.push({ id: newBookmark.id, type: "bookmark" });
      } else {
        const result = await this.copyGroupTreeAsync({
          sourceNode: child,
          newParentId: newGroupNode.id,
          groupsOverrides,
          defaultSettings,
        });
        nestedGroups.push(...result.groups);
        allBookmarks.push(...result.bookmarks);
        childIds.push({ id: result.groups[0].id, type: "group" });
      }
    }

    const group: Group = {
      id: newGroupNode.id,
      parentId: newParentId,
      index: newGroupNode.index!,
      title: newGroupNode.title,
      childIds,
      ...inheritedSettings,
    };
    // Поточна група ЗАВЖДИ перша — важливо для rootGroupId
    return { groups: [group, ...nestedGroups], bookmarks: allBookmarks };
  }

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
        from(this.bookmarksApiService.deleteGroup({ id: action.id })).pipe(
          map(() => GroupsActions.deleteGroupSuccess({ id: action.id })),
          catchError(error => of(GroupsActions.deleteGroupFailure({ error: error.message }))),
        ),
      ),
    ),
  );

  public deleteGroupSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(GroupsActions.deleteGroupSuccess),
        concatMap(action =>
          from(this.storageService.deleteGroupOverride({ groupId: action.id })).pipe(catchError(() => EMPTY)),
        ),
      ),
    { dispatch: false },
  );
}
