import { AtomFormatParser } from "./rss-parsers/atom-format-parser";
import { RdfFormatParser } from "./rss-parsers/rdf-format-parser";
import { RssFormatParser } from "./rss-parsers/rss-format-parser";
import type { FeedFormat, FeedFormatParser } from "./rss-parsers/rss-parsers.types";
import { Injectable } from "@angular/core";
import type { RssFeed } from "@app/types/rss.types";

@Injectable({
  providedIn: "root",
})
export class RssParser2Service {
  private readonly parsers: Record<FeedFormat, FeedFormatParser> = {
    rss: new RssFormatParser(),
    rdf: new RdfFormatParser(),
    atom: new AtomFormatParser(),
  };

  public parse(payload: { xmlString: string; maxItems: number }): RssFeed {
    const doc = new DOMParser().parseFromString(payload.xmlString, "application/xml");

    const parseError = doc.querySelector("parsererror");
    if (parseError) {
      throw new Error(`XML parsing failed: ${parseError.textContent}`);
    }

    const format = this.detectFormat({ doc });
    return this.parsers[format].parse({ doc, maxItems: payload.maxItems });
  }

  private detectFormat(payload: { doc: Document }): FeedFormat {
    const root = payload.doc.documentElement;
    if (!root) {
      throw new Error("The document has no root element.");
    }

    const localName = root.localName.toLowerCase();
    console.log(`localName: ${localName}`);
    if (localName === "rdf") return "rdf";
    if (localName === "rss") return "rss";
    if (localName === "feed") return "atom";

    throw new Error(`Unsupported feed format: root element is <${root.tagName}>.`);
  }
}
