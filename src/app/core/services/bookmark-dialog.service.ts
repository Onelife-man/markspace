import { Dialog, DialogConfig, DialogRef } from "@angular/cdk/dialog";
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
import type { BookmarkPayload, GroupPayload, PagePayload } from "@app/types/context-menu";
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

  public openAddBookmarkDialog(payload: { parentId: string }): Observable<void | undefined> {
    const { parentId } = payload;
    const config: DialogConfig<{ parentId: string }, DialogRef<void, unknown>> = { data: { parentId }, ...baseConfig };
    const dialogRef = this.dialog.open(AddBookmarkDialogComponent, config);
    return dialogRef.closed;
  }

  public openEditBookmarkDialog(payload: BookmarkPayload): Observable<void | undefined> {
    const { id, title, url } = payload;
    const config: DialogConfig<BookmarkPayload, DialogRef<void, unknown>> = { data: { id, title, url }, ...baseConfig };
    const dialogRef = this.dialog.open(EditBookmarkDialogComponent, config);
    return dialogRef.closed;
  }

  public openAddGroupDialog(payload: { parentId: string }): Observable<void | undefined> {
    const { parentId } = payload;
    const config: DialogConfig<{ parentId: string }, DialogRef<void, unknown>> = { data: { parentId }, ...baseConfig };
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
