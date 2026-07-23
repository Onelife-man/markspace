import { Injectable } from "@angular/core";
import type { RssFeed, RssItem } from "@app/types/rss.types";

const NS = {
  MEDIA: "http://search.yahoo.com/mrss/",
} as const;

const IMAGE_EXTENSIONS = /\.(jpe?g|png|gif|webp|avif|svg)(\?|$)/i;

@Injectable({
  providedIn: "root",
})
export class RssParserService {
  parse(payload: { xmlString: string; maxItems: number }): RssFeed {
    const doc = new DOMParser().parseFromString(payload.xmlString, "application/xml");

    const parseError = doc.querySelector("parsererror");
    if (parseError) {
      throw new Error(`XML parsing failed: ${parseError.textContent}`);
    }

    const channel = doc.querySelector("channel");
    if (!channel) {
      throw new Error("The RSS document does not contain a <channel> element.");
    }

    const itemsElements = Array.from(channel.querySelectorAll("item"));
    const items: RssItem[] = [];
    for (let i = 0; i < itemsElements.length; i++) {
      if (i >= payload.maxItems) break;
      items.push(this.parseItem({ item: itemsElements[i] }));
    }

    return {
      title: this.childText({ parent: channel, localName: "title" }) ?? "",
      items,
    };
  }

  // ---------------------------------------------------------------------------
  // Item
  // ---------------------------------------------------------------------------

  private parseItem(payload: { item: Element }): RssItem {
    const { item } = payload;
    const descriptionHtml = this.childText({ parent: item, localName: "description" });
    const pubDateRaw = this.childText({ parent: item, localName: "pubDate" });

    const result: RssItem = {
      title: this.childText({ parent: item, localName: "title" }) ?? "",
      link: this.childText({ parent: item, localName: "link" }) ?? "",
    };

    const description = descriptionHtml ? this.stripHtml({ html: descriptionHtml }) : undefined;
    if (description) result.description = description;

    const pubDate = pubDateRaw ? this.parseDate({ raw: pubDateRaw }) : undefined;
    if (pubDate) result.pubDate = pubDate;

    const image = this.resolveImage({ item, descriptionHtml });
    if (image) result.image = image;

    const thumbnail = this.resolveThumbnail({ item });
    if (thumbnail) result.thumbnail = thumbnail;

    return result;
  }

  // ---------------------------------------------------------------------------
  // Image resolvers
  // ---------------------------------------------------------------------------

  /**
   * Full-size image. Sources:
   * 1. <enclosure type="image/...">
   * 2. <media:content> — only if URL points to an image
   * 3. <img> inside HTML in <description>
   */
  private resolveImage(payload: { item: Element; descriptionHtml?: string }): string | undefined {
    const { item, descriptionHtml } = payload;
    // 1. enclosure
    const enclosure = this.findDirectChild({ parent: item, localName: "enclosure" });
    if (enclosure?.getAttribute("type")?.startsWith("image/")) {
      const url = enclosure.getAttribute("url");
      if (url) return url;
    }

    // 2. media:content
    const mediaContents = Array.from(item.getElementsByTagNameNS(NS.MEDIA, "content"));
    for (const el of mediaContents) {
      const url = el.getAttribute("url");
      if (!url) continue;

      const isImageUrl = IMAGE_EXTENSIONS.test(url);
      if (isImageUrl) return url;
    }

    // 3. <img> in description HTML
    if (descriptionHtml) {
      const match = descriptionHtml.match(/<img[^>]+src=["']([^"']+)["']/i);
      if (match?.[1]) return match[1];
    }

    return undefined;
  }

  /**
   * Preview/thumbnail image. Джерело:
   * 1. <media:thumbnail>
   */
  private resolveThumbnail(payload: { item: Element }): string | undefined {
    const { item } = payload;
    const thumbnail = item.getElementsByTagNameNS(NS.MEDIA, "thumbnail")[0];
    const url = thumbnail?.getAttribute("url");
    return url ?? undefined;
  }

  // ---------------------------------------------------------------------------
  // DOM helpers
  // ---------------------------------------------------------------------------

  /**
   * Returns the textContent of the direct child element with the specified localName.
   * Important: we are looking for direct children so that, for example,
   * <channel> > <title> does not conflict with <item> > <title>.
   */
  private childText(payload: { parent: Element; localName: string }): string | undefined {
    const { parent, localName } = payload;
    return this.findDirectChild({ parent, localName })?.textContent?.trim() ?? undefined;
  }

  private findDirectChild(payload: { parent: Element; localName: string }): Element | undefined {
    const { parent, localName } = payload;
    for (const child of Array.from(parent.children)) {
      if (child.localName === localName) return child;
    }
    return undefined;
  }

  // ---------------------------------------------------------------------------
  // Utilities
  // ---------------------------------------------------------------------------

  private stripHtml(payload: { html: string }): string {
    const { html } = payload;
    if (!html?.trim()) return "";
    const div = document.createElement("div");
    div.innerHTML = html;
    return (div.textContent ?? div.innerText ?? "").replace(/\s+/g, " ").trim();
  }

  private parseDate(payload: { raw: string }): Date | undefined {
    const { raw } = payload;
    if (!raw) return undefined;
    const date = new Date(raw);
    return isNaN(date.getTime()) ? undefined : date;
  }
}
