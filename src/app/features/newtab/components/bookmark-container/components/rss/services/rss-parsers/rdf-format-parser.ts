import { IMAGE_EXTENSIONS } from "./rss-parsers.constants";
import { childText, namespacedText, parseDate, stripHtml } from "./rss-parsers.helpers";
import type { FeedFormatParser } from "./rss-parsers.types";
import type { RssFeed, RssItem } from "@app/types/rss.types";

// =============================================================================
// RSS 1.0 (RDF) — <rdf:RDF><channel/><item/><item/>...
// =============================================================================
export class RdfFormatParser implements FeedFormatParser {
  private static readonly NS = {
    DC: "http://purl.org/dc/elements/1.1/",
    MEDIA: "http://search.yahoo.com/mrss/",
  } as const;

  public parse(payload: { doc: Document; maxItems: number }): RssFeed {
    const { doc, maxItems } = payload;

    const channel = doc.querySelector("channel");
    if (!channel) {
      throw new Error("The RSS document does not contain a <channel> element.");
    }

    const itemsElements = Array.from(doc.documentElement.children)
      .filter(el => el.localName === "item")
      .slice(0, maxItems);

    return {
      title: childText({ parent: channel, localName: "title" }) ?? "",
      items: itemsElements.map(item => this.parseItem({ item })),
    };
  }

  private parseItem(payload: { item: Element }): RssItem {
    const { item } = payload;
    const descriptionHtml = childText({ parent: item, localName: "description" });

    const result: RssItem = {
      title: childText({ parent: item, localName: "title" }) ?? "",
      link: childText({ parent: item, localName: "link" }) ?? "",
    };

    const description = descriptionHtml ? stripHtml({ html: descriptionHtml }) : undefined;
    if (description) result.description = description;

    const pubDate = this.resolveDate({ item });
    if (pubDate) result.pubDate = pubDate;

    const image = this.resolveImage({ item, descriptionHtml });
    if (image) result.image = image;

    const thumbnail = this.resolveThumbnail({ item });
    if (thumbnail) result.thumbnail = thumbnail;

    return result;
  }

  private resolveDate(payload: { item: Element }): Date | undefined {
    const { item } = payload;
    const raw = namespacedText({ parent: item, namespaceURI: RdfFormatParser.NS.DC, localName: "date" });
    return raw ? parseDate({ raw }) : undefined;
  }

  private resolveImage(payload: { item: Element; descriptionHtml?: string }): string | undefined {
    const { item, descriptionHtml } = payload;

    const mediaContents = Array.from(item.getElementsByTagNameNS(RdfFormatParser.NS.MEDIA, "content"));
    for (const el of mediaContents) {
      const url = el.getAttribute("url");
      if (url && IMAGE_EXTENSIONS.test(url)) return url;
    }

    if (descriptionHtml) {
      const match = descriptionHtml.match(/<img[^>]+src=["']([^"']+)["']/i);
      if (match?.[1]) return match[1];
    }

    return undefined;
  }

  private resolveThumbnail(payload: { item: Element }): string | undefined {
    const { item } = payload;
    const thumbnail = item.getElementsByTagNameNS(RdfFormatParser.NS.MEDIA, "thumbnail")[0];
    return thumbnail?.getAttribute("url") ?? undefined;
  }
}
