import { routes } from "./app.routes";
import {
  BookmarksDomainEffects,
  bookmarksDomainFeature,
  BookmarksEffects,
  bookmarksFeature,
  ColumnsEffects,
  columnsFeature,
  GroupsEffects,
  groupsFeature,
  PagesEffects,
  pagesFeature,
} from "./domains/bookmarks";
import { ApplicationConfig, provideBrowserGlobalErrorListeners, isDevMode } from "@angular/core";
import { provideRouter } from "@angular/router";
import { provideEffects } from "@ngrx/effects";
import { provideState, provideStore } from "@ngrx/store";
import { provideStoreDevtools } from "@ngrx/store-devtools";

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideStore(),
    provideEffects(BookmarksDomainEffects),
    provideEffects(PagesEffects),
    provideEffects(ColumnsEffects),
    provideEffects(GroupsEffects),
    provideEffects(BookmarksEffects),
    provideState(bookmarksDomainFeature),
    provideState(pagesFeature),
    provideState(columnsFeature),
    provideState(groupsFeature),
    provideState(bookmarksFeature),
    provideStoreDevtools({ maxAge: 25, logOnly: !isDevMode() }),
  ],
};
