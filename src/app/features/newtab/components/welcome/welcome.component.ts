import { ChangeDetectionStrategy, Component } from "@angular/core";
import { APP_GITHUB, APP_MAIL } from "@app/constants/app.constants";
import { LogoComponent, ButtonComponent, LanguageSelectComponent } from "@app/shared/components";
import {
  LucideChevronRight,
  LucideFolder,
  LucideMessageCircleQuestionMark,
  LucideSettings,
  LucideTriangleAlert,
} from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";

@Component({
  selector: "app-welcome",
  imports: [
    LogoComponent,
    LucideFolder,
    LucideChevronRight,
    LucideTriangleAlert,
    LucideSettings,
    LucideMessageCircleQuestionMark,
    ButtonComponent,
    LanguageSelectComponent,
    TranslatePipe,
  ],
  templateUrl: "./welcome.component.html",
  styleUrl: "./welcome.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WelcomeComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly appMail = APP_MAIL;
  protected readonly appGithub = APP_GITHUB;
  // ==================== State ====================================================
  // ==================== Computed =================================================
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  // ==================== Methods ==================================================
  // ==================== ControlValueAccessor =====================================
}
