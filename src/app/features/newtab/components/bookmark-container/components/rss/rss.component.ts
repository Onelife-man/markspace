import { FaviconComponent } from "../favicon/favicon.component";
import { RssParser2Service } from "./services/rss-parser-2.service";
import { DatePipe, NgTemplateOutlet } from "@angular/common";
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from "@angular/core";
import { takeUntilDestroyed, toObservable } from "@angular/core/rxjs-interop";
import { DEFAULT_RSS_SETTINGS, rssGridSizeClasses } from "@app/constants/bookmark.constants";
import { BookmarksFacadeService } from "@app/domains/bookmarks/data-access/bookmarks-facade.service";
import { ContextMenuDirective } from "@app/shared/directives/context-menu/context-menu.directive";
import type { Bookmark, RssImageSize } from "@app/types/bookmarks.types";
import type { RssFeed } from "@app/types/rss.types";
import { cn } from "@app/utils/tailwind.utils";
import { LucideChevronDown, LucideRss } from "@lucide/angular";
import { TranslatePipe, TranslateService } from "@ngx-translate/core";
import { catchError, distinctUntilChanged, filter, from, of, switchMap, take } from "rxjs";

@Component({
  selector: "app-rss",
  imports: [
    ContextMenuDirective,
    LucideChevronDown,
    LucideRss,
    NgTemplateOutlet,
    FaviconComponent,
    DatePipe,
    TranslatePipe,
  ],
  templateUrl: "./rss.component.html",
  styleUrl: "./rss.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RssComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly rssParser2Service = inject(RssParser2Service);
  private readonly bookmarksFacade = inject(BookmarksFacadeService);
  private readonly transService = inject(TranslateService);
  // ==================== Inputs ===================================================
  public readonly bookmark = input<Bookmark>();
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  // ==================== State ====================================================
  protected readonly feed = signal<RssFeed | null>(null);
  protected readonly isRssLoaded = signal(false);
  // ==================== Computed =================================================
  private readonly rssCollapsed$ = toObservable(computed(() => this.bookmark()?.rssCollapsed));
  protected readonly rssClasses = computed(() =>
    cn("overflow-hidden rounded-sm bg-white text-primary-600 dark:bg-primary-800 dark:text-primary-300", {
      // "shadow-sm": !this.isSubGroup(), // TODO: if inside column
    }),
  );
  protected readonly rssContainerClasses = computed(() => {
    const bookmark = this.bookmark();
    if (!bookmark) return "";
    return cn("grid transition-[grid-template-rows] duration-200 ease-in-out pl-2", {
      "grid-rows-[0fr]": bookmark.rssCollapsed,
      "grid-rows-[1fr]": !bookmark.rssCollapsed,
    });
  });
  protected readonly rssListClasses = computed(() => {
    const bookmark = this.bookmark();
    if (!bookmark) return "";
    const imageSize: RssImageSize = bookmark.rssImageSize ?? DEFAULT_RSS_SETTINGS.rssImageSize ?? 128;
    return cn(bookmark.rssDisplayType === "grid" ? rssGridSizeClasses[imageSize] : "flex flex-col");
  });
  protected readonly locale = computed(() => this.transService.getCurrentLang());
  // ==================== Lifecycle ================================================
  constructor() {
    toObservable(this.bookmark)
      .pipe(
        distinctUntilChanged((prev, curr) => prev?.url === curr?.url && prev?.rssMaxItems === curr?.rssMaxItems),
        switchMap(bookmark => {
          this.feed.set(null);
          this.isRssLoaded.set(false);
          if (!bookmark) {
            return of(null);
          }

          return this.rssCollapsed$.pipe(
            filter(collapsed => collapsed === false),
            take(1),
            switchMap(() => {
              const maxItems = bookmark.rssMaxItems ?? DEFAULT_RSS_SETTINGS.rssMaxItems ?? 10;
              return from(fetch(bookmark.url).then(r => r.text())).pipe(
                switchMap(xmlString => of(this.rssParser2Service.parse({ xmlString, maxItems }))),
                catchError(error => {
                  console.error("Error fetching RSS feed:", error);
                  return of(null);
                }),
              );
            }),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe(feed => {
        this.feed.set(feed);
        this.isRssLoaded.set(true);
      });
  }
  // ==================== Event Handlers ===========================================
  protected collapseExpandRss() {
    const bookmark = this.bookmark();
    if (!bookmark) {
      return;
    }
    const newCollapseValue = !bookmark.rssCollapsed;
    this.bookmarksFacade.updateBookmark({ bookmarkId: bookmark.id, update: { rssCollapsed: newCollapseValue } });
  }
  // ==================== Methods ==================================================
  protected getDateFormat(date: Date): string {
    const now = new Date();
    const isToday =
      now.getFullYear() === date.getFullYear() &&
      now.getMonth() === date.getMonth() &&
      now.getDate() === date.getDate();
    return isToday ? "shortTime" : "shortDate";
  }
  // ==================== ControlValueAccessor =====================================
}
