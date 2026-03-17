import type { BookmarkDialogService } from "../bookmark-dialog.service";
import type { ConfirmationService } from "../confirmation.service";
import type { BookmarksFacade } from "@app/domains/bookmarks";
import type { BookmarkPayload, ContextMenuSection } from "@app/types/context-menu";
import { copyBookmarkToClipboard } from "@app/utils";
import type { TranslateService } from "@ngx-translate/core";
import { LucideCopy, LucideExternalLink, LucidePen, LucideScissors, LucideTrash2 } from "lucide-angular";

interface Dependencies {
  facade: BookmarksFacade;
  confirmationService: ConfirmationService;
  translateService: TranslateService;
  dialogService: BookmarkDialogService;
}

export async function bookmarkContextMenuSections(deps: Dependencies): Promise<ContextMenuSection<"bookmark">[]> {
  return [
    [
      {
        key: "CM.OPEN_IN_NEW_TAB",
        icon: LucideExternalLink,
        action: (payload: BookmarkPayload) => {
          window.open(payload.url, "_blank", "noopener,noreferrer");
        },
      },
    ],
    [
      {
        key: "CM.CUT_BOOKMARK",
        icon: LucideScissors,
        action: (payload: BookmarkPayload) => {
          copyBookmarkToClipboard({ bookmarkId: payload.id, action: "cut" });
        },
      },
      {
        key: "CM.COPY_BOOKMARK",
        icon: LucideCopy,
        action: (payload: BookmarkPayload) => {
          copyBookmarkToClipboard({ bookmarkId: payload.id, action: "copy" });
        },
      },
      {
        key: "CM.COPY_URL",
        icon: LucideCopy,
        action: (payload: BookmarkPayload) => {
          navigator.clipboard.writeText(payload.url);
        },
      },
      {
        key: "CM.EDIT_BOOKMARK",
        icon: LucidePen,
        action: (payload: BookmarkPayload) => {
          const { id, title, url } = payload;
          deps.dialogService.openEditBookmarkDialog({ id, title, url });
        },
      },
    ],
    [
      {
        key: "CM.DELETE_BOOKMARK",
        icon: LucideTrash2,
        action: (payload: BookmarkPayload) => {
          deps.confirmationService
            .confirm({
              type: "danger",
              message: deps.translateService.instant("CONFIRMATION.MESSAGE.DELETE_BOOKMARK", {
                title: payload.title,
              }),
              confirmText: deps.translateService.instant("BUTTON.DELETE"),
              cancelText: deps.translateService.instant("BUTTON.CANCEL"),
            })
            .subscribe({
              next: isDeleted => {
                if (isDeleted) {
                  deps.facade.deleteBookmark({ bookmarkId: payload.id });
                }
              },
            });
        },
      },
    ],
  ];
}
