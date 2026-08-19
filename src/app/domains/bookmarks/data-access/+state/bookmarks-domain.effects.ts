import { BookmarksApiService } from "../bookmarks-api.service";
import { DemoStructureService } from "../demo-structure.service";
import { BookmarksDomainActions } from "./bookmarks-domain.actions";
import { BookmarksActions } from "./bookmarks/bookmarks.actions";
import { ColumnsActions } from "./columns/columns.actions";
import { GroupsActions } from "./groups/groups.actions";
import { PagesActions } from "./pages/pages.actions";
import { fromPages } from "./pages/pages.reducer";
import { inject, Injectable } from "@angular/core";
import { Router } from "@angular/router";
import { BookmarksEventsService } from "@app/core/services/bookmarks-events.service";
import { StorageService } from "@app/core/services/storage.service";
import type { Bookmark } from "@app/types/bookmarks.types";
import type { Column } from "@app/types/columns.types";
import type { Group } from "@app/types/groups.types";
import type { Page } from "@app/types/pages.types";
import { flattenBookmarks } from "@app/utils/bookmark-transformer.util";
import { getLastPageId } from "@app/utils/page.utils";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { Store } from "@ngrx/store";
import { catchError, concatMap, from, map, of, switchMap, take, tap } from "rxjs";

@Injectable()
export class BookmarksDomainEffects {
  private readonly actions$ = inject(Actions);
  private readonly bookmarksApiService = inject(BookmarksApiService);
  private readonly demoStructureService = inject(DemoStructureService);
  private readonly bookmarksEventsService = inject(BookmarksEventsService);
  private readonly store = inject(Store);
  private readonly storageService = inject(StorageService);
  private readonly router = inject(Router);

  initWholeStore$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookmarksDomainActions.initWholeStore),
      switchMap(async () => {
        let rootTree = await this.bookmarksApiService.getAppRootTree();

        const isSeeded = await this.storageService.getIsDemoStructureSeeded();
        if (!isSeeded && rootTree.children?.length === 0) {
          try {
            await this.demoStructureService.seed();
          } catch (error) {
            this.bookmarksEventsService.reset();
            console.error(error);
          }
          rootTree = await this.bookmarksApiService.getAppRootTree();
        }

        const { pagesNode, columnsNode, groupsNode, bookmarksNode } = flattenBookmarks({ rootTree });

        const globalSettings = await this.storageService.getGlobalSettings();
        const overridesSettings = await this.storageService.getOverridesSettings();

        const pages: Page[] = pagesNode.map(page => ({
          ...page,
          ...globalSettings.pages,
          ...overridesSettings.pages[page.id],
        }));
        const columns: Column[] = columnsNode.map(column => ({
          ...column,
          ...globalSettings.columns,
          ...overridesSettings.columns[column.id],
        }));
        const groups: Group[] = groupsNode.map(group => ({
          ...group,
          ...globalSettings.groups,
          ...overridesSettings.groups[group.id],
        }));
        const bookmarks: Bookmark[] = bookmarksNode.map(bookmark => ({
          ...bookmark,
          ...globalSettings.bookmarks,
          ...overridesSettings.bookmarks[bookmark.id],
        }));

        this.store.dispatch(PagesActions.loadPagesSuccess({ pages }));
        this.store.dispatch(ColumnsActions.loadColumnsSuccess({ columns }));
        this.store.dispatch(GroupsActions.loadGroupsSuccess({ groups }));
        this.store.dispatch(BookmarksActions.loadBookmarksSuccess({ bookmarks }));
        return BookmarksDomainActions.initWholeStoreSuccess();
      }),
      catchError(error => of(BookmarksDomainActions.initWholeStoreFailure({ error: error.message }))),
    ),
  );

  initWholeStoreSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(BookmarksDomainActions.initWholeStoreSuccess),
        concatMap(() => from(getLastPageId())),
        concatMap(lastPageId =>
          this.store.select(fromPages.selectAll).pipe(
            take(1),
            tap(pages => {
              if (lastPageId && pages.length > 0) {
                const targetPageId =
                  lastPageId && pages.find(page => page.id === lastPageId) ? lastPageId : pages[0].id;
                this.router.navigate(["newtab", "page", `${targetPageId}`]);
                return;
                // } else if (!lastPageId && pages.length > 0) {
                //   this.router.navigate(["newtab", "page", `${pages[0].id}`]);
                //   return;
              } else {
                this.router.navigate(["newtab", "welcome"]);
              }
            }),
          ),
        ),
      ),
    {
      dispatch: false,
    },
  );

  public onExternalChange$ = createEffect(() =>
    this.bookmarksEventsService.externalChange$.pipe(map(() => BookmarksDomainActions.initWholeStore())),
  );
}
