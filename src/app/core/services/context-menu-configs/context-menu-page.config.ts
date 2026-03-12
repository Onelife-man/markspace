import type { PagePayload, ContextMenuSection } from "@app/types/context-menu";
import { LucidePen, LucideTrash2 } from "lucide-angular";

export function pageContextMenuSections(): ContextMenuSection<"page">[] {
  return [
    [
      { key: "CM.DUPLICATE_PAGE", icon: undefined, action: (payload: PagePayload) => console.log("duplicate page") },
      { key: "CM.RENAME_PAGE", icon: LucidePen, action: (payload: PagePayload) => console.log("rename page") },
      { key: "CM.EDIT_PAGE", icon: LucidePen, action: (payload: PagePayload) => console.log("edit page") },
    ],
    [{ key: "CM.DELETE_PAGE", icon: LucideTrash2, action: (payload: PagePayload) => console.log("delete page") }],
  ];
}
