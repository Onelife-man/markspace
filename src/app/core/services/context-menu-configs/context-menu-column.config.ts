import type { BookmarkDialogService } from "../bookmark-dialog.service";
import type { BookmarksFacadeService } from "@app/domains/bookmarks";
import type { ColumnPayload, ContextMenuItem, ContextMenuSection } from "@app/types/context-menu";
import { clearClipboard, getClipboard } from "@app/utils";
import { LucideClipboardPaste, LucideFolderPlus } from "@lucide/angular";
import { firstValueFrom } from "rxjs";

export async function columnContextMenuSections(deps: {
  facade: BookmarksFacadeService;
  dialogService: BookmarkDialogService;
}): Promise<ContextMenuSection<"column">[]> {
  const clipboard = await getClipboard();
  const hasGroup = clipboard?.type === "group";

  return [
    [
      {
        key: "CONTEXT_MENU.COLUMN.ADD_GROUP",
        icon: LucideFolderPlus,
        action: (payload: ColumnPayload) => deps.dialogService.openAddGroupDialog({ parentId: payload.id }),
      },
    ],
    [
      ...((): ContextMenuItem<"column">[] => {
        if (hasGroup) {
          if (clipboard.action === "copy") {
            return [
              {
                key: "CONTEXT_MENU.COLUMN.PASTE_GROUP",
                icon: LucideClipboardPaste,
                action: (payload: ColumnPayload) => {
                  deps.facade.copyGroup({ groupId: clipboard.id, newParentId: payload.id });
                  clearClipboard();
                },
              },
            ];
          } else if (clipboard.action === "cut") {
            return [
              {
                key: "CONTEXT_MENU.COLUMN.PASTE_GROUP",
                icon: LucideClipboardPaste,
                action: async (payload: ColumnPayload) => {
                  const group = await firstValueFrom(deps.facade.groupById$(clipboard.id));
                  if (!group) {
                    return;
                  }
                  deps.facade.moveGroup({
                    groupId: group.id,
                    oldParentId: group.parentId,
                    newParentId: payload.id,
                    fromIndex: group.index,
                    toIndex: payload.groupsIds.length,
                    oldParentType: clipboard.oldParentType,
                    newParentType: payload.entityType,
                  });
                  clearClipboard();
                },
              },
            ];
          }
        }
        return [];
      })(),
    ],
  ];
}
