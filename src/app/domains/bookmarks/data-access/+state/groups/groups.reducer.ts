import { BookmarksActions } from "../bookmarks/bookmarks.actions";
import { PagesActions } from "../pages/pages.actions";
import { GroupsActions } from "./groups.actions";
import type { Group, GroupChild } from "@app/types/groups";
import { type EntityState, type EntityAdapter, createEntityAdapter, Dictionary, type Update } from "@ngrx/entity";
import { createFeature, createReducer, createSelector, on } from "@ngrx/store";

export const groupsFeatureKey = "groups";

export interface State extends EntityState<Group> {
  loading: boolean;
  loaded: boolean;
  error: string | null;
}

export const adapter: EntityAdapter<Group> = createEntityAdapter<Group>();

export const initialState: State = adapter.getInitialState({
  loading: false,
  loaded: false,
  error: null,
});

export const reducer = createReducer(
  initialState,
  on(GroupsActions.loadGroupsSuccess, (state, action) =>
    adapter.setAll(action.groups, { ...state, loading: false, loaded: true, error: null }),
  ),

  on(BookmarksActions.addBookmarkSuccess, (state, { bookmark }) => {
    const parentGroup = state.entities[bookmark.parentId];
    if (!parentGroup) {
      return state;
    }
    return adapter.updateOne(
      {
        id: bookmark.parentId,
        changes: { childIds: [...parentGroup.childIds, { id: bookmark.id, type: "bookmark" }] },
      },
      state,
    );
  }),

  on(BookmarksActions.moveBookmarkSuccess, (state, action) => {
    const movedBookmarkId = `${action.bookmark.id}`;
    const newParentId = action.bookmark.changes.parentId;
    if (!newParentId) {
      return state;
    }
    const oldParentGroup = state.entities[action.oldParentId];
    const newParentGroup = state.entities[newParentId];
    if (!oldParentGroup || !newParentGroup) {
      return state;
    }
    const oldParentGroupChildIds: GroupChild[] = oldParentGroup.childIds.filter(c => c.id !== movedBookmarkId);
    const newParentGroupChildIds: GroupChild[] = [
      ...newParentGroup.childIds,
      { id: movedBookmarkId, type: "bookmark" },
    ];
    return adapter.updateMany(
      [
        { id: oldParentGroup.id, changes: { childIds: oldParentGroupChildIds } },
        { id: newParentGroup.id, changes: { childIds: newParentGroupChildIds } },
      ],
      { ...state, loading: false },
    );
  }),

  on(GroupsActions.addGroup, state => ({ ...state, loading: true, error: null })),
  on(GroupsActions.addGroupSuccess, (state, { group }) => {
    const stateWithNewGroup = adapter.addOne(group, { ...state, loading: false });
    const parentGroup = stateWithNewGroup.entities[group.parentId];
    if (!parentGroup) {
      return stateWithNewGroup;
    }
    return adapter.updateOne(
      {
        id: group.parentId,
        changes: { childIds: [...parentGroup.childIds, { id: group.id, type: "group" }] },
      },
      stateWithNewGroup,
    );
  }),
  on(GroupsActions.addGroupFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(GroupsActions.updateGroup, state => ({ ...state, loading: true, error: null })),
  on(GroupsActions.updateGroupSuccess, (state, { group }) => adapter.updateOne(group, { ...state, loading: false })),
  on(GroupsActions.updateGroupFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(GroupsActions.copyGroup, state => ({ ...state, loading: true, error: null })),
  on(GroupsActions.copyGroupSuccess, (state, action) => {
    const { group, nestedGroups } = action;
    const stateWithCopiesGroups = adapter.addMany([group, ...nestedGroups], { ...state, loading: false });
    const parentGroup = stateWithCopiesGroups.entities[group.parentId];
    if (!parentGroup) {
      return stateWithCopiesGroups;
    }
    return adapter.updateOne(
      {
        id: group.parentId,
        changes: { childIds: [...parentGroup.childIds, { id: group.id, type: "group" }] },
      },
      stateWithCopiesGroups,
    );
  }),
  on(GroupsActions.copyGroupFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(GroupsActions.moveGroup, state => ({ ...state, loading: true, error: null })),
  on(GroupsActions.moveGroupSuccess, (state, action) => {
    const movedGroupId = `${action.group.id}`;
    const newParentId = action.group.changes.parentId;
    const oldParentGroup = state.entities[action.oldParentId];
    const newParentGroup = newParentId ? state.entities[newParentId] : null;
    const update: Update<Group>[] = [];
    if (newParentId) {
      update.push({ id: movedGroupId, changes: { parentId: newParentId } });
    }
    if (oldParentGroup) {
      update.push({
        id: oldParentGroup.id,
        changes: { childIds: oldParentGroup.childIds.filter(c => c.id !== movedGroupId) },
      });
    }
    if (newParentGroup) {
      update.push({
        id: newParentGroup.id,
        changes: { childIds: [...newParentGroup.childIds, { id: movedGroupId, type: "group" }] },
      });
    }
    if (update.length === 0) {
      return { ...state, loading: false };
    }
    return adapter.updateMany(update, { ...state, loading: false });
  }),
  on(GroupsActions.moveGroupFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(GroupsActions.deleteGroup, state => ({ ...state, loading: true, error: null })),
  on(GroupsActions.deleteGroupSuccess, (state, { id, nestedGroupIds }) =>
    adapter.removeMany([id, ...nestedGroupIds], { ...state, loading: false }),
  ),
  on(GroupsActions.deleteGroupFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(PagesActions.duplicatePageSuccess, (state, { groups }) => adapter.addMany(groups, state)),

  on(PagesActions.deletePageSuccess, (state, { nestedGroupIds }) => adapter.removeMany(nestedGroupIds, state)),
);

export const groupsFeature = createFeature({
  name: groupsFeatureKey,
  reducer,
  extraSelectors: ({ selectGroupsState, selectEntities }) => ({
    ...adapter.getSelectors(selectGroupsState),
    selectBookmarksCount: (id: string) =>
      createSelector(selectEntities, entities => {
        const group = entities[id];
        if (!group) {
          return 0;
        }
        return getChildrenCount(group, entities);
      }),
  }),
});

function getChildrenCount(group: Group, entities: Dictionary<Group>): number {
  let count = 0;
  for (const child of group.childIds) {
    if (child.type === "bookmark") {
      count++;
    } else if (child.type === "group") {
      const childGroup = entities[child.id];
      if (childGroup) {
        count += getChildrenCount(childGroup, entities);
      }
    }
  }
  return count;
}

export const fromGroups = {
  selectIds: groupsFeature.selectIds,
  selectEntities: groupsFeature.selectEntities,
  selectAll: groupsFeature.selectAll,
  selectTotal: groupsFeature.selectTotal,
  selectLoading: groupsFeature.selectLoading,
  selectLoaded: groupsFeature.selectLoaded,
  selectError: groupsFeature.selectError,
  selectBookmarksCount: groupsFeature.selectBookmarksCount,
};
