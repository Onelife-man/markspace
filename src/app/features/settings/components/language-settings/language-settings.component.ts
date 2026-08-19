import { ChangeDetectionStrategy, Component } from "@angular/core";
import { LanguageSelectComponent } from "@app/shared/components/language-select/language-select.component";
import { TranslatePipe } from "@ngx-translate/core";

@Component({
  selector: "app-language-settings",
  imports: [TranslatePipe, LanguageSelectComponent],
  templateUrl: "./language-settings.component.html",
  styleUrl: "./language-settings.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageSettingsComponent {}
