import { routes } from "./app.routes";
import { APP_DEFAULT_LANGUAGE } from "./constants";
import { SettingsInitializers } from "./core/initializers";
import { SettingsSyncService } from "./core/services";
import { SettingsEffects, settingsFeature } from "./domains/settings";
import { provideHttpClient } from "@angular/common/http";
import {
  type ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  isDevMode,
  provideAppInitializer,
  inject,
  provideEnvironmentInitializer,
} from "@angular/core";
import { provideRouter, withHashLocation } from "@angular/router";
import { provideEffects } from "@ngrx/effects";
import { provideState, provideStore } from "@ngrx/store";
import { provideStoreDevtools } from "@ngrx/store-devtools";
import { provideTranslateService } from "@ngx-translate/core";
import { provideTranslateHttpLoader } from "@ngx-translate/http-loader";

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withHashLocation()),
    provideHttpClient(),
    provideTranslateService({
      loader: provideTranslateHttpLoader({
        prefix: "/i18n/",
        suffix: ".json",
      }),
      fallbackLang: APP_DEFAULT_LANGUAGE,
      lang: APP_DEFAULT_LANGUAGE,
    }),
    provideStore(),
    provideState(settingsFeature),
    provideEffects(SettingsEffects),
    provideStoreDevtools({ maxAge: 25, logOnly: !isDevMode() }),
    SettingsInitializers,
    provideAppInitializer(() => inject(SettingsInitializers).initialize()),
    provideEnvironmentInitializer(() => inject(SettingsSyncService)),
  ],
};
