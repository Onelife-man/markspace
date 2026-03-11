import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { BookmarksFacade } from "@app/domains/bookmarks";
import { ButtonComponent } from "@app/shared/components";
import { TranslatePipe } from "@ngx-translate/core";
import { LucideAngularModule, LucidePlus, LucideSettings } from "lucide-angular";

@Component({
  selector: "app-navigation",
  imports: [LucideAngularModule, TranslatePipe, ButtonComponent],
  templateUrl: "./navigation.component.html",
  styleUrl: "./navigation.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: "block p-0.5" },
})
export class NavigationComponent {
  private readonly bookmarksFacade = inject(BookmarksFacade);

  protected readonly icons = { plus: LucidePlus, settings: LucideSettings };

  public readonly pages = toSignal(this.bookmarksFacade.pages$, { initialValue: [] });

  public addPage() {
    console.log("add page");
  }
}
