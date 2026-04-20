import { ColumnsActions } from "../columns/columns.actions";
import { PagesActions } from "./pages.actions";
import type { Page } from "@app/types/pages";
import { type EntityState, type EntityAdapter, createEntityAdapter, type Update } from "@ngrx/entity";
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

  on(ColumnsActions.addColumnSuccess, (state, action) => {
    const { column } = action;
    const page = state.entities[column.parentId];
    if (!page) {
      return state;
    }
    return adapter.updateOne({ id: column.parentId, changes: { columnsIds: [...page.columnsIds, column.id] } }, state);
  }),

  on(ColumnsActions.addColumnsSuccess, (state, action) => {
    const { columns } = action;
    if (!columns.length) {
      return state;
    }
    const pageId = columns[0].parentId;
    const page = state.entities[pageId];
    if (!page) {
      return state;
    }
    return adapter.updateOne(
      { id: pageId, changes: { columnsIds: [...page.columnsIds, ...columns.map(c => c.id)] } },
      state,
    );
  }),

  on(ColumnsActions.moveColumnSuccess, (state, action) => {
    const { parentId, parentChildren } = action;
    const page = state.entities[parentId];
    if (!page) {
      return state;
    }

    const columnsIds = parentChildren.map(c => c.id);
    return adapter.updateOne({ id: parentId, changes: { columnsIds } }, state);
  }),

  on(ColumnsActions.removeColumnSuccess, (state, action) => {
    const { pageId, parentChildren } = action;
    const page = state.entities[pageId];
    if (!page) {
      return state;
    }

    const columnsIds = parentChildren.map(c => c.id);
    return adapter.updateOne({ id: pageId, changes: { columnsIds } }, state);
  }),

  on(ColumnsActions.removeLatestColumnsSuccess, (state, action) => {
    const { pageId, columnsIds } = action;
    const page = state.entities[pageId];
    if (!page) {
      return state;
    }

    return adapter.updateOne({ id: pageId, changes: { columnsIds } }, state);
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

  on(PagesActions.movePage, state => ({ ...state, loading: true, error: null })),
  on(PagesActions.movePageSuccess, (state, action) => {
    const { parentChildren } = action;
    const update: Update<Page>[] = [];

    for (const page of parentChildren) {
      if (state.entities[page.id]) {
        update.push({ id: page.id, changes: { index: page.index } });
      }
    }

    return adapter.updateMany(update, { ...state, loading: false });
  }),
  on(PagesActions.movePageFailure, (state, { error }) => ({ ...state, loading: false, error })),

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
