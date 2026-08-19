import { Dialog } from "@angular/cdk/dialog";
import { inject, Injectable } from "@angular/core";
import { ConfirmDialogComponent } from "@app/shared/components/confirm-dialog/confirm-dialog.component";
import type { ConfirmDialogData, ConfirmType } from "@app/types/confirm.types";
import { TranslateService } from "@ngx-translate/core";
import type { Observable } from "rxjs";

interface ConfirmPayload {
  type?: ConfirmType;
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
}

@Injectable({
  providedIn: "root",
})
export class ConfirmationService {
  private readonly dialog = inject(Dialog);
  private readonly translateService = inject(TranslateService);

  public confirm(payload: ConfirmPayload): Observable<boolean | undefined> {
    const data: ConfirmDialogData = {
      type: payload.type || "danger",
      title: payload.title || this.translateService.instant("CONFIRMATION.TITLE"),
      message: payload.message,
      confirmText: payload.confirmText || this.translateService.instant("COMMON.BUTTON.CONFIRM"),
      cancelText: payload.cancelText || this.translateService.instant("COMMON.BUTTON.CANCEL"),
    };

    const dialogRef = this.dialog.open<boolean>(ConfirmDialogComponent, {
      data,
      width: "100%",
      maxWidth: "400px",
      disableClose: true,
      hasBackdrop: true,
      backdropClass: "cdk-overlay-dark-backdrop",
    });

    return dialogRef.closed;
  }
}
