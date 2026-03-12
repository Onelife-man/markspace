import { Overlay, type OverlayRef } from "@angular/cdk/overlay";
import { ComponentPortal } from "@angular/cdk/portal";
import {
  ComponentRef,
  Directive,
  ElementRef,
  HostListener,
  inject,
  input,
  ViewContainerRef,
  type OnDestroy,
} from "@angular/core";
import { ContextMenuComponent } from "@app/shared/components";
import type { ContextMenuPayloadMap, ContextMenuTarget } from "@app/types/context-menu";

type ContextMenuTrigger = "click" | "contextmenu";

@Directive({
  selector: "[appContextMenu]",
})
export class ContextMenuDirective<T extends ContextMenuTarget> implements OnDestroy {
  private readonly overlay = inject(Overlay);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly elementRef = inject(ElementRef);

  public readonly appContextMenu = input.required<T>();
  public readonly contextMenuTrigger = input<ContextMenuTrigger>("contextmenu");
  public readonly contextMenuPayload = input.required<ContextMenuPayloadMap[T]>();

  private overlayRef: OverlayRef | null = null;

  @HostListener("click", ["$event"])
  onclick(event: MouseEvent): void {
    if (this.contextMenuTrigger() !== "click") {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    const isKeyboardClick = event.detail === 0;
    this.open(event, isKeyboardClick);
  }

  @HostListener("contextmenu", ["$event"])
  onRightClick(event: MouseEvent): void {
    if (this.contextMenuTrigger() !== "contextmenu") {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.open(event);
  }

  @HostListener("keydown", ["$event"])
  onKeyDown(event: KeyboardEvent): void {
    const isContextMenuShortcut = event.key === "F10" && event.shiftKey;
    if (isContextMenuShortcut) {
      event.preventDefault();
      event.stopPropagation();
      this.open(null, true);
    }
  }

  private open(event: MouseEvent | null, useElementAnchor = false): void {
    this.close();

    const positionStrategy =
      useElementAnchor || !event
        ? this.overlay
            .position()
            .flexibleConnectedTo(this.elementRef)
            .withPositions([
              { originX: "start", originY: "bottom", overlayX: "start", overlayY: "top" },
              { originX: "start", originY: "top", overlayX: "start", overlayY: "bottom" },
            ])
        : this.overlay
            .position()
            .flexibleConnectedTo({ x: event.clientX, y: event.clientY })
            .withPositions([
              { originX: "start", originY: "top", overlayX: "start", overlayY: "top" },
              { originX: "start", originY: "bottom", overlayX: "start", overlayY: "bottom" },
              { originX: "end", originY: "top", overlayX: "end", overlayY: "top" },
              { originX: "end", originY: "bottom", overlayX: "end", overlayY: "bottom" },
            ]);

    const backdrop = this.overlayRef?.backdropElement;

    backdrop?.addEventListener("contextmenu", (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
    });

    this.overlayRef = this.overlay.create({
      positionStrategy,
      scrollStrategy: this.overlay.scrollStrategies.close(),
      hasBackdrop: true,
      // backdropClass: "cdk-overlay-transparent-backdrop",
    });

    this.overlayRef.backdropClick().subscribe({
      next: () => this.close(),
    });

    this.overlayRef.keydownEvents().subscribe({
      next: (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          this.close();
        }
      },
    });

    const portal = new ComponentPortal(ContextMenuComponent<T>, this.viewContainerRef);
    const componentRef: ComponentRef<ContextMenuComponent<T>> = this.overlayRef.attach(portal);

    componentRef.instance.contextTarget.set(this.appContextMenu());
    componentRef.instance.payload.set(this.contextMenuPayload());

    componentRef.instance.itemClicked.subscribe(() => this.close());
  }

  private close(): void {
    if (this.overlayRef) {
      this.overlayRef.dispose();
      this.overlayRef = null;
      this.elementRef.nativeElement.focus();
    }
  }

  ngOnDestroy(): void {
    this.close();
  }
}
