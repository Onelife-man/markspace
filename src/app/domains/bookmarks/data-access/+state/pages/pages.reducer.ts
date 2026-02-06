import { PagesActions } from "./pages.actions";
import { Page } from "@app/types/index";
import { EntityState, EntityAdapter, createEntityAdapter } from "@ngrx/entity";
import { createFeature, createReducer, createSelector, on } from "@ngrx/store";

export const pagesFeatureKey = "pages";

export interface State extends EntityState<Page> {
  loading: boolean;
  loaded: boolean;
  error: string | null;
}

export const adapter: EntityAdapter<Page> = createEntityAdapter<Page>();

export const initialState: State = adapter.getInitialState({
  loading: false,
  loaded: false,
  error: null,
});

export const reducer = createReducer(
  initialState,
  on(PagesActions.loadPagesSuccess, (state, action) =>
    adapter.setAll(action.pages, { ...state, loading: false, loaded: true, error: null }),
  ),
);

export const pagesFeature = createFeature({
  name: pagesFeatureKey,
  reducer,
  extraSelectors: selectors => ({
    ...adapter.getSelectors(selectors.selectPagesState),
    selectPageById: (id: string) => createSelector(selectors.selectEntities, entities => entities[id]),
  }),
});

export const fromPages = {
  selectIds: pagesFeature.selectIds,
  selectEntities: pagesFeature.selectEntities,
  selectAll: pagesFeature.selectAll,
  selectTotal: pagesFeature.selectTotal,
  selectLoading: pagesFeature.selectLoading,
  selectLoaded: pagesFeature.selectLoaded,
  selectError: pagesFeature.selectError,
  selectPageById: pagesFeature.selectPageById,
};
