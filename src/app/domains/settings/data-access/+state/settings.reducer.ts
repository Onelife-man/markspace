import { SettingsActions } from "./settings.actions";
import { GLOBAL_SETTINGS } from "@app/constants/app.constants";
import type { GlobalSettings } from "@app/types/settings.types";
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
  on(
    SettingsActions.loadSettings,
    SettingsActions.changeLanguage,
    SettingsActions.changeTheme,
    SettingsActions.changePrimaryColor,
    SettingsActions.changeAccentColor,
    SettingsActions.changeGroupSettings,
    SettingsActions.changeColumnsCount,
    state => ({ ...state, loading: true, error: null }),
  ),

  on(SettingsActions.loadSettingsSuccess, (state, action) => ({
    ...state,
    settings: action.settings,
    loading: false,
    loaded: true,
    error: null,
  })),

  on(SettingsActions.changeLanguageSuccess, (state, action) => ({
    ...state,
    settings: { ...state.settings, language: action.language },
    loading: false,
    error: null,
  })),

  on(SettingsActions.changeThemeSuccess, (state, action) => ({
    ...state,
    settings: { ...state.settings, theme: action.theme },
    loading: false,
    error: null,
  })),

  on(SettingsActions.changePrimaryColorSuccess, (state, action) => ({
    ...state,
    settings: { ...state.settings, primaryColor: action.primaryColor },
    loading: false,
    error: null,
  })),

  on(SettingsActions.changeAccentColorSuccess, (state, action) => ({
    ...state,
    settings: { ...state.settings, accentColor: action.accentColor },
    loading: false,
    error: null,
  })),

  on(SettingsActions.changeGroupSettingsSuccess, (state, { groupSettings }) => ({
    ...state,
    loading: false,
    settings: { ...state.settings, groups: groupSettings },
  })),

  on(SettingsActions.changeColumnsCountSuccess, (state, { columnsCount }) => ({
    ...state,
    loading: false,
    settings: { ...state.settings, columnsCount },
  })),

  on(
    SettingsActions.loadSettingsFailure,
    SettingsActions.changeLanguageFailure,
    SettingsActions.changeThemeFailure,
    SettingsActions.changePrimaryColorFailure,
    SettingsActions.changeAccentColorFailure,
    SettingsActions.changeGroupSettingsFailure,
    SettingsActions.changeColumnsCountFailure,
    (state, action) => ({ ...state, loading: false, loaded: false, error: action.error }),
  ),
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
    selectPrimaryColor: createSelector(selectSettingsState, state => state.settings.primaryColor),
    selectAccentColor: createSelector(selectSettingsState, state => state.settings.accentColor),
    selectColumnsCount: createSelector(selectSettingsState, state => state.settings.columnsCount),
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
  selectPrimaryColor: settingsFeature.selectPrimaryColor,
  selectAccentColor: settingsFeature.selectAccentColor,
  selectColumnsCount: settingsFeature.selectColumnsCount,
  selectPagesSettings: settingsFeature.selectPagesSettings,
  selectColumnsSettings: settingsFeature.selectColumnsSettings,
  selectGroupsSettings: settingsFeature.selectGroupsSettings,
  selectBookmarksSettings: settingsFeature.selectBookmarksSettings,
};
