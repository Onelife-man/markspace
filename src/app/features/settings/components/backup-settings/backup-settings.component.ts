import { ChangeDetectionStrategy, Component, inject } from "@angular/core";
import { BookmarksApiService } from "@app/domains/bookmarks/data-access/bookmarks-api.service";
import { ButtonComponent } from "@app/shared/components/button/button.component";
import { FileUploadComponent } from "@app/shared/components/file-upload/file-upload.component";
import type {
  BackupBookmarkOverridesSettings,
  BackupColumnOverridesSettings,
  BackupGroupOverridesSettings,
  BackupPageOverridesSettings,
  BackupExport,
  BackupImport,
} from "@app/types/backup.types";
import type { ID } from "@app/types/common.types";
import type {
  BookmarksOverrideSettings,
  ColumnsOverrideSettings,
  GroupsOverrideSettings,
  PagesOverrideSettings,
  StorageSnapshot,
} from "@app/types/settings.types";
import { LucideDownload, LucideImport } from "@lucide/angular";
import { TranslatePipe } from "@ngx-translate/core";

const BACKUP_FILE_NAME = "markspace-settings.json";

@Component({
  selector: "app-backup-settings",
  imports: [TranslatePipe, FileUploadComponent, ButtonComponent],
  templateUrl: "./backup-settings.component.html",
  styleUrl: "./backup-settings.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BackupSettingsComponent {
  // ==================== Static ===================================================
  // ==================== Dependencies =============================================
  private readonly bookmarkApiService = inject(BookmarksApiService);
  // ==================== Inputs ===================================================
  // ==================== Outputs ==================================================
  // ==================== View Queries =============================================
  // ==================== Constants ================================================
  protected readonly icons = { import: LucideImport, export: LucideDownload };
  // ==================== State ====================================================
  protected isExporting = false;
  protected isImporting = false;
  // ==================== Computed =================================================
  // ==================== Lifecycle ================================================
  // ==================== Event Handlers ===========================================
  protected async onExport(): Promise<void> {
    this.isExporting = true;

    try {
      const rootTree = await this.bookmarkApiService.getAppRootTree();
      const idToPathMap = this.buildIdToPathMap({ nodes: rootTree.children ?? [], parentPath: [] });

      const snapshot = (await browser.storage.local.get(null)) as StorageSnapshot;

      const backupExport: BackupExport = {
        settingsVersion: snapshot.settingsVersion,
        globalSettings: snapshot.globalSettings,
        overridesSettings: {
          pages: await this.exportPages({ overrides: snapshot.overridesSettings.pages, idToPathMap }),
          columns: await this.exportColumns({ overrides: snapshot.overridesSettings.columns, idToPathMap }),
          groups: await this.exportGroups({ overrides: snapshot.overridesSettings.groups, idToPathMap }),
          bookmarks: await this.exportBookmarks({ overrides: snapshot.overridesSettings.bookmarks, idToPathMap }),
        },
      };

      this.downloadAsJson(backupExport);

      console.log("Settings successfully exported");
    } catch (error) {
      console.error("Error during export:", error);
    }

    this.isExporting = false;
  }

  protected async onImport(fileList: FileList | null): Promise<void> {
    if (!fileList || fileList.length === 0) return;
    const file = fileList[0];

    this.isImporting = true;

    try {
      const text = await file.text();
      const backupData = JSON.parse(text) as BackupExport;

      const rootTree = await this.bookmarkApiService.getAppRootTree();
      const pathToIdMap = this.buildPathToIdMap({ nodes: rootTree.children ?? [], parentPath: [] });

      const backupImport: BackupImport = {
        globalSettings: backupData.globalSettings,
        settingsVersion: backupData.settingsVersion,
        overridesSettings: {
          pages: this.importPages({ backupOverrides: backupData.overridesSettings.pages, pathToIdMap }),
          columns: this.importColumns({ backupOverrides: backupData.overridesSettings.columns, pathToIdMap }),
          groups: this.importGroups({ backupOverrides: backupData.overridesSettings.groups, pathToIdMap }),
          bookmarks: this.importBookmarks({ backupOverrides: backupData.overridesSettings.bookmarks, pathToIdMap }),
        },
      };

      await browser.storage.local.clear();
      await browser.storage.local.set(backupImport);
      console.log("Settings imported successfully!");
      window.location.reload();
    } catch (error) {
      console.error("Error during import (possibly invalid JSON):", error);
    }

    // input.value = "";
    this.isImporting = false;
  }

  // ==================== Methods ==================================================
  private async safeGetBookmarkNode(id: ID): Promise<browser.bookmarks.BookmarkTreeNode | null> {
    try {
      const [node] = await browser.bookmarks.get(id);
      return node ?? null;
    } catch {
      return null;
    }
  }

  private downloadAsJson(data: unknown): void {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = BACKUP_FILE_NAME;
    a.click();
    URL.revokeObjectURL(url);
  }

  private buildIdToPathMap(payload: {
    nodes: browser.bookmarks.BookmarkTreeNode[];
    parentPath: string[];
  }): Map<ID, string[]> {
    const { nodes, parentPath } = payload;
    const idToPathMap = new Map<ID, string[]>();

    for (const node of nodes) {
      idToPathMap.set(node.id, parentPath);

      if (node.children?.length) {
        const childPathMap = this.buildIdToPathMap({
          nodes: node.children,
          parentPath: [...parentPath, node.title],
        });
        childPathMap.forEach((path, id) => idToPathMap.set(id, path));
      }
    }

    return idToPathMap;
  }

  private buildPathToIdMap(payload: {
    nodes: browser.bookmarks.BookmarkTreeNode[];
    parentPath: string[];
  }): Map<string, ID> {
    const { nodes, parentPath } = payload;
    const pathToIdMap = new Map<string, ID>();

    for (const node of nodes) {
      const fullPath = [...parentPath, node.title];
      pathToIdMap.set(fullPath.join("/"), node.id);

      if (node.children?.length) {
        const childPathToIdMap = this.buildPathToIdMap({ nodes: node.children, parentPath: fullPath });
        childPathToIdMap.forEach((id, path) => pathToIdMap.set(path, id));
      }
    }

    return pathToIdMap;
  }

  private resolveId(payload: { pathToIdMap: Map<string, ID>; path: string[]; title: string; kind: string }): ID | null {
    const { pathToIdMap, path, title, kind } = payload;

    const id = pathToIdMap.get([...path, title].join("/"));
    if (!id) {
      console.log(`${kind} not matched, skipping: ${title}`);
      return null;
    }
    return id;
  }

  private async exportPages(payload: {
    overrides: PagesOverrideSettings;
    idToPathMap: Map<ID, string[]>;
  }): Promise<BackupPageOverridesSettings> {
    const { overrides, idToPathMap } = payload;
    const result: BackupPageOverridesSettings = [];

    for (const id in overrides) {
      if (!Object.hasOwn(overrides, id)) continue;

      const node = await this.safeGetBookmarkNode(id);
      if (!node) {
        console.log(`page node not found, skipping: ${id}`);
        continue;
      }
      result.push({ id, settings: overrides[id], path: idToPathMap.get(id) ?? [], title: node.title });
    }
    return result;
  }
  private async exportColumns(payload: {
    overrides: ColumnsOverrideSettings;
    idToPathMap: Map<ID, string[]>;
  }): Promise<BackupColumnOverridesSettings> {
    const { overrides, idToPathMap } = payload;
    const result: BackupColumnOverridesSettings = [];

    for (const id in overrides) {
      if (!Object.hasOwn(overrides, id)) continue;

      const node = await this.safeGetBookmarkNode(id);
      if (!node) {
        console.log(`column node not found, skipping: ${id}`);
        continue;
      }
      result.push({ id, settings: overrides[id], path: idToPathMap.get(id) ?? [], title: node.title });
    }

    return result;
  }
  private async exportGroups(payload: {
    overrides: GroupsOverrideSettings;
    idToPathMap: Map<ID, string[]>;
  }): Promise<BackupGroupOverridesSettings> {
    const { overrides, idToPathMap } = payload;
    const result: BackupGroupOverridesSettings = [];

    for (const id in overrides) {
      if (!Object.hasOwn(overrides, id)) continue;

      const node = await this.safeGetBookmarkNode(id);
      if (!node) {
        console.log(`group node not found, skipping: ${id}`);
        continue;
      }
      result.push({ id, settings: overrides[id], path: idToPathMap.get(id) ?? [], title: node.title });
    }

    return result;
  }
  private async exportBookmarks(payload: {
    overrides: BookmarksOverrideSettings;
    idToPathMap: Map<ID, string[]>;
  }): Promise<BackupBookmarkOverridesSettings> {
    const { overrides, idToPathMap } = payload;
    const result: BackupBookmarkOverridesSettings = [];

    for (const id in overrides) {
      if (!Object.hasOwn(overrides, id)) continue;

      const node = await this.safeGetBookmarkNode(id);
      if (!node) {
        console.log(`bookmark node not found, skipping: ${id}`);
        continue;
      }
      result.push({
        id,
        settings: overrides[id],
        title: node.title,
        url: node.url ?? "",
        path: idToPathMap.get(id) ?? [],
      });
    }

    return result;
  }

  private importPages(payload: {
    backupOverrides: BackupPageOverridesSettings;
    pathToIdMap: Map<string, ID>;
  }): PagesOverrideSettings {
    const { backupOverrides, pathToIdMap } = payload;
    const result: PagesOverrideSettings = {};

    for (const page of backupOverrides) {
      const id = this.resolveId({ pathToIdMap, path: page.path, title: page.title, kind: "page" });
      if (!id) {
        console.log(`page not matched, skipping: ${page.title}`);
        continue;
      }
      result[id] = page.settings;
    }

    return result;
  }
  private importColumns(payload: {
    backupOverrides: BackupColumnOverridesSettings;
    pathToIdMap: Map<string, ID>;
  }): ColumnsOverrideSettings {
    const { backupOverrides, pathToIdMap } = payload;
    const result: ColumnsOverrideSettings = {};

    for (const column of backupOverrides) {
      const id = this.resolveId({ pathToIdMap, path: column.path, title: column.title, kind: "column" });
      if (!id) {
        console.log(`column not matched, skipping: ${column.title}`);
        continue;
      }
      result[id] = column.settings;
    }

    return result;
  }
  private importGroups(payload: {
    backupOverrides: BackupGroupOverridesSettings;
    pathToIdMap: Map<string, ID>;
  }): GroupsOverrideSettings {
    const { backupOverrides, pathToIdMap } = payload;
    const result: GroupsOverrideSettings = {};

    for (const group of backupOverrides) {
      const id = this.resolveId({ pathToIdMap, path: group.path, title: group.title, kind: "group" });
      if (!id) {
        console.log(`group not matched, skipping: ${group.title}`);
        continue;
      }
      result[id] = group.settings;
    }

    return result;
  }
  private importBookmarks(payload: {
    backupOverrides: BackupBookmarkOverridesSettings;
    pathToIdMap: Map<string, ID>;
  }): BookmarksOverrideSettings {
    const { backupOverrides, pathToIdMap } = payload;
    const result: BookmarksOverrideSettings = {};

    for (const bookmark of backupOverrides) {
      const id = this.resolveId({ pathToIdMap, path: bookmark.path, title: bookmark.title, kind: "bookmark" });
      if (!id) {
        console.log(`bookmark not matched, skipping: ${bookmark.title}`);
        continue;
      }
      result[id] = bookmark.settings;
    }

    return result;
  }

  // ==================== ControlValueAccessor =====================================
}
