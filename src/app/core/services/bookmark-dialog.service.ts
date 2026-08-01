import { Dialog, DialogConfig, DialogRef, type DialogContainer } from "@angular/cdk/dialog";
import { createNoopScrollStrategy } from "@angular/cdk/overlay";
import { inject, Injectable } from "@angular/core";
import {
  AddBookmarkDialogComponent,
  AddGroupDialogComponent,
  AddPageDialogComponent,
  EditBookmarkDialogComponent,
  EditGroupDialogComponent,
  EditPageDialogComponent,
  RenamePageDialogComponent,
} from "@app/shared/components";
import type { Bookmark } from "@app/types/bookmarks.types";
import type { GroupPayload, PagePayload } from "@app/types/context-menu.types";
import type { AddBookmarkDialogData, AddGroupDialogData } from "@app/types/dialog.types";
import type { Observable } from "rxjs";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const baseConfig: DialogConfig<any, DialogRef<void, unknown>, DialogContainer> = {
  maxWidth: "400px",
  width: "100%",
  disableClose: true,
  hasBackdrop: true,
  backdropClass: "cdk-overlay-dark-backdrop",
  scrollStrategy: createNoopScrollStrategy(),
};

@Injectable({
  providedIn: "root",
})
export class BookmarkDialogService {
  private readonly dialog = inject(Dialog);

  public openAddBookmarkDialog(payload: AddBookmarkDialogData): Observable<void | undefined> {
    const config: DialogConfig<AddBookmarkDialogData, DialogRef<void, unknown>> = { data: payload, ...baseConfig };
    const dialogRef = this.dialog.open(AddBookmarkDialogComponent, config);
    return dialogRef.closed;
  }

  public openEditBookmarkDialog(payload: Bookmark): Observable<void | undefined> {
    const config: DialogConfig<Bookmark, DialogRef<void, unknown>> = { data: payload, ...baseConfig };
    const dialogRef = this.dialog.open(EditBookmarkDialogComponent, config);
    return dialogRef.closed;
  }

  public openAddGroupDialog(payload: AddGroupDialogData): Observable<void | undefined> {
    const config: DialogConfig<AddGroupDialogData, DialogRef<void, unknown>> = { data: payload, ...baseConfig };
    const dialogRef = this.dialog.open(AddGroupDialogComponent, config);
    return dialogRef.closed;
  }

  public openEditGroupDialog(payload: GroupPayload): Observable<void | undefined> {
    const config: DialogConfig<GroupPayload, DialogRef<void, unknown>> = { data: payload, ...baseConfig };
    const dialogRef = this.dialog.open(EditGroupDialogComponent, config);
    return dialogRef.closed;
  }

  public openAddPageDialog(): Observable<void | undefined> {
    const config: DialogConfig<void, DialogRef<void, unknown>> = { ...baseConfig };
    const dialogRef = this.dialog.open(AddPageDialogComponent, config);
    return dialogRef.closed;
  }

  public openEditPageDialog(payload: PagePayload): Observable<void | undefined> {
    const config: DialogConfig<PagePayload, DialogRef<void, unknown>> = { data: payload, ...baseConfig };
    const dialogRef = this.dialog.open(EditPageDialogComponent, config);
    return dialogRef.closed;
  }

  public openRenamePageDialog(payload: PagePayload): Observable<void | undefined> {
    const config: DialogConfig<PagePayload, DialogRef<void, unknown>> = { data: payload, ...baseConfig };
    const dialogRef = this.dialog.open(RenamePageDialogComponent, config);
    return dialogRef.closed;
  }
}
