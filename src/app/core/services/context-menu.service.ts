import { BookmarkDialogService } from "./bookmark-dialog.service";
import { ConfirmationService } from "./confirmation.service";
import {
  bookmarkContextMenuSections,
  columnContextMenuSections,
  groupContextMenuSections,
  pageContextMenuSections,
  rssContextMenuSections,
} from "./context-menu-configs";
import { inject, Injectable } from "@angular/core";
import { BookmarksFacadeService } from "@app/domains/bookmarks";
import type { ContextMenuConfig } from "@app/types/context-menu.types";
import { TranslateService } from "@ngx-translate/core";

@Injectable({
  providedIn: "root",
})
export class ContextMenuService {
  protected readonly bookmarksFacade = inject(BookmarksFacadeService);
  protected readonly confirmationService = inject(ConfirmationService);
  protected readonly translateService = inject(TranslateService);
  protected readonly dialogService = inject(BookmarkDialogService);

  public readonly config: ContextMenuConfig = {
    bookmark: async () =>
      await bookmarkContextMenuSections({
        facade: this.bookmarksFacade,
        confirmationService: this.confirmationService,
        translateService: this.translateService,
        dialogService: this.dialogService,
      }),
    group: async () =>
      await groupContextMenuSections({
        facade: this.bookmarksFacade,
        confirmationService: this.confirmationService,
        translateService: this.translateService,
        dialogService: this.dialogService,
      }),
    column: async () =>
      await columnContextMenuSections({ facade: this.bookmarksFacade, dialogService: this.dialogService }),
    page: async () =>
      await pageContextMenuSections({
        facade: this.bookmarksFacade,
        confirmationService: this.confirmationService,
        translateService: this.translateService,
        dialogService: this.dialogService,
      }),
    rss: async () => await rssContextMenuSections(),
  };
}
