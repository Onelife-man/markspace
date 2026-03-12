import { bookmarkContextMenuSections, groupContextMenuSections, pageContextMenuSections } from "./context-menu-configs";
import { Injectable } from "@angular/core";
import type { ContextMenuConfig } from "@app/types/context-menu";

@Injectable({
  providedIn: "root",
})
export class ContextMenuService {
  public readonly config: ContextMenuConfig = {
    bookmark: bookmarkContextMenuSections(),
    group: groupContextMenuSections(),
    page: pageContextMenuSections(),
  };
}
