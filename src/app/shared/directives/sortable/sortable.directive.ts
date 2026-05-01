import { Directive, ElementRef, inject, input, output, type AfterViewInit, type OnDestroy } from "@angular/core";
import Sortable, { type SortableEvent, type Options } from "sortablejs";

@Directive({
  selector: "[appSortable]",
})
export class SortableDirective implements AfterViewInit, OnDestroy {
  private readonly elementRef = inject(ElementRef);

  public readonly options = input<Options>({}, { alias: "appSortable" });

  public readonly sortEnd = output<SortableEvent>();

  private sortable?: Sortable;

  ngAfterViewInit(): void {
    this.sortable = Sortable.create(this.elementRef.nativeElement, {
      sort: true,
      animation: 150,
      delay: 150,
      forceFallback: true,
      fallbackOnBody: true,
      ...this.options(),
      onEnd: event => {
        this.sortEnd.emit(event);
        this.options().onEnd?.(event);
      },
    });
  }

  ngOnDestroy(): void {
    this.sortable?.destroy();
  }
}
