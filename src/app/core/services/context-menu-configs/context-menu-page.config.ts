import type { PagePayload, ContextMenuSection } from "@app/types/context-menu";
import { LucidePen, LucideTrash2 } from "lucide-angular";

export async function pageContextMenuSections(): Promise<ContextMenuSection<"page">[]> {
  return [
    [
      {
        key: "CONTEXT_MENU.PAGE.DUPLICATE",
        icon: undefined,
        action: (payload: PagePayload) => console.log("duplicate page"),
      },
      {
        key: "CONTEXT_MENU.PAGE.RENAME",
        icon: LucidePen,
        action: (payload: PagePayload) => console.log("rename page"),
      },
      { key: "CONTEXT_MENU.PAGE.EDIT", icon: LucidePen, action: (payload: PagePayload) => console.log("edit page") },
    ],
    [
      {
        key: "CONTEXT_MENU.PAGE.DELETE",
        icon: LucideTrash2,
        action: (payload: PagePayload) => console.log("delete page"),
      },
    ],
  ];
}
