import { type Route } from "@angular/router";

export const settingsRoutes: Route[] = [
  {
    path: "",
    loadComponent: () => import("./settings.component").then(c => c.SettingsComponent),
    children: [
      {
        path: "language",
        loadComponent: () =>
          import("./components/language-settings/language-settings.component").then(c => c.LanguageSettingsComponent),
      },
      {
        path: "appearance",
        loadComponent: () =>
          import("./components/appearance-settings/appearance-settings.component").then(
            c => c.AppearanceSettingsComponent,
          ),
      },
      {
        path: "pages",
        loadComponent: () =>
          import("./components/pages-settings/pages-settings.component").then(c => c.PagesSettingsComponent),
      },
      {
        path: "groups",
        loadComponent: () =>
          import("./components/groups-settings/groups-settings.component").then(c => c.GroupsSettingsComponent),
      },
      {
        path: "backup",
        loadComponent: () =>
          import("./components/backup-settings/backup-settings.component").then(c => c.BackupSettingsComponent),
      },
      { path: "", redirectTo: "language", pathMatch: "full" },
    ],
  },
];
