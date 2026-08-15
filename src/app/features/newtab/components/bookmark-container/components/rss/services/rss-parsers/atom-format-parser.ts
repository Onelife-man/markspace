import { IMAGE_EXTENSIONS } from "./rss-parsers.constants";
import { childText, parseDate, stripHtml } from "./rss-parsers.helpers";
import type { FeedFormatParser } from "./rss-parsers.types";
import type { RssFeed, RssItem } from "@app/types/rss.types";

export class AtomFormatParser implements FeedFormatParser {
  private static readonly NS = {
    MEDIA: "http://search.yahoo.com/mrss/",
  } as const;

  public parse(payload: { doc: Document; maxItems: number }): RssFeed {
    const { doc, maxItems } = payload;

    const feedRoot = doc.documentElement;

    const entryElements = Array.from(feedRoot.children)
      .filter(el => el.localName === "entry")
      .slice(0, maxItems);

    return {
      title: childText({ parent: feedRoot, localName: "title" }) ?? "",
      items: entryElements.map(entry => this.parseEntry({ entry })),
    };
  }

  private parseEntry(payload: { entry: Element }): RssItem {
    const { entry } = payload;
    const summary = childText({ parent: entry, localName: "summary" });
    const content = childText({ parent: entry, localName: "content" });
    const descriptionHtml = summary || content;

    const result: RssItem = {
      title: childText({ parent: entry, localName: "title" }) ?? "",
      link: this.resolveLink({ entry }),
    };

    const description = descriptionHtml ? stripHtml({ html: descriptionHtml }) : undefined;
    if (description) result.description = description;

    const pubDate = this.resolveDate({ entry });
    if (pubDate) result.pubDate = pubDate;

    const image = this.resolveImage({ entry, contentHtml: content });
    if (image) result.image = image;

    const thumbnail = this.resolveThumbnail({ entry });
    if (thumbnail) result.thumbnail = thumbnail;

    return result;
  }

  private resolveLink(payload: { entry: Element }): string {
    const { entry } = payload;
    const links = Array.from(entry.children).filter(el => el.localName === "link");
    const alternate = links.find(el => el.getAttribute("rel") ?? "alternate" === "alternate");
    return (alternate ?? links[0])?.getAttribute("href") ?? "";
  }

  private resolveDate(payload: { entry: Element }): Date | undefined {
    const { entry } = payload;
    const raw =
      childText({ parent: entry, localName: "published" }) || childText({ parent: entry, localName: "updated" });
    return raw ? parseDate({ raw }) : undefined;
  }

  private resolveImage(payload: { entry: Element; contentHtml?: string }): string | undefined {
    const { entry, contentHtml } = payload;

    const links = Array.from(entry.children).filter(el => el.localName === "link");
    const enclosure = links.find(
      el => el.getAttribute("rel") === "enclosure" && el.getAttribute("type")?.startsWith("image/"),
    );
    const href = enclosure?.getAttribute("href");
    if (href) return href;

    const mediaContents = Array.from(entry.getElementsByTagNameNS(AtomFormatParser.NS.MEDIA, "content"));
    for (const el of mediaContents) {
      const url = el.getAttribute("url");
      if (url && IMAGE_EXTENSIONS.test(url)) return url;
    }

    if (contentHtml) {
      const match = contentHtml.match(/<img[^>]+src=["']([^"']+)["']/i);
      if (match?.[1]) return match[1];
    }

    return undefined;
  }

  private resolveThumbnail(payload: { entry: Element }): string | undefined {
    const { entry } = payload;
    const thumbnail = entry.getElementsByTagNameNS(AtomFormatParser.NS.MEDIA, "thumbnail")[0];
    return thumbnail?.getAttribute("url") ?? undefined;
  }
}
