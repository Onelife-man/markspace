export interface RssFeed {
  title: string;
  items: RssItem[];
}

export interface RssItem {
  title: string;
  link: string;
  description?: string;
  pubDate?: Date;
  image?: string;
  thumbnail?: string;
}
