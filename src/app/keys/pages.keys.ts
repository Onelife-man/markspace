import type { Page, PageSettings } from "@app/types/pages.types";
import { keysOf } from "@app/utils/object.utils";

export const fullPageSettingsKeys = keysOf<PageSettings>({});

export const pageKeys = keysOf<Page>({
  id: true,
  index: true,
  parentId: true,
  title: true,
  columnsIds: true,
});
