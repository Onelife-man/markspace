import { ColumnsActions } from "../columns/columns.actions";
import { PagesActions } from "./pages.actions";
import type { Page } from "@app/types/pages";
import { type EntityState, type EntityAdapter, createEntityAdapter } from "@ngrx/entity";
import { createFeature, createReducer, on } from "@ngrx/store";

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

  on(ColumnsActions.moveColumnSuccess, (state, action) => {
    const { columnId, parentId, fromIndex, toIndex } = action;
    const page = state.entities[parentId];
    if (!page || fromIndex === undefined || toIndex === undefined) return state;
    const ids = [...page.columnsIds];
    ids.splice(fromIndex, 1);
    ids.splice(toIndex, 0, columnId);
    return adapter.updateOne({ id: parentId, changes: { columnsIds: ids } }, state);
  }),

  on(PagesActions.addPage, state => ({ ...state, loading: true, error: null })),
  on(PagesActions.addPageSuccess, (state, { page }) => adapter.addOne(page, { ...state, loading: false })),
  on(PagesActions.addPageFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(PagesActions.duplicatePage, state => ({ ...state, loading: true, error: null })),
  on(PagesActions.duplicatePageSuccess, (state, { page }) => adapter.addOne(page, { ...state, loading: false })),
  on(PagesActions.duplicatePageFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(PagesActions.updatePage, state => ({ ...state, loading: true, error: null })),
  on(PagesActions.updatePageSuccess, (state, { page }) => adapter.updateOne(page, { ...state, loading: false })),
  on(PagesActions.updatePageFailure, (state, { error }) => ({ ...state, loading: false, error })),

  on(PagesActions.deletePage, state => ({ ...state, loading: true, error: null })),
  on(PagesActions.deletePageSuccess, (state, { id }) => adapter.removeOne(id, { ...state, loading: false })),
  on(PagesActions.deletePageFailure, (state, { error }) => ({ ...state, loading: false, error })),
);

export const pagesFeature = createFeature({
  name: pagesFeatureKey,
  reducer,
  extraSelectors: selectors => ({
    ...adapter.getSelectors(selectors.selectPagesState),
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
};
