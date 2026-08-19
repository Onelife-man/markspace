import { BookmarkDialogService } from "./bookmark-dialog.service";
import { ConfirmationService } from "./confirmation.service";
import { bookmarkContextMenuSections } from "./context-menu-configs/context-menu-bookmark.config";
import { columnContextMenuSections } from "./context-menu-configs/context-menu-column.config";
import { groupContextMenuSections } from "./context-menu-configs/context-menu-group.config";
import { pageContextMenuSections } from "./context-menu-configs/context-menu-page.config";
import { rssContextMenuSections } from "./context-menu-configs/context-menu-rss.config";
import { inject, Injectable } from "@angular/core";
import { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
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
