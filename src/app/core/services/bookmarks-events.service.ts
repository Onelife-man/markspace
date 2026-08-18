import { Injectable } from "@angular/core";
import type { ID } from "@app/types/common.types";
import { debounceTime, filter, fromEventPattern, merge, Observable, share } from "rxjs";

function fromBrowserEvents<T>(payload: {
  addHandler: (handler: (...args: unknown[]) => void) => void;
  removeHandler: (handler: (...args: unknown[]) => void) => void;
  project: (...args: unknown[]) => T;
}): Observable<T> {
  const { addHandler, removeHandler, project } = payload;
  return fromEventPattern(
    handler => addHandler((...args) => handler(project(...args))),
    (_, signal) => removeHandler(signal),
  );
}
@Injectable({
  providedIn: "root",
})
export class BookmarksEventsService {
  private pendingInternalCreates = 0;

  public registerInternalCreate(): void {
    this.pendingInternalCreates++;
  }

  public cancelInternalCreate(): void {
    if (this.pendingInternalCreates > 0) {
      this.pendingInternalCreates--;
    }
  }

  public reset(): void {
    this.pendingInternalCreates = 0;
  }

  private readonly created$ = fromBrowserEvents({
    addHandler: h => browser.bookmarks.onCreated.addListener(h),
    removeHandler: h => browser.bookmarks.onCreated.removeListener(h),
    project: (id, bookmarkNode) => ({ id: id as ID, bookmarkNode: bookmarkNode as browser.bookmarks.BookmarkTreeNode }),
  });

  private readonly updated$ = fromBrowserEvents({
    addHandler: h => browser.bookmarks.onChanged.addListener(h),
    removeHandler: h => browser.bookmarks.onChanged.removeListener(h),
    project: (id, changeInfo) => ({ id: id as ID, changeInfo: changeInfo as browser.bookmarks._OnChangedChangeInfo }),
  });

  private readonly removed$ = fromBrowserEvents({
    addHandler: h => browser.bookmarks.onRemoved.addListener(h),
    removeHandler: h => browser.bookmarks.onRemoved.removeListener(h),
    project: (id, removeInfo) => ({ id: id as ID, removeInfo: removeInfo as browser.bookmarks._OnRemovedRemoveInfo }),
  });

  private readonly moved$ = fromBrowserEvents({
    addHandler: h => browser.bookmarks.onMoved.addListener(h),
    removeHandler: h => browser.bookmarks.onMoved.removeListener(h),
    project: (id, moveInfo) => ({ id: id as ID, moveInfo: moveInfo as browser.bookmarks._OnMovedMoveInfo }),
  });

  private readonly anyChange$ = merge(this.created$, this.updated$, this.removed$, this.moved$).pipe(
    filter(() => {
      if (this.pendingInternalCreates > 0) {
        this.pendingInternalCreates--;
        console.log("skipping internal change");
        return false;
      }
      console.log("emitting change");
      return true;
    }),
    debounceTime(300),
    share(),
  );

  public readonly externalChange$ = this.anyChange$;
}
