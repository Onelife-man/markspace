import { routes } from "./app.routes";
import { SettingsInitializers } from "./core/initializers";
import { SettingsEffects, settingsFeature } from "./domains/settings";
import {
  type ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  isDevMode,
  provideAppInitializer,
  inject,
} from "@angular/core";
import { provideRouter, withHashLocation } from "@angular/router";
import { provideEffects } from "@ngrx/effects";
import { provideState, provideStore } from "@ngrx/store";
import { provideStoreDevtools } from "@ngrx/store-devtools";

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withHashLocation()),
    provideStore(),
    provideState(settingsFeature),
    provideEffects(SettingsEffects),
    provideStoreDevtools({ maxAge: 25, logOnly: !isDevMode() }),
    SettingsInitializers,
    provideAppInitializer(() => inject(SettingsInitializers).initialize()),
  ],
};
