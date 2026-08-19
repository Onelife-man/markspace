import { type Route } from "@angular/router";
import { BookmarksDomainEffects } from "@app/domains/bookmarks/data-access/+state/bookmarks-domain.effects";
import { bookmarksDomainFeature } from "@app/domains/bookmarks/data-access/+state/bookmarks-domain.reducer";
import { BookmarksEffects } from "@app/domains/bookmarks/data-access/+state/bookmarks/bookmarks.effects";
import { bookmarksFeature } from "@app/domains/bookmarks/data-access/+state/bookmarks/bookmarks.reducer";
import { ColumnsEffects } from "@app/domains/bookmarks/data-access/+state/columns/columns.effects";
import { columnsFeature } from "@app/domains/bookmarks/data-access/+state/columns/columns.reducer";
import { GroupsEffects } from "@app/domains/bookmarks/data-access/+state/groups/groups.effects";
import { groupsFeature } from "@app/domains/bookmarks/data-access/+state/groups/groups.reducer";
import { PagesEffects } from "@app/domains/bookmarks/data-access/+state/pages/pages.effects";
import { pagesFeature } from "@app/domains/bookmarks/data-access/+state/pages/pages.reducer";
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
        loadComponent: () => import("./components/welcome/welcome.component").then(c => c.WelcomeComponent),
      },
      {
        path: "page/:id",
        loadComponent: () => import("./components/page/page.component").then(c => c.PageComponent),
      },
    ],
  },
];
