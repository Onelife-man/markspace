import { ChangeDetectionStrategy, Component, computed, inject } from "@angular/core";
import { toSignal } from "@angular/core/rxjs-interop";
import { APP_LANGUAGES_WITH_LABEL } from "@app/constants/app.constants";
import { SettingsFacadeService } from "@app/domains/settings";
import { SelectComponent } from "@app/shared/components";
import type { LanguageOption } from "@app/types/settings";
import { TranslatePipe } from "@ngx-translate/core";

@Component({
  selector: "app-language-settings",
  imports: [TranslatePipe, SelectComponent],
  templateUrl: "./language-settings.component.html",
  styleUrl: "./language-settings.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageSettingsComponent {
  public readonly items = APP_LANGUAGES_WITH_LABEL;
  public readonly defaultValue = computed(() => {
    const language = this.language();
    return this.items.find(item => item.value === language);
  });

  private readonly settingsFacade = inject(SettingsFacadeService);

  public readonly language = toSignal(this.settingsFacade.selectLanguage$);

  public changeLanguage(language: LanguageOption): void {
    this.settingsFacade.changeLanguage({ language: language.value });
  }
}
