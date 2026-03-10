import { GroupsActions } from "./groups.actions";
import type { Group } from "@app/types/groups";
import { type EntityState, type EntityAdapter, createEntityAdapter, Dictionary } from "@ngrx/entity";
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

  on(GroupsActions.addGroup, state => ({ ...state, loading: true, error: null })),
  on(GroupsActions.addGroupSuccess, (state, { group }) => adapter.addOne(group, { ...state, loading: false })),
  on(GroupsActions.addGroupFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(GroupsActions.updateGroup, state => ({ ...state, loading: true, error: null })),
  on(GroupsActions.updateGroupSuccess, (state, { group }) => adapter.updateOne(group, { ...state, loading: false })),
  on(GroupsActions.updateGroupFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(GroupsActions.deleteGroup, state => ({ ...state, loading: true, error: null })),
  on(GroupsActions.deleteGroupSuccess, (state, { id }) => adapter.removeOne(id, { ...state, loading: false })),
  on(GroupsActions.deleteGroupFailure, (state, { error }) => ({ ...state, loading: false, error })),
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
        console.log("group", group);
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
