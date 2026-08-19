import { LocationPickerComponent } from "./components/location-picker/location-picker.component";
import { NgTemplateOutlet } from "@angular/common";
import { ChangeDetectionStrategy, Component, computed, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators, type FormControl, type FormGroup } from "@angular/forms";
import { BookmarksApiService } from "@app/domains/bookmarks/data-access/bookmarks-api.service";
import { ButtonComponent } from "@app/shared/components/button/button.component";
import { InputComponent } from "@app/shared/components/input/input.component";
import { type ColumnNode } from "@app/types/columns.types";
import { type GroupNode } from "@app/types/groups.types";
import { type PageNode } from "@app/types/pages.types";
import { type LocationSelection } from "@app/types/popup.types";
import { StorageKey } from "@app/types/storage.types";
import { flattenBookmarks } from "@app/utils/bookmark-transformer.util";
import { TranslatePipe } from "@ngx-translate/core";
import { forkJoin } from "rxjs";

type Form = FormGroup<{
  title: FormControl<string>;
  url: FormControl<string>;
}>;

const STORAGE_KEY = StorageKey.LATEST_SELECTION;

@Component({
  selector: "app-popup",
  imports: [
    NgTemplateOutlet,
    ReactiveFormsModule,
    InputComponent,
    LocationPickerComponent,
    ButtonComponent,
    TranslatePipe,
  ],
  templateUrl: "./popup.component.html",
  styleUrl: "./popup.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: "block bg-primary-100 text-primary-900 dark:bg-primary-800 dark:text-primary-200 transition-colors",
  },
})
export class PopupComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly bookmarksApiService = inject(BookmarksApiService);
  private readonly fb = inject(FormBuilder);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  // ==================== State ====================================================
  protected readonly isLoading = signal(true);
  protected readonly currentTab = signal<browser.tabs.Tab | undefined>(undefined);
  protected readonly location = signal<LocationSelection | null>(null);
  // protected readonly initialGroupId = signal<string | null>(null);
  protected readonly initialSelection = signal<LocationSelection | null>(null);
  protected readonly pages = signal<PageNode[]>([]);
  protected readonly columns = signal<ColumnNode[]>([]);
  protected readonly groups = signal<GroupNode[]>([]);
  protected form: Form | undefined;
  // ==================== Computed =================================================
  protected readonly faviconUrl = computed(() => this.currentTab()?.favIconUrl);
  protected readonly canSave = computed(() => !!this.location() && this.form?.valid);
  // ==================== Lifecycle ================================================
  constructor() {
    forkJoin([this.getCurrentTab(), this.getLatestSelection(), this.getBookmarks()]).subscribe({
      next: ([tabs, storage, bookmarks]) => {
        console.log(tabs, storage, bookmarks);
        const tab = tabs[0];
        this.currentTab.set(tab);

        const stored = storage[STORAGE_KEY];
        if (stored) {
          this.initialSelection.set(stored);
        }

        this.pages.set(bookmarks.pagesNode);
        this.columns.set(bookmarks.columnsNode);
        this.groups.set(bookmarks.groupsNode);

        const { title, url } = tab;
        if (title && url) {
          this.initForm({ title, url });
        }

        this.isLoading.set(false);
      },
    });
  }
  // ==================== Event Handlers ===========================================
  protected onLocationChange(payload: { selection: LocationSelection | null }): void {
    console.log(payload.selection);
    this.location.set(payload.selection);
  }

  protected async saveBookmark(): Promise<void> {
    const location = this.location();
    if (!this.form || !location) return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { title, url } = this.form.getRawValue();
    const { groupId } = location;

    await this.bookmarksApiService.addBookmark({ title, url, groupId });
    await this.saveLatestSelection({ selection: location });

    window.close();
  }

  protected onCancel(): void {
    window.close();
  }
  // ==================== Methods ==================================================

  private async getCurrentTab() {
    return await browser.tabs.query({ active: true, currentWindow: true });
  }

  private async getLatestSelection() {
    return await browser.storage.local.get(STORAGE_KEY);
  }

  private async saveLatestSelection(payload: { selection: LocationSelection }): Promise<void> {
    await browser.storage.local.set({ [STORAGE_KEY]: payload.selection });
  }

  private async getBookmarks() {
    const rootTree = await this.bookmarksApiService.getAppRootTree();
    return flattenBookmarks({ rootTree });
  }

  private initForm(payload: { title: string; url: string }): void {
    const { title, url } = payload;
    this.form = this.fb.group({
      title: this.fb.control(title, { nonNullable: true, validators: [] }),
      url: this.fb.control(url, { nonNullable: true, validators: [Validators.required] }),
    });
  }

  // ==================== ControlValueAccessor =====================================
}
