import type { EntityType } from "./common.types";

export type ClipboardType = "bookmark" | "group";
export type ClipboardAction = "copy" | "cut";

export enum ClipboardKey {
  Clipboard = "clipboard",
}

export interface ClipboardData {
  type: ClipboardType;
  id: string;
  action: ClipboardAction;
  oldParentType: EntityType;
}

export interface Clipboard {
  [ClipboardKey.Clipboard]: ClipboardData;
}
