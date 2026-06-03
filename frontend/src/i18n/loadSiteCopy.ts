import fallbackCopy from "./locales/en-GB.json";
import { fallbackLanguage } from "./locales";
import type { DeepPartial, LanguageCode, LocaleCopy, SiteCopy } from "./schema";

const localeLoaders: Record<LanguageCode, () => Promise<{ default: LocaleCopy }>> = {
  "en-GB": () => Promise.resolve({ default: fallbackCopy as LocaleCopy }),
  "zh-CN": () => import("./locales/zh-CN.json"),
  "de-DE": () => import("./locales/de-DE.json"),
  "fr-FR": () => import("./locales/fr-FR.json"),
  "ms-MY": () => import("./locales/ms-MY.json"),
  "id-ID": () => import("./locales/id-ID.json"),
};

export const defaultSiteCopy = fallbackCopy as SiteCopy;

const copyCache = new Map<LanguageCode, SiteCopy>([[fallbackLanguage, defaultSiteCopy]]);

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function mergeCopy<T>(base: T, override: DeepPartial<T> | undefined): T {
  if (override === undefined || override === null) {
    return base;
  }

  if (Array.isArray(base)) {
    return Array.isArray(override) ? (override as T) : base;
  }

  if (isPlainRecord(base)) {
    if (!isPlainRecord(override)) {
      return base;
    }

    const merged = { ...base } as Record<string, unknown>;

    const overrideRecord = override as Record<string, unknown>;

    Object.keys(base).forEach((key) => {
      merged[key] = mergeCopy(
        (base as Record<string, unknown>)[key],
        overrideRecord[key] as DeepPartial<unknown>
      );
    });

    return merged as T;
  }

  return override as T;
}

export async function loadSiteCopy(language: LanguageCode): Promise<SiteCopy> {
  const cachedCopy = copyCache.get(language);

  if (cachedCopy) {
    return cachedCopy;
  }

  try {
    const localeModule = await localeLoaders[language]();
    const mergedCopy = mergeCopy(defaultSiteCopy, localeModule.default);
    copyCache.set(language, mergedCopy);
    return mergedCopy;
  } catch {
    return defaultSiteCopy;
  }
}
