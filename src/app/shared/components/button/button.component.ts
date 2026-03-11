import { NgTemplateOutlet } from "@angular/common";
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, input, output } from "@angular/core";
import { RouterLink, RouterLinkActive } from "@angular/router";
import {
  type ButtonTarget,
  type ButtonIconPosition,
  type ButtonSeverity,
  type ButtonSize,
  type ButtonType,
  type ButtonVariant,
} from "@app/types/button";
import { cn } from "@app/utils";
import { LucideAngularModule, LucideLoaderCircle, type LucideIconData } from "lucide-angular";
import {
  buttonDisabledBaseClasses,
  buttonDisabledClasses,
  iconPosClasses,
  iconSizeMap,
  linkDisabledBaseClasses,
  linkDisabledClasses,
  routerLinkActiveClasses,
  sizeClasses,
  sizeClassesIconOnly,
  variantClasses,
} from "src/app/constants";

@Component({
  selector: "app-button",
  imports: [LucideAngularModule, RouterLink, RouterLinkActive, NgTemplateOutlet],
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
  public readonly icon = input<LucideIconData>();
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
      buttonDisabledClasses[this.severity()][this.variant()],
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
      linkDisabledClasses[this.severity()][this.variant()],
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
