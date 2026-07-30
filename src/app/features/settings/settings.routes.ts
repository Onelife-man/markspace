import { type Route } from "@angular/router";

export const settingsRoutes: Route[] = [
  {
    path: "",
    loadComponent: () => import("./settings.component").then(c => c.SettingsComponent),
    children: [
      {
        path: "language",
        loadComponent: () => import("./components/").then(c => c.LanguageSettingsComponent),
      },
      {
        path: "appearance",
        loadComponent: () => import("./components/").then(c => c.AppearanceSettingsComponent),
      },
      {
        path: "pages",
        loadComponent: () => import("./components/").then(c => c.PagesSettingsComponent),
      },
      {
        path: "groups",
        loadComponent: () => import("./components/").then(c => c.GroupsSettingsComponent),
      },
      {
        path: "backup",
        loadComponent: () => import("./components").then(c => c.BackupSettingsComponent),
      },
      { path: "", redirectTo: "language", pathMatch: "full" },
    ],
  },
];
