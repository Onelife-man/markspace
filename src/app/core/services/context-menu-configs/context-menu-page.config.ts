import type { BookmarkDialogService } from "../bookmark-dialog.service";
import type { ConfirmationService } from "../confirmation.service";
import type { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
import type { PagePayload, ContextMenuSection } from "@app/types/context-menu.types";
import { LucidePen, LucideTrash2 } from "@lucide/angular";
import type { TranslateService } from "@ngx-translate/core";

interface Dependencies {
  facade: BookmarksFacadeService;
  confirmationService: ConfirmationService;
  translateService: TranslateService;
  dialogService: BookmarkDialogService;
}

export async function pageContextMenuSections(deps: Dependencies): Promise<ContextMenuSection<"page">[]> {
  return [
    [
      {
        key: "CONTEXT_MENU.PAGE.DUPLICATE",
        icon: undefined,
        action: (payload: PagePayload) => deps.facade.duplicatePage({ pageId: payload.id }),
      },
      {
        key: "CONTEXT_MENU.PAGE.RENAME",
        icon: LucidePen,
        action: (payload: PagePayload) => deps.dialogService.openRenamePageDialog(payload),
      },
      {
        key: "CONTEXT_MENU.PAGE.EDIT",
        icon: LucidePen,
        action: (payload: PagePayload) => deps.dialogService.openEditPageDialog(payload),
      },
    ],
    [
      {
        key: "CONTEXT_MENU.PAGE.DELETE",
        icon: LucideTrash2,
        action: (payload: PagePayload) =>
          deps.confirmationService
            .confirm({
              type: "danger",
              message: deps.translateService.instant("CONFIRMATION.PAGE.DELETE", { title: payload.title }),
              confirmText: deps.translateService.instant("COMMON.BUTTON.DELETE"),
              cancelText: deps.translateService.instant("COMMON.BUTTON.CANCEL"),
            })
            .subscribe({
              next: isDeleted => {
                if (isDeleted) {
                  deps.facade.removePage({ pageId: payload.id });
                }
              },
            }),
      },
    ],
  ];
}
