import { ButtonComponent } from "../button/button.component";
import { DIALOG_DATA, DialogRef } from "@angular/cdk/dialog";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import type { ConfirmDialogData } from "@app/types/confirm";
import { TranslatePipe } from "@ngx-translate/core";
import { LucideAngularModule, LucideX } from "lucide-angular";

@Component({
  selector: "app-confirm-dialog",
  imports: [LucideAngularModule, TranslatePipe, ButtonComponent],
  templateUrl: "./confirm-dialog.component.html",
  styleUrl: "./confirm-dialog.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmDialogComponent {
  public readonly dialogRef: DialogRef<boolean> = inject(DialogRef);
  public readonly data: ConfirmDialogData = inject(DIALOG_DATA);

  protected readonly icons = { close: LucideX };

  public onConfirm(): void {
    this.dialogRef.close(true);
  }
  public onCancel(): void {
    this.dialogRef.close(false);
  }
}
