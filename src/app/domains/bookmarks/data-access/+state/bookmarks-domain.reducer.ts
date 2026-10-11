import { BookmarksDomainActions } from "./bookmarks-domain.actions";
import type { ID, SelectedEntity } from "@app/types/common.types";
import { createFeature, createReducer, createSelector, on } from "@ngrx/store";

export const bookmarksDomainFeatureKey = "bookmarksDomains";

export interface State {
  loading: boolean;
  loaded: boolean;
  error: string | null;
  editMode: boolean;
  selectedEntities: Map<ID, SelectedEntity>;
}

export const initialState: State = {
  loading: false,
  loaded: false,
  error: null,
  editMode: false,
  selectedEntities: new Map(),
};

export const reducer = createReducer(
  initialState,
  on(BookmarksDomainActions.initWholeStore, state => ({ ...state, loading: true, loaded: false, error: null })),
  on(BookmarksDomainActions.initWholeStoreSuccess, state => ({ ...state, loading: false, loaded: true, error: null })),
  on(BookmarksDomainActions.initWholeStoreFailure, (state, { error }) => ({
    ...state,
    loading: false,
    loaded: false,
    error,
  })),

  on(BookmarksDomainActions.toggleEditMode, state => ({
    ...state,
    editMode: !state.editMode,
    selectedEntities: new Map(),
  })),

  on(BookmarksDomainActions.toggleSelection, (state, { selectedEntity }) => {
    const exists = state.selectedEntities.has(selectedEntity.id);
    const updated = new Map(state.selectedEntities);
    if (exists) {
      updated.delete(selectedEntity.id);
    } else {
      updated.set(selectedEntity.id, selectedEntity);
    }
    return { ...state, selectedEntities: updated };
  }),

  on(BookmarksDomainActions.deselection, (state, { selectedEntity }) => {
    const updated = new Map(state.selectedEntities);
    updated.delete(selectedEntity.id);
    return { ...state, selectedEntities: updated };
  }),

  on(BookmarksDomainActions.clearSelection, state => ({ ...state, selectedEntities: new Map() })),
);

export const bookmarksDomainFeature = createFeature({
  name: bookmarksDomainFeatureKey,
  reducer,
  extraSelectors: selectors => ({
    selectLoading: selectors.selectLoading,
    selectLoaded: selectors.selectLoaded,
    selectError: selectors.selectError,
    selectEditMode: selectors.selectEditMode,
    selectSelectedEntitiesMap: selectors.selectSelectedEntities,
    selectSelectedEntities: createSelector(selectors.selectSelectedEntities, selectedEntities => [
      ...selectedEntities.values(),
    ]),
    selectCountSelectedEntities: createSelector(
      selectors.selectBookmarksDomainsState,
      state => state.selectedEntities.size,
    ),
  }),
});

export const fromGroupsDomain = {
  selectLoading: bookmarksDomainFeature.selectLoading,
  selectLoaded: bookmarksDomainFeature.selectLoaded,
  selectError: bookmarksDomainFeature.selectError,
  selectEditMode: bookmarksDomainFeature.selectEditMode,
  selectSelectedEntitiesMap: bookmarksDomainFeature.selectSelectedEntitiesMap,
  selectSelectedEntities: bookmarksDomainFeature.selectSelectedEntities,
  selectCountSelectedEntities: bookmarksDomainFeature.selectCountSelectedEntities,
};
