import { NgTemplateOutlet } from "@angular/common";
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ContentChild,
  input,
  output,
  TemplateRef,
} from "@angular/core";
import { RouterLink, RouterLinkActive } from "@angular/router";
import {
  buttonDisabledBaseClasses,
  iconPosClasses,
  iconSizeMap,
  linkDisabledBaseClasses,
  routerLinkActiveClasses,
  sizeClasses,
  sizeClassesIconOnly,
  variantClasses,
} from "@app/constants/button.const";
import {
  type ButtonTarget,
  type ButtonIconPosition,
  type ButtonSeverity,
  type ButtonSize,
  type ButtonType,
  type ButtonVariant,
} from "@app/types/button";
import { cn } from "@app/utils";
import { LucideDynamicIcon, LucideLoaderCircle, type LucideIcon } from "@lucide/angular";

/**
 * @class ButtonComponent
 * @selector app-button
 * @description A custom button component.
 * @property {ButtonType} `type` - The type of button (default: "button").
 * @property {boolean} `disabled` - Whether the button is disabled (default: false).
 * @property {string[]} `route` - The route to navigate to when the button is clicked.
 * @property {ButtonTarget} `target` - The target of the link (default: "_self").
 * @property {boolean} `loading` - Whether the button is loading (default: false).
 * @property {string} `label` - The label of the button (default: null).
 * @property {string} `ariaLabel` - The aria label of the button (default: null).
 * @property {LucideIconData} `icon` - The icon of the button (default: null).
 * @property {ButtonSeverity} `severity` - The severity of the button (default: "primary").
 * @property {ButtonVariant} `variant` - The variant of the button (default: "solid").
 * @property {ButtonSize} `size` - The size of the button (default: "medium").
 * @property {ButtonIconPosition} `iconPos` - The position of the icon (default: "left").
 * @property {boolean} `raised` - Whether the button is raised (default: false).
 * @property {boolean} `rounded` - Whether the button is rounded (default: false).
 * @property {boolean} `fluid` - Whether the button is fluid (default: false).
 * @property {EventEmitter<void>} `clicked` - Emitted when the button is clicked.
 * @property {EventEmitter<void>} `focused` - Emitted when the button is focused.
 * @property {EventEmitter<void>} `blurred` - Emitted when the button is blurred.
 * @property {TemplateRef<unknown>} `templateRef` - The template of the button.
 */
@Component({
  selector: "app-button",
  imports: [RouterLink, RouterLinkActive, NgTemplateOutlet, LucideDynamicIcon],
  templateUrl: "./button.component.html",
  styleUrl: "./button.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonComponent {
  // ==================== Static ===================================================
  static readonly icons = { loading: LucideLoaderCircle };
  // ==================== Dependencies =============================================
  // ==================== Inputs ===================================================
  public readonly type = input<ButtonType>("button");
  public readonly disabled = input(false, { transform: booleanAttribute });
  public readonly route = input<string[]>();
  public readonly target = input<ButtonTarget>("_self");
  public readonly loading = input(false, { transform: booleanAttribute });
  public readonly label = input<string>();
  public readonly ariaLabel = input<string>();
  public readonly icon = input<LucideIcon>();
  public readonly severity = input<ButtonSeverity>("primary");
  public readonly variant = input<ButtonVariant>("solid");
  public readonly size = input<ButtonSize>("medium");
  public readonly iconPos = input<ButtonIconPosition>("left");
  public readonly raised = input(false, { transform: booleanAttribute });
  public readonly rounded = input(false, { transform: booleanAttribute });
  public readonly fluid = input(false, { transform: booleanAttribute });
  // ==================== Outputs ==================================================
  public readonly clicked = output<void>();
  public readonly focused = output<void>();
  public readonly blurred = output<void>();
  // ==================== View Queries =============================================
  @ContentChild("templateRef") templateRef?: TemplateRef<unknown>;
  // ==================== State ====================================================
  // ==================== Computed =================================================
  public readonly computedLabel = computed(() => this.ariaLabel() ?? this.label());
  public readonly iconComputed = computed(() =>
    this.loading() ? ButtonComponent.icons.loading : this.icon() ? this.icon() : null,
  );
  public readonly iconSize = computed(() => iconSizeMap[this.size()]);
  public readonly isIconOnly = computed(() => !!this.icon() && !this.label());
  public readonly buttonClasses = computed(() =>
    cn(
      "flex items-center justify-center cursor-pointer select-none",
      variantClasses[this.severity()][this.variant()],
      this.isIconOnly() ? sizeClassesIconOnly[this.size()] : sizeClasses[this.size()],
      iconPosClasses[this.iconPos()],
      this.rounded() ? "rounded-full" : "rounded-sm",
      this.raised() ? "shadow-sm" : "",
      this.fluid() ? "w-full" : "w-fit",
      this.loading() ? "pointer-events-none animate-spin" : "",
      buttonDisabledBaseClasses,
    ),
  );
  public readonly linkClasses = computed(() =>
    cn(
      "flex items-center justify-center cursor-pointer select-none",
      variantClasses[this.severity()][this.variant()],
      this.isIconOnly() ? sizeClassesIconOnly[this.size()] : sizeClasses[this.size()],
      iconPosClasses[this.iconPos()],
      this.rounded() ? "rounded-full" : "rounded-sm",
      this.raised() ? "shadow-sm" : "",
      this.fluid() ? "w-full" : "w-fit",
      this.loading() ? "pointer-events-none animate-spin" : "",
      linkDisabledBaseClasses,
    ),
  );
  // ==================== Lifecycle ================================================
  // ==================== Public Methods ===========================================
  public getLinkClasses(isActive: boolean) {
    return isActive
      ? cn(this.linkClasses(), routerLinkActiveClasses[this.severity()][this.variant()])
      : this.linkClasses();
  }
  // ==================== Private Methods ==========================================
}
