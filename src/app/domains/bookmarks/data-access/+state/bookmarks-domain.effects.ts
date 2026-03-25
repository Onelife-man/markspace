import { BookmarksApiService } from "../bookmarks-api.service";
import { BookmarksDomainActions } from "./bookmarks-domain.actions";
import { BookmarksActions } from "./bookmarks/bookmarks.actions";
import { ColumnsActions } from "./columns/columns.actions";
import { GroupsActions } from "./groups/groups.actions";
import { PagesActions } from "./pages/pages.actions";
import { inject, Injectable } from "@angular/core";
import { StorageService } from "@app/core/services/storage.service";
import type { Bookmark } from "@app/types/bookmarks";
import type { Column } from "@app/types/columns";
import type { Group } from "@app/types/groups";
import type { Page } from "@app/types/pages";
import { flattenBookmarks } from "@app/utils";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { Store } from "@ngrx/store";
import { switchMap, tap } from "rxjs";

@Injectable()
export class BookmarksDomainEffects {
  private readonly actions$ = inject(Actions);
  private readonly bookmarksApiService = inject(BookmarksApiService);
  private readonly store = inject(Store);
  private readonly storageService = inject(StorageService);

  initWholeStore$ = createEffect(() =>
    this.actions$.pipe(
      ofType(BookmarksDomainActions.initWholeStore),
      switchMap(async () => {
        const rootTree = (await this.bookmarksApiService.getAppRootTree())[0];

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
    ),
  );

  initWholeStoreSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(BookmarksDomainActions.initWholeStoreSuccess),
        tap(() => console.log("initWholeStoreSuccess")),
      ),
    {
      dispatch: false,
    },
  );
}
