import { BookmarksApiService } from "./bookmarks-api.service";
import { inject, Injectable } from "@angular/core";
import { DEFAULT_GROUP_SETTINGS } from "@app/constants/group.constants";
import { BookmarksEventsService } from "@app/core/services/bookmarks-events.service";
import { StorageService } from "@app/core/services/storage.service";
import type { FullBookmarkSettings } from "@app/types/bookmarks.types";
import type { GroupSettings } from "@app/types/groups.types";

interface DemoBookmark {
  title: string;
  url: string;
  groupId: string;
}

const group2Settings: Partial<GroupSettings> = {
  collapse: false,
  bookmarksIconSize: 16,
  bookmarksType: "cloud",
  bookmarksDisplayMode: "icon-and-title",
};
const group3Settings: Partial<GroupSettings> = {
  collapse: false,
  bookmarksIconSize: 32,
  bookmarksType: "cloud",
  bookmarksDisplayMode: "icon-and-title",
};
const group4Settings: Partial<GroupSettings> = {
  collapse: false,
  bookmarksIconSize: 96,
  bookmarksType: "grid",
  bookmarksDisplayMode: "icon-and-title",
};
const group5Settings: Partial<GroupSettings> = {
  collapse: false,
  bookmarksIconSize: 128,
  bookmarksType: "grid",
  bookmarksDisplayMode: "icon-only",
};

const rssSettings: FullBookmarkSettings = {
  isRss: true,
  rssCollapsed: false,
  rssDisplayType: "detailed-list",
  rssImageSize: 256,
  rssMaxItems: 6,
  rssShowDate: true,
  rssShowDescription: true,
  rssShowImage: true,
};

// ! ОБРОБКА ПОМИЛОК

@Injectable({
  providedIn: "root",
})
export class DemoStructureService {
  private readonly bookmarksApiService = inject(BookmarksApiService);
  private readonly storageService = inject(StorageService);
  private readonly bookmarksEventsService = inject(BookmarksEventsService);

  public async seed(): Promise<void> {
    const page = await this.createTracked(() => this.bookmarksApiService.addPage({ title: "Home" }));

    const column1 = await this.createTracked(() => this.bookmarksApiService.addColumn({ pageId: page.id }));
    const column2 = await this.createTracked(() => this.bookmarksApiService.addColumn({ pageId: page.id }));
    const column3 = await this.createTracked(() => this.bookmarksApiService.addColumn({ pageId: page.id }));
    const column4 = await this.createTracked(() => this.bookmarksApiService.addColumn({ pageId: page.id }));

    const group1 = await this.createTracked(() =>
      this.bookmarksApiService.addGroup({ parentId: column1.id, title: "Search & Reference" }),
    );
    const group1_1 = await this.createTracked(() =>
      this.bookmarksApiService.addGroup({ parentId: group1.id, title: "Search" }),
    );
    const group1_2 = await this.createTracked(() =>
      this.bookmarksApiService.addGroup({ parentId: group1.id, title: "References" }),
    );
    const group2 = await this.createTracked(() =>
      this.bookmarksApiService.addGroup({ parentId: column2.id, title: "Privacy" }),
    );
    const group3 = await this.createTracked(() =>
      this.bookmarksApiService.addGroup({ parentId: column2.id, title: "Tools" }),
    );
    const group4 = await this.createTracked(() =>
      this.bookmarksApiService.addGroup({ parentId: column3.id, title: "Community" }),
    );
    const group5 = await this.createTracked(() =>
      this.bookmarksApiService.addGroup({ parentId: column3.id, title: "Cooking" }),
    );
    const group6 = await this.createTracked(() =>
      this.bookmarksApiService.addGroup({ parentId: column4.id, title: "RSS" }),
    );

    const demoBookmarks: DemoBookmark[] = [
      { title: "Brave", url: "https://search.brave.com/", groupId: group1_1.id },
      { title: "StartPage", url: "https://www.startpage.com/", groupId: group1_1.id },
      { title: "Ecosia", url: "https://www.ecosia.org/", groupId: group1_1.id },

      { title: "Wikipedia", url: "https://www.wikipedia.org/", groupId: group1_2.id },
      { title: "Internet Archive", url: "https://archive.org/", groupId: group1_2.id },

      { title: "Proton VPN", url: "https://protonvpn.com/", groupId: group2.id },
      { title: "Proton Mail", url: "https://proton.me/mail", groupId: group2.id },

      { title: "Joplin", url: "https://joplinapp.org/", groupId: group3.id },
      { title: "Bitwarden", url: "https://bitwarden.com/", groupId: group3.id },
      { title: "AlternativeTo", url: "https://alternativeto.net/", groupId: group3.id },

      { title: "Reddit", url: "https://www.reddit.com/", groupId: group4.id },
      { title: "Signal", url: "https://signal.org/", groupId: group4.id },

      { title: "Cookpad", url: "https://cookpad.com/", groupId: group5.id },
    ];

    const demoBookmarksPromises = demoBookmarks.map(({ title, url, groupId }) => {
      this.bookmarksEventsService.registerInternalCreate();
      return this.bookmarksApiService.addBookmark({ title, url, groupId });
    });

    await Promise.all(demoBookmarksPromises);

    this.bookmarksEventsService.registerInternalCreate();
    const demoRss = await this.bookmarksApiService.addBookmark({
      title: "NASA 'Image of the Day' RSS",
      url: "https://www.nasa.gov/feeds/iotd-feed/",
      groupId: group6.id,
    });

    await this.storageService.setOverridesSettings({
      settings: {
        pages: {},
        columns: {},
        groups: {
          [group2.id]: { ...DEFAULT_GROUP_SETTINGS, ...group2Settings },
          [group3.id]: { ...DEFAULT_GROUP_SETTINGS, ...group3Settings },
          [group4.id]: { ...DEFAULT_GROUP_SETTINGS, ...group4Settings },
          [group5.id]: { ...DEFAULT_GROUP_SETTINGS, ...group5Settings },
        },
        bookmarks: {
          [demoRss.id]: rssSettings,
        },
      },
    });

    await this.storageService.setIsDemoStructureSeeded();
  }

  private async createTracked<T>(fn: () => Promise<T>): Promise<T> {
    this.bookmarksEventsService.registerInternalCreate();
    return fn();
  }
}
