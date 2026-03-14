import { Dialog, DialogConfig, DialogRef } from "@angular/cdk/dialog";
import { inject, Injectable } from "@angular/core";
import { EditBookmarkDialogComponent } from "@app/shared/components";
import type { BookmarkPayload } from "@app/types/context-menu";
import { type Observable } from "rxjs";

@Injectable({
  providedIn: "root",
})
export class EditDialogService {
  private readonly dialog = inject(Dialog);

  public openBookmarkDialog(payload: { bookmark: BookmarkPayload }): Observable<void | undefined> {
    const { bookmark } = payload;
    const config: DialogConfig<BookmarkPayload, DialogRef<void, unknown>> = {
      data: bookmark,
      maxWidth: "400px",
      width: "100%",
      disableClose: true,
      hasBackdrop: true,
      backdropClass: "cdk-overlay-dark-backdrop",
      autoFocus: "input",
    };
    const dialogRef = this.dialog.open(EditBookmarkDialogComponent, config);
    return dialogRef.closed;
  }
}
