import { Dialog, DialogConfig, DialogRef } from "@angular/cdk/dialog";
import { inject, Injectable } from "@angular/core";
import { EditBookmarkDialogComponent } from "@app/shared/components";
import type { Bookmark } from "@app/types/bookmarks";
import type { Observable } from "rxjs";

const baseConfig = {
  maxWidth: "400px",
  width: "100%",
  disableClose: true,
  hasBackdrop: true,
  backdropClass: "cdk-overlay-dark-backdrop",
};

@Injectable({
  providedIn: "root",
})
export class BookmarkDialogService {
  private readonly dialog = inject(Dialog);

  public openEditBookmarkDialog(payload: { bookmark: Bookmark }): Observable<void | undefined> {
    const { bookmark } = payload;
    const config: DialogConfig<Bookmark, DialogRef<void, unknown>> = { data: bookmark, ...baseConfig };
    const dialogRef = this.dialog.open(EditBookmarkDialogComponent, config);
    return dialogRef.closed;
  }
}
