import { BookmarksActions } from "../bookmarks/bookmarks.actions";
import { ColumnsActions } from "../columns/columns.actions";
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
    const { oldGroupId, newGroupId, oldGroupChildren, newGroupChildren } = action;
    const update: Update<Group>[] = [];

    const oldParentGroup = state.entities[oldGroupId];
    if (oldParentGroup) {
      const childIds: GroupChild[] = oldGroupChildren.map(c => ({ id: c.id, type: c.type }));
      update.push({ id: oldParentGroup.id, changes: { childIds } });
    }

    const newParentGroup = state.entities[newGroupId];
    if (newParentGroup && oldGroupId !== newGroupId) {
      const childIds: GroupChild[] = newGroupChildren.map(c => ({ id: c.id, type: c.type }));
      update.push({ id: newParentGroup.id, changes: { childIds } });
    }

    return adapter.updateMany(update, state);
  }),

  on(BookmarksActions.removeBookmarkSuccess, (state, action) => {
    const { bookmarkId, groupId } = action;
    const parentGroup = state.entities[groupId];
    if (!parentGroup) {
      return state;
    }

    const childIds = parentGroup.childIds.filter(c => c.id !== bookmarkId);
    return adapter.updateOne({ id: groupId, changes: { childIds } }, state);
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
    const { groupId, oldParentId, newParentId, oldParentChildren, newParentChildren } = action;
    const update: Update<Group>[] = [];

    for (const child of oldParentChildren) {
      if (state.entities[child.id]) {
        update.push({ id: child.id, changes: { index: child.index } });
      }
    }

    if (oldParentId !== newParentId) {
      for (const child of newParentChildren) {
        if (state.entities[child.id]) {
          update.push({ id: child.id, changes: { index: child.index } });
        }
      }
      update.push({ id: groupId, changes: { parentId: newParentId } });
    }

    const oldParentGroup = state.entities[oldParentId];
    const newParentGroup = state.entities[newParentId];

    if (oldParentGroup) {
      const childIds: GroupChild[] = oldParentChildren.map(c => ({ id: c.id, type: c.type }));
      update.push({ id: oldParentGroup.id, changes: { childIds } });
    }

    if (newParentGroup) {
      const childIds: GroupChild[] = newParentChildren.map(c => ({ id: c.id, type: c.type }));
      update.push({ id: newParentGroup.id, changes: { childIds } });
    }

    return adapter.updateMany(update, { ...state, loading: false });
  }),
  on(GroupsActions.moveGroupFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(GroupsActions.removeGroup, state => ({ ...state, loading: true, error: null })),
  on(GroupsActions.removeGroupSuccess, (state, action) => {
    const { groupId, parentId, nestedGroupIds } = action;
    const parentGroup = state.entities[parentId];
    const updatedState = parentGroup
      ? adapter.updateOne(
          { id: parentId, changes: { childIds: parentGroup.childIds.filter(c => c.id !== groupId) } },
          { ...state, loading: false },
        )
      : { ...state, loading: false };

    return adapter.removeMany([groupId, ...nestedGroupIds], updatedState);
  }),
  on(GroupsActions.removeGroupFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(ColumnsActions.removeLatestColumnsSuccess, (state, action) => {
    const { reassignedGroups } = action;
    const update: Update<Group>[] = [];

    for (const [, columnChildren] of reassignedGroups) {
      for (const group of columnChildren) {
        update.push({ id: group.id, changes: { parentId: group.columnId, index: group.index } });
      }
    }

    return adapter.updateMany(update, state);
  }),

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
