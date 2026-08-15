import type { RssFeed } from "@app/types/rss.types";

export type FeedFormat = "rdf" | "rss" | "atom";

export interface FeedFormatParser {
  parse(payload: { doc: Document; maxItems: number }): RssFeed;
}
