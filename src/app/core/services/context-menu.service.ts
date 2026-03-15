import { ConfirmationService } from "./confirmation.service";
import { bookmarkContextMenuSections, groupContextMenuSections, pageContextMenuSections } from "./context-menu-configs";
import { EditDialogService } from "./edit-dialog.service";
import { inject, Injectable } from "@angular/core";
import { BookmarksFacade } from "@app/domains/bookmarks";
import type { ContextMenuConfig } from "@app/types/context-menu";
import { TranslateService } from "@ngx-translate/core";

@Injectable({
  providedIn: "root",
})
export class ContextMenuService {
  protected readonly bookmarksFacade = inject(BookmarksFacade);
  protected readonly confirmationService = inject(ConfirmationService);
  protected readonly translateService = inject(TranslateService);
  protected readonly editDialogService = inject(EditDialogService);

  public readonly config: ContextMenuConfig = {
    bookmark: bookmarkContextMenuSections({
      facade: this.bookmarksFacade,
      confirmationService: this.confirmationService,
      translateService: this.translateService,
      editDialogService: this.editDialogService,
    }),
    group: groupContextMenuSections(),
    page: pageContextMenuSections(),
  };
}
