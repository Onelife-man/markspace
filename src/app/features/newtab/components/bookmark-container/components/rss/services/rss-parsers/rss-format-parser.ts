import { IMAGE_EXTENSIONS } from "./rss-parsers.constants";
import { childText, findDirectChild, namespacedText, parseDate, stripHtml } from "./rss-parsers.helpers";
import type { FeedFormatParser } from "./rss-parsers.types";
import type { RssFeed, RssItem } from "@app/types/rss.types";

// =============================================================================
// RSS 2.0 / 0.91 — <rss><channel><item>...
// =============================================================================
export class RssFormatParser implements FeedFormatParser {
  private static readonly NS = {
    CONTENT: "http://purl.org/rss/1.0/modules/content/",
    DC: "http://purl.org/dc/elements/1.1/",
    MEDIA: "http://search.yahoo.com/mrss/",
  } as const;

  public parse(payload: { doc: Document; maxItems: number }): RssFeed {
    const { doc, maxItems } = payload;

    const channel = doc.querySelector("channel");
    if (!channel) {
      throw new Error("The RSS document does not contain a <channel> element.");
    }

    const itemsElements = Array.from(channel.querySelectorAll("item")).slice(0, maxItems);

    return {
      title: childText({ parent: channel, localName: "title" }) ?? "",
      items: itemsElements.map(item => this.parseItem({ item })),
    };
  }

  private parseItem(payload: { item: Element }): RssItem {
    const { item } = payload;
    const descriptionHtml = this.resolveDescription({ item });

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

  private resolveDescription(payload: { item: Element }): string | undefined {
    const { item } = payload;
    return (
      childText({ parent: item, localName: "description" }) ??
      namespacedText({ parent: item, namespaceURI: RssFormatParser.NS.CONTENT, localName: "encoded" })
    );
  }

  private resolveDate(payload: { item: Element }): Date | undefined {
    const { item } = payload;
    const raw =
      childText({ parent: item, localName: "pubDate" }) ??
      namespacedText({ parent: item, namespaceURI: RssFormatParser.NS.DC, localName: "date" });
    return raw ? parseDate({ raw }) : undefined;
  }

  private resolveImage(payload: { item: Element; descriptionHtml?: string }): string | undefined {
    const { item, descriptionHtml } = payload;

    const enclosure = findDirectChild({ parent: item, localName: "enclosure" });
    if (enclosure?.getAttribute("type")?.startsWith("image/")) {
      const url = enclosure.getAttribute("url");
      if (url) return url;
    }

    const mediaContents = Array.from(item.getElementsByTagNameNS(RssFormatParser.NS.MEDIA, "content"));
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
    const thumbnail = item.getElementsByTagNameNS(RssFormatParser.NS.MEDIA, "thumbnail")[0];
    return thumbnail?.getAttribute("url") ?? undefined;
  }
}
