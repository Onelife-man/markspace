import { GroupsActions } from "./groups.actions";
import { Group } from "@app/types/index";
import { EntityState, EntityAdapter, createEntityAdapter } from "@ngrx/entity";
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

  on(GroupsActions.updateGroup, state => ({ ...state, loading: true, error: null })),
  on(GroupsActions.updateGroupSuccess, (state, { group }) => adapter.updateOne(group, { ...state, loading: false })),
  on(GroupsActions.updateGroupFailure, (state, { error }) => ({ ...state, loading: false, error })),
);

export const groupsFeature = createFeature({
  name: groupsFeatureKey,
  reducer,
  extraSelectors: selectors => ({
    ...adapter.getSelectors(selectors.selectGroupsState),
    selectGroupById: (id: string) => createSelector(selectors.selectEntities, entities => entities[id]),
  }),
});

export const fromGroups = {
  selectIds: groupsFeature.selectIds,
  selectEntities: groupsFeature.selectEntities,
  selectAll: groupsFeature.selectAll,
  selectTotal: groupsFeature.selectTotal,
  selectLoading: groupsFeature.selectLoading,
  selectLoaded: groupsFeature.selectLoaded,
  selectError: groupsFeature.selectError,
  selectGroupById: groupsFeature.selectGroupById,
};
