import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { APP_LANGUAGES_WITH_LABEL } from "@app/constants";
import { SettingsFacadeService } from "@app/domains/settings";
import { DropdownListComponent } from "@app/shared/components";
import type { Language } from "@app/types/settings";
import { TranslatePipe } from "@ngx-translate/core";

@Component({
  selector: "app-language-settings",
  imports: [DropdownListComponent, TranslatePipe],
  templateUrl: "./language-settings.component.html",
  styleUrl: "./language-settings.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageSettingsComponent {
  public readonly items = APP_LANGUAGES_WITH_LABEL;

  private readonly settingsFacade = inject(SettingsFacadeService);

  public readonly language = toSignal(this.settingsFacade.selectLanguage$);

  public changeLanguage(language: Language): void {
    this.settingsFacade.changeLanguage({ language });
  }
}
