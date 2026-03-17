import { Dialog, DialogConfig, DialogRef } from "@angular/cdk/dialog";
import { inject, Injectable } from "@angular/core";
import { EditBookmarkDialogComponent } from "@app/shared/components";
import type { BookmarkPayload } from "@app/types/context-menu";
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

  public openEditBookmarkDialog(payload: BookmarkPayload): Observable<void | undefined> {
    const { id, title, url } = payload;
    const config: DialogConfig<BookmarkPayload, DialogRef<void, unknown>> = { data: { id, title, url }, ...baseConfig };
    const dialogRef = this.dialog.open(EditBookmarkDialogComponent, config);
    return dialogRef.closed;
  }
}
