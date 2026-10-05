import { BookmarksActions } from "../bookmarks/bookmarks.actions";
import { ColumnsActions } from "../columns/columns.actions";
import { PagesActions } from "../pages/pages.actions";
import { GroupsActions } from "./groups.actions";
import type { Group } from "@app/types/groups.types";
import { type EntityState, type EntityAdapter, createEntityAdapter, type Dictionary } from "@ngrx/entity";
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

  on(BookmarksActions.addBookmarkSuccess, BookmarksActions.copyBookmarkSuccess, (state, { bookmark }) => {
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

  on(BookmarksActions.addBookmarksSuccess, (state, { bookmarks }) => {
    const parentGroup = state.entities[bookmarks[0].parentId];
    if (!parentGroup) {
      return state;
    }
    return adapter.updateOne(
      {
        id: parentGroup.id,
        changes: {
          childIds: [...parentGroup.childIds, ...bookmarks.map(b => ({ id: b.id, type: "bookmark" as const }))],
        },
      },
      state,
    );
  }),

  on(BookmarksActions.moveBookmarkSuccess, (state, action) => adapter.updateMany(action.updatedGroups, state)),

  on(BookmarksActions.removeBookmarkSuccess, (state, action) => adapter.updateMany(action.updatedGroups, state)),

  on(GroupsActions.loadGroupsSuccess, (state, action) =>
    adapter.setAll(action.groups, { ...state, loading: false, loaded: true, error: null }),
  ),

  on(
    GroupsActions.addGroup,
    GroupsActions.updateGroup,
    GroupsActions.copyGroup,
    GroupsActions.moveGroup,
    GroupsActions.removeGroup,
    state => ({ ...state, loading: true, error: null }),
  ),

  on(
    GroupsActions.addGroupFailure,
    GroupsActions.updateGroupFailure,
    GroupsActions.copyGroupFailure,
    GroupsActions.moveGroupFailure,
    GroupsActions.removeGroupFailure,
    (state, { error }) => ({ ...state, loading: false, error }),
  ),

  on(GroupsActions.groupSyncFailure, (state, { error }) => ({ ...state, loading: false, error })),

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

  on(GroupsActions.updateGroupSuccess, (state, { group }) => adapter.updateOne(group, { ...state, loading: false })),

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

  on(GroupsActions.moveGroupSuccess, (state, action) => adapter.updateMany(action.updatedGroups, state)),

  on(GroupsActions.removeGroupSuccess, (state, action) => {
    const { removedGroupIds, updatedGroups } = action;
    const stateWithoutGroups = adapter.removeMany(removedGroupIds, { ...state, loading: false });

    if (updatedGroups.length === 0) {
      return stateWithoutGroups;
    }
    return adapter.updateMany(updatedGroups, stateWithoutGroups);
  }),

  on(ColumnsActions.removeColumnSuccess, (state, action) => adapter.removeMany(action.removedGroupIds, state)),

  on(ColumnsActions.removeLatestColumnsSuccess, (state, action) => adapter.updateMany(action.updatedGroups, state)),

  on(PagesActions.duplicatePageSuccess, (state, { groups }) => adapter.addMany(groups, state)),

  on(PagesActions.removePageSuccess, (state, { nestedGroupIds }) => adapter.removeMany(nestedGroupIds, state)),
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
