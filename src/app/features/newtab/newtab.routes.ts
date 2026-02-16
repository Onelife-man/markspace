import { type Route } from "@angular/router";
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
} from "@app/domains/bookmarks";
import { provideEffects } from "@ngrx/effects";
import { provideState } from "@ngrx/store";

export const newtabRoutes: Route[] = [
  {
    providers: [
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
    ],
    path: "",
    loadComponent: () => import("./newtab.component").then(c => c.NewtabComponent),
    children: [
      {
        path: "welcome",
        loadComponent: () => import("./components/welcome").then(c => c.WelcomeComponent),
      },
      {
        path: "page/:id",
        loadComponent: () => import("./components/page").then(c => c.PageComponent),
      },
      {
        path: "",
        redirectTo: "welcome",
        pathMatch: "full",
      },
    ],
  },
];
