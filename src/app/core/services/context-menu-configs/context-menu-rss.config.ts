import type { ContextMenuSection, RssPayload } from "@app/types/context-menu.types";
import { LucideCopy, LucideExternalLink } from "@lucide/angular";

export async function rssContextMenuSections(): Promise<ContextMenuSection<"rss">[]> {
  return [
    [
      {
        key: "CONTEXT_MENU.RSS.OPEN_IN_NEW_TAB",
        icon: LucideExternalLink,
        action: (payload: RssPayload) => {
          const { rss } = payload;
          window.open(rss.link, "_blank", "noopener,noreferrer");
        },
      },
    ],
    [
      {
        key: "CONTEXT_MENU.RSS.COPY_LINK",
        icon: LucideCopy,
        action: (payload: RssPayload) => {
          const { rss } = payload;
          navigator.clipboard.writeText(rss.link);
        },
      },
    ],
  ];
}
