import { Injectable } from "@angular/core";
import { TranslateCompiler } from "@ngx-translate/core";
import { IntlMessageFormat } from "intl-messageformat";

@Injectable({
  providedIn: "root",
})
export class IntlMessageFormatCompilerService extends TranslateCompiler {
  override compile(value: string, lang: string): (params?: Record<string, unknown>) => string {
    try {
      const message = new IntlMessageFormat(value, lang);
      return params => message.format(params) as string;
    } catch (error) {
      console.warn(`[i18n] Invalid message for '${lang}': ${value}`, error);
      return () => value;
    }
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  override compileTranslations(translations: any, lang: string): any {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(translations)) {
      result[key] = typeof value === "string" ? this.compile(value, lang) : this.compileTranslations(value, lang);
    }
    return result;
  }
}
