import type { GroupChild } from "../groups";

export interface TreeChild extends GroupChild {
  index: number;
}

export type PageTreeChild = Omit<TreeChild, "type">;
