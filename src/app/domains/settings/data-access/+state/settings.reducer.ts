import { SettingsActions } from "./settings.actions";
import { GLOBAL_SETTINGS } from "@app/constants";
import type { GlobalSettings } from "@app/types/settings";
import { createFeature, createReducer, createSelector, on } from "@ngrx/store";

export const settingsFeatureKey = "settings";

export interface SettingsState {
  settings: GlobalSettings;
  loading: boolean;
  loaded: boolean;
  error: string | null;
}

export const initialState: SettingsState = {
  settings: GLOBAL_SETTINGS,
  loading: false,
  loaded: false,
  error: null,
};

export const reducer = createReducer(
  initialState,
  on(SettingsActions.loadSettings, state => ({ ...state, loading: true, error: null })),
  on(SettingsActions.loadSettingsSuccess, (state, action) => ({
    ...state,
    settings: action.settings,
    loading: false,
    loaded: true,
    error: null,
  })),
  on(SettingsActions.loadSettingsFailure, (state, action) => ({
    ...state,
    loading: false,
    loaded: false,
    error: action.error,
  })),

  on(SettingsActions.changeLanguage, state => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(SettingsActions.changeLanguageSuccess, (state, action) => ({
    ...state,
    settings: { ...state.settings, language: action.language },
    loading: false,
    error: null,
  })),
  on(SettingsActions.changeLanguageFailure, (state, action) => ({ ...state, loading: false, error: action.error })),

  on(SettingsActions.changeTheme, state => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(SettingsActions.changeThemeSuccess, (state, action) => ({
    ...state,
    settings: { ...state.settings, theme: action.theme },
    loading: false,
    error: null,
  })),
  on(SettingsActions.changeThemeFailure, (state, action) => ({ ...state, loading: false, error: action.error })),

  on(SettingsActions.changeColorPalette, state => ({ ...state, loading: true, error: null })),
  on(SettingsActions.changeColorPaletteSuccess, (state, action) => ({
    ...state,
    settings: { ...state.settings, colorPalette: action.colorPalette },
    loading: false,
    error: null,
  })),
  on(SettingsActions.changeColorPaletteFailure, (state, action) => ({ ...state, loading: false, error: action.error })),
);

export const settingsFeature = createFeature({
  name: settingsFeatureKey,
  reducer,
  extraSelectors: ({ selectSettingsState }) => ({
    selectSettings: createSelector(selectSettingsState, state => state.settings),
    selectLoading: createSelector(selectSettingsState, state => state.loading),
    selectLoaded: createSelector(selectSettingsState, state => state.loaded),
    selectError: createSelector(selectSettingsState, state => state.error),

    selectLanguage: createSelector(selectSettingsState, state => state.settings.language),
    selectTheme: createSelector(selectSettingsState, state => state.settings.theme),
    selectColorPalette: createSelector(selectSettingsState, state => state.settings.colorPalette),
    selectPagesSettings: createSelector(selectSettingsState, state => state.settings.pages),
    selectColumnsSettings: createSelector(selectSettingsState, state => state.settings.columns),
    selectGroupsSettings: createSelector(selectSettingsState, state => state.settings.groups),
    selectBookmarksSettings: createSelector(selectSettingsState, state => state.settings.bookmarks),
  }),
});

export const fromSettings = {
  selectSettings: settingsFeature.selectSettings,
  selectLoading: settingsFeature.selectLoading,
  selectLoaded: settingsFeature.selectLoaded,
  selectError: settingsFeature.selectError,

  selectLanguage: settingsFeature.selectLanguage,
  selectTheme: settingsFeature.selectTheme,
  selectColorPalette: settingsFeature.selectColorPalette,
  selectPagesSettings: settingsFeature.selectPagesSettings,
  selectColumnsSettings: settingsFeature.selectColumnsSettings,
  selectGroupsSettings: settingsFeature.selectGroupsSettings,
  selectBookmarksSettings: settingsFeature.selectBookmarksSettings,
};
