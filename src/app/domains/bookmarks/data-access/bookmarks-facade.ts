import { BookmarksDomainActions } from "./+state/bookmarks-domain.actions";
import { fromBookmarks } from "./+state/bookmarks/bookmarks.reducer";
import { fromColumns } from "./+state/columns/columns.reducer";
import { GroupsActions } from "./+state/groups/groups.actions";
import { fromGroups } from "./+state/groups/groups.reducer";
import { fromPages } from "./+state/pages/pages.reducer";
import { inject, Injectable } from "@angular/core";
import { Bookmark } from "@app/types/bookmarks";
import { Group } from "@app/types/groups";
import { Store } from "@ngrx/store";
import { Observable } from "rxjs";

@Injectable({
  providedIn: "root",
})
export class BookmarksFacade {
  private readonly store = inject(Store);

  public readonly pages$ = this.store.select(fromPages.selectAll);
  public readonly pageById$ = (id: string) => this.store.select(fromPages.selectPageById(id));
  public readonly columnById$ = (id: string) => this.store.select(fromColumns.selectColumnById(id));
  public readonly groupById$ = (id: string) => this.store.select(fromGroups.selectGroupById(id));
  public readonly bookmarkById$ = (id: string): Observable<Bookmark | undefined> =>
    this.store.select(fromBookmarks.selectBookmarkById(id));

  initWholeStore() {
    this.store.dispatch(BookmarksDomainActions.initWholeStore());
  }

  updateGroup(payload: { groupId: string; update: Partial<Group> }) {
    this.store.dispatch(GroupsActions.updateGroup(payload));
  }
}
