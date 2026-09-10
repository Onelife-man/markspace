import type { BookmarkDialogService } from "../bookmark-dialog.service";
import type { ConfirmationService } from "../confirmation.service";
import type { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
import type { ContextMenuSection, GroupPayload } from "@app/types/context-menu.types";
import { clearClipboard, copyGroupToClipboard, getClipboard } from "@app/utils/clipboard.utils";
import {
  LucideClipboardPaste,
  LucideExternalLink,
  LucideFolderCog,
  LucideFolderPlus,
  LucideFolders,
  LucidePlus,
  LucideScissors,
  LucideTrash2,
} from "@lucide/angular";
import type { TranslateService } from "@ngx-translate/core";
import { firstValueFrom } from "rxjs";

interface Dependencies {
  facade: BookmarksFacadeService;
  confirmationService: ConfirmationService;
  translateService: TranslateService;
  dialogService: BookmarkDialogService;
}

export async function groupContextMenuSections(deps: Dependencies): Promise<ContextMenuSection<"group">[]> {
  const clipboard = await getClipboard();
  const hasGroup = clipboard?.type === "group";
  const hasBookmark = clipboard?.type === "bookmark";

  return [
    [
      {
        key: "CONTEXT_MENU.GROUP.OPEN_ALL",
        icon: LucideExternalLink,
        action: async (payload: GroupPayload) => {
          const bookmarkIds = payload.childIds.filter(c => c.type === "bookmark").map(c => c.id);
          const bookmarks = await deps.facade.getBookmarksByGroupId({ bookmarkIds });
          bookmarks.forEach(b => window.open(b?.url, "_blank", "noopener,noreferrer"));
        },
      },
    ],
    [
      {
        key: "CONTEXT_MENU.GROUP.ADD_BOOKMARK",
        icon: LucidePlus,
        action: (payload: GroupPayload) => deps.dialogService.openAddBookmarkDialog({ groupId: payload.id }),
      },
      {
        key: "CONTEXT_MENU.GROUP.ADD_BOOKMARKS",
        icon: LucidePlus,
        action: (payload: GroupPayload) => deps.dialogService.openAddBookmarksBulkDialog({ groupId: payload.id }),
      },
      {
        key: "CONTEXT_MENU.GROUP.ADD_GROUP",
        icon: LucideFolderPlus,
        action: (payload: GroupPayload) => deps.dialogService.openAddGroupDialog({ parentId: payload.id }),
      },
    ],
    [
      {
        key: "CONTEXT_MENU.GROUP.CUT",
        icon: LucideScissors,
        action: async (payload: GroupPayload) => {
          const { id, parentType } = payload;
          copyGroupToClipboard({ groupId: id, action: "cut", oldParentType: parentType });
        },
      },
      {
        key: "CONTEXT_MENU.GROUP.COPY",
        icon: LucideFolders,
        action: async (payload: GroupPayload) => {
          const { id, parentType } = payload;
          copyGroupToClipboard({ groupId: id, action: "copy", oldParentType: parentType });
        },
      },
      ...(hasBookmark
        ? [
            {
              key: "CONTEXT_MENU.GROUP.PASTE_BOOKMARK",
              icon: LucideClipboardPaste,
              action: async (payload: GroupPayload) => {
                const isRemove = clipboard.action === "cut";
                const bookmark = await firstValueFrom(deps.facade.bookmarkById$(clipboard.id));
                if (!bookmark) {
                  return;
                }
                const { id, parentId, index, title, url, ...settings } = bookmark;
                if (isRemove) {
                  deps.facade.moveBookmark({
                    bookmarkId: id,
                    oldGroupId: parentId,
                    newGroupId: payload.id,
                    fromIndex: index,
                    toIndex: payload.childIds.length,
                  });
                } else {
                  deps.facade.addBookmark({ title, url, groupId: payload.id, settings });
                }
                clearClipboard();
              },
            },
          ]
        : []),

      ...(hasGroup
        ? [
            {
              key: "CONTEXT_MENU.GROUP.PASTE_GROUP",
              icon: LucideClipboardPaste,
              action: async (payload: GroupPayload) => {
                const isRemove = clipboard.action === "cut";
                const group = await firstValueFrom(deps.facade.groupById$(clipboard.id));
                if (!group) {
                  return;
                }
                if (isRemove) {
                  deps.facade.moveGroup({
                    groupId: group.id,
                    oldParentId: group.parentId,
                    newParentId: payload.id,
                    fromIndex: group.index,
                    toIndex: payload.childIds.length,
                    oldParentType: clipboard.oldParentType,
                    newParentType: payload.entityType,
                  });
                } else {
                  deps.facade.copyGroup({ groupId: group.id, newParentId: payload.id });
                }
                clearClipboard();
              },
            },
          ]
        : []),
      {
        key: "CONTEXT_MENU.GROUP.EDIT",
        icon: LucideFolderCog,
        action: (payload: GroupPayload) => deps.dialogService.openEditGroupDialog(payload),
      },
    ],
    [
      {
        key: "CONTEXT_MENU.GROUP.DELETE",
        icon: LucideTrash2,
        action: (payload: GroupPayload) => {
          const { id, title, childIds, parentId, parentType } = payload;
          const message =
            payload.childIds.length > 0
              ? deps.translateService.instant("CONFIRMATION.GROUP.DELETE_WITH_CHILDREN", {
                  count: childIds.length,
                  title: title,
                })
              : deps.translateService.instant("CONFIRMATION.GROUP.DELETE", {
                  title: title,
                });

          return deps.confirmationService
            .confirm({
              message,
              confirmText: deps.translateService.instant("COMMON.BUTTON.DELETE"),
              cancelText: deps.translateService.instant("COMMON.BUTTON.CANCEL"),
            })
            .subscribe({
              next: isDeleted => {
                if (isDeleted) {
                  deps.facade.removeGroup({ groupId: id, parentId, parentType });
                }
              },
            });
        },
      },
    ],
  ];
}
