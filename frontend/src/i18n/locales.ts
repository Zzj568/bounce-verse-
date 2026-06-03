import { languageCodes, type LanguageCode, type LanguageMeta } from "./schema";

export const fallbackLanguage: LanguageCode = "en-GB";

export const languageMetas: Record<LanguageCode, LanguageMeta> = {
  "en-GB": {
    code: "en-GB",
    htmlLang: "en-GB",
    label: "English",
    fallback: "en-GB",
  },
  "zh-CN": {
    code: "zh-CN",
    htmlLang: "zh-CN",
    label: "中文",
    fallback: "en-GB",
  },
  "de-DE": {
    code: "de-DE",
    htmlLang: "de-DE",
    label: "Deutsch",
    fallback: "en-GB",
  },
  "fr-FR": {
    code: "fr-FR",
    htmlLang: "fr-FR",
    label: "Français",
    fallback: "en-GB",
  },
  "ms-MY": {
    code: "ms-MY",
    htmlLang: "ms-MY",
    label: "Bahasa Melayu",
    fallback: "en-GB",
  },
  "id-ID": {
    code: "id-ID",
    htmlLang: "id-ID",
    label: "Bahasa Indonesia",
    fallback: "en-GB",
  },
};

export const languageOptions = languageCodes.map((code) => languageMetas[code]);

const legacyLanguageAliases: Record<string, LanguageCode> = {
  en: "en-GB",
  zh: "zh-CN",
};

export function isLanguageCode(value: string | null): value is LanguageCode {
  return languageCodes.includes(value as LanguageCode);
}

export function normalizeLanguageCode(value: string | null): LanguageCode | null {
  if (!value) {
    return null;
  }

  if (isLanguageCode(value)) {
    return value;
  }

  return legacyLanguageAliases[value] ?? null;
}
