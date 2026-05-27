import { routes } from "./app.routes";
import { APP_DEFAULT_LANGUAGE } from "./constants/app.constants";
import { AppInitializerService, initializeSettingsSync } from "./core/initializers";
import { LoggingEffects } from "./domains/logging";
import { SettingsEffects, settingsFeature } from "./domains/settings";
import { registerLocaleData } from "@angular/common";
import { provideHttpClient } from "@angular/common/http";
import localeEn from "@angular/common/locales/en";
import localeUk from "@angular/common/locales/uk";
import {
  type ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  isDevMode,
  provideAppInitializer,
  inject,
  provideEnvironmentInitializer,
  LOCALE_ID,
} from "@angular/core";
import { provideRouter, withHashLocation } from "@angular/router";
import { provideEffects } from "@ngrx/effects";
import { provideState, provideStore } from "@ngrx/store";
import { provideStoreDevtools } from "@ngrx/store-devtools";
import { provideTranslateService } from "@ngx-translate/core";
import { provideTranslateHttpLoader } from "@ngx-translate/http-loader";

registerLocaleData(localeUk);
registerLocaleData(localeEn);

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
    isDevMode() ? provideEffects(SettingsEffects, LoggingEffects) : provideEffects(SettingsEffects),
    provideStoreDevtools({ maxAge: 25, logOnly: !isDevMode() }),
    AppInitializerService,
    provideAppInitializer(() => inject(AppInitializerService).appInit()),
    provideEnvironmentInitializer(() => initializeSettingsSync()),
    { provide: LOCALE_ID, useValue: "en-US" },
  ],
};
