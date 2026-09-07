import { ToastComponent } from "./components/toast/toast.component";
import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { ToastService } from "@app/core/services/toast.service";

@Component({
  selector: "app-toast-container",
  imports: [ToastComponent],
  templateUrl: "./toast-container.component.html",
  styleUrl: "./toast-container.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastContainerComponent {
  protected readonly toastService = inject(ToastService);
}
