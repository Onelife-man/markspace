import type { ID } from "./common.types";

export type Step = "page" | "column" | "group";

export interface LocationSelection {
  pageId: ID;
  columnId: ID;
  groupPath: ID[];
  groupId: ID;
}
