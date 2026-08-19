import { BookmarkSearchComponent } from "./components/bookmark-search/bookmark-search.component";
import { PageNavComponent } from "./components/page-nav/page-nav.component";
import { ChangeDetectionStrategy, Component } from "@angular/core";
import { ButtonComponent } from "@app/shared/components/button/button.component";
import { LucideSettings } from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";

@Component({
  selector: "app-header",
  imports: [PageNavComponent, BookmarkSearchComponent, ButtonComponent, TranslatePipe],
  templateUrl: "./header.component.html",
  styleUrl: "./header.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class:
      "text-primary-600 dark:bg-primary-800 dark:text-primary-300  rounded-sm bg-white p-2 shadow-sm flex items-start justify-between gap-2",
  },
})
export class HeaderComponent {
  protected readonly icons = { settings: LucideSettings };
}
