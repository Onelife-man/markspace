import { ChangeDetectionStrategy, Component } from "@angular/core";
import { RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { TranslatePipe } from "@ngx-translate/core";
import { LucideAngularModule, LucideChevronLeft, LucideLanguages, LucidePaintRoller } from "lucide-angular";

@Component({
  selector: "app-settings",
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideAngularModule, TranslatePipe],
  templateUrl: "./settings.component.html",
  styleUrl: "./settings.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
  public readonly icons = {
    LucideChevronLeft,
    LucideLanguages,
    LucidePaintRoller,
  };
}
