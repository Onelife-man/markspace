import { Injectable } from "@angular/core";
import type { ID } from "@app/types/common";
import { filter, fromEventPattern, Observable } from "rxjs";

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

  public readonly created$ = fromBrowserEvents({
    addHandler: h => browser.bookmarks.onCreated.addListener(h),
    removeHandler: h => browser.bookmarks.onCreated.removeListener(h),
    project: (id, bookmarkNode) => ({ id: id as ID, bookmarkNode: bookmarkNode as browser.bookmarks.BookmarkTreeNode }),
  }).pipe(
    filter(() => {
      if (this.pendingInternalCreates > 0) {
        this.pendingInternalCreates--;
        return false;
      }
      return true;
    }),
  );

  public readonly updated$ = fromBrowserEvents({
    addHandler: h => browser.bookmarks.onChanged.addListener(h),
    removeHandler: h => browser.bookmarks.onChanged.removeListener(h),
    project: (id, changeInfo) => ({ id: id as ID, changeInfo: changeInfo as browser.bookmarks._OnChangedChangeInfo }),
  }).pipe(
    filter(() => {
      if (this.pendingInternalCreates > 0) {
        this.pendingInternalCreates--;
        return false;
      }
      return true;
    }),
  );

  public readonly removed$ = fromBrowserEvents({
    addHandler: h => browser.bookmarks.onRemoved.addListener(h),
    removeHandler: h => browser.bookmarks.onRemoved.removeListener(h),
    project: (id, removeInfo) => ({ id: id as ID, removeInfo: removeInfo as browser.bookmarks._OnRemovedRemoveInfo }),
  }).pipe(
    filter(() => {
      if (this.pendingInternalCreates > 0) {
        this.pendingInternalCreates--;
        return false;
      }
      return true;
    }),
  );

  public readonly moved$ = fromBrowserEvents({
    addHandler: h => browser.bookmarks.onMoved.addListener(h),
    removeHandler: h => browser.bookmarks.onMoved.removeListener(h),
    project: (id, moveInfo) => ({ id: id as ID, moveInfo: moveInfo as browser.bookmarks._OnMovedMoveInfo }),
  }).pipe(
    filter(() => {
      if (this.pendingInternalCreates > 0) {
        this.pendingInternalCreates--;
        return false;
      }
      return true;
    }),
  );
}
