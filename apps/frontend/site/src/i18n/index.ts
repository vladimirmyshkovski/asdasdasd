import en from "./en.json" with { type: "json" };
import ru from "./ru.json" with { type: "json" };

export const locales = ["en", "ru"] as const;

export type Locale = (typeof locales)[number];
export type TranslationKey = keyof typeof en;

const dictionaries: Record<Locale, Record<TranslationKey, string>> = { en, ru };

export function isLocale(value: string | undefined): value is Locale {
  return value === "en" || value === "ru";
}

/** Returns a translation function for the active locale, falling back to en. */
export function useTranslations(locale: string | undefined) {
  const active: Locale = isLocale(locale) ? locale : "en";
  return (key: TranslationKey): string =>
    dictionaries[active][key] ?? dictionaries.en[key];
}
