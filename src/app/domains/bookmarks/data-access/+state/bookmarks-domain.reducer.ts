import { BookmarksDomainActions } from "./bookmarks-domain.actions";
import { createFeature, createReducer, on } from "@ngrx/store";

export const bookmarksDomainFeatureKey = "bookmarksDomains";

export interface State {
  loading: boolean;
  loaded: boolean;
  error: string | null;
}

export const initialState: State = {
  loading: false,
  loaded: false,
  error: null,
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
);

export const bookmarksDomainFeature = createFeature({
  name: bookmarksDomainFeatureKey,
  reducer,
  extraSelectors: selectors => ({
    selectLoading: selectors.selectLoading,
    selectLoaded: selectors.selectLoaded,
    selectError: selectors.selectError,
  }),
});

export const fromGroupsDomain = {
  selectLoading: bookmarksDomainFeature.selectLoading,
  selectLoaded: bookmarksDomainFeature.selectLoaded,
  selectError: bookmarksDomainFeature.selectError,
};
