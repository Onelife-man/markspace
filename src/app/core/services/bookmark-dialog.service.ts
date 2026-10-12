import type { DialogConfig, DialogRef, DialogContainer } from "@angular/cdk/dialog";
import { Dialog } from "@angular/cdk/dialog";
import { createNoopScrollStrategy } from "@angular/cdk/overlay";
import { inject, Injectable } from "@angular/core";
import { AddBookmarkDialogComponent } from "@app/shared/components/add-bookmark-dialog/add-bookmark-dialog.component";
import { AddBookmarksBulkDialogComponent } from "@app/shared/components/add-bookmarks-bulk-dialog/add-bookmarks-bulk-dialog.component";
import { AddGroupDialogComponent } from "@app/shared/components/add-group-dialog/add-group-dialog.component";
import { AddPageDialogComponent } from "@app/shared/components/add-page-dialog/add-page-dialog.component";
import { EditBookmarkDialogComponent } from "@app/shared/components/edit-bookmark-dialog/edit-bookmark-dialog.component";
import { EditGroupDialogComponent } from "@app/shared/components/edit-group-dialog/edit-group-dialog.component";
import { EditPageDialogComponent } from "@app/shared/components/edit-page-dialog/edit-page-dialog.component";
import { LocationPickerDialogComponent } from "@app/shared/components/location-picker-dialog/location-picker-dialog.component";
import { RenamePageDialogComponent } from "@app/shared/components/rename-page-dialog/rename-page-dialog.component";
import type { Bookmark } from "@app/types/bookmarks.types";
import type { GroupPayload, PagePayload } from "@app/types/context-menu.types";
import type {
  AddBookmarkDialogData,
  AddBookmarksBulkDialogData,
  AddGroupDialogData,
  LocationPickerDialogData,
} from "@app/types/dialog.types";
import type { LocationPickerSelection } from "@app/types/location-picker.types";
import type { Observable } from "rxjs";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const baseConfig: DialogConfig<any, DialogRef<any, unknown>, DialogContainer> = {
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
  public openAddBookmarksBulkDialog(payload: AddBookmarksBulkDialogData): Observable<void | undefined> {
    const config: DialogConfig<AddBookmarksBulkDialogData, DialogRef<void, unknown>> = { data: payload, ...baseConfig };
    const dialogRef = this.dialog.open(AddBookmarksBulkDialogComponent, config);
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

  public openLocationPickerDialog(payload: LocationPickerDialogData): Observable<LocationPickerSelection | undefined> {
    const config: DialogConfig<LocationPickerDialogData, DialogRef<LocationPickerSelection, unknown>> = {
      data: payload,
      ...baseConfig,
    };
    const dialogRef = this.dialog.open<LocationPickerSelection, LocationPickerDialogData>(
      LocationPickerDialogComponent,
      config,
    );
    return dialogRef.closed;
  }
}
