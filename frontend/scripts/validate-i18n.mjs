import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const localeDir = path.join(projectRoot, "src", "i18n", "locales");
const statusPath = path.join(projectRoot, "src", "i18n", "translation-status.json");
const fallbackLocale = "en-GB";
const localeCodes = ["en-GB", "zh-CN", "de-DE", "fr-FR", "ms-MY", "id-ID"];

const errors = [];
const warnings = [];

function readJson(filePath) {
  try {
    return JSON.parse(readFileSync(filePath, "utf8"));
  } catch (error) {
    errors.push(`${path.relative(projectRoot, filePath)}: JSON 解析失败 - ${error.message}`);
    return null;
  }
}

function isRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function valueKind(value) {
  if (Array.isArray(value)) {
    return "array";
  }

  if (isRecord(value)) {
    return "object";
  }

  return typeof value;
}

function formatPath(parts) {
  return parts.length > 0 ? parts.join(".") : "(root)";
}

function stableStringify(value) {
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(",")}]`;
  }

  if (isRecord(value)) {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`)
      .join(",")}}`;
  }

  return JSON.stringify(value);
}

function hashSource(value) {
  return createHash("sha256").update(stableStringify(value)).digest("hex");
}

function validateBaseline(value, parts = []) {
  if (typeof value === "string") {
    if (!value.trim()) {
      errors.push(`${fallbackLocale}:${formatPath(parts)} 基准文案不能为空`);
    }
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) => validateBaseline(item, [...parts, String(index)]));
    return;
  }

  if (isRecord(value)) {
    Object.entries(value).forEach(([key, child]) => validateBaseline(child, [...parts, key]));
  }
}

function validateLocale(baseValue, localeValue, localeCode, parts = []) {
  const pathLabel = formatPath(parts);

  if (localeValue === undefined) {
    warnings.push({ type: "missing", localeCode, pathLabel });
    return;
  }

  const baseKind = valueKind(baseValue);
  const localeKind = valueKind(localeValue);

  if (baseKind !== localeKind) {
    errors.push(`${localeCode}:${pathLabel} 类型应为 ${baseKind}，实际为 ${localeKind}`);
    return;
  }

  if (typeof baseValue === "string") {
    if (!localeValue.trim()) {
      warnings.push({ type: "empty", localeCode, pathLabel });
    }
    return;
  }

  if (Array.isArray(baseValue)) {
    if (localeValue.length !== baseValue.length) {
      errors.push(`${localeCode}:${pathLabel} 数组长度应为 ${baseValue.length}，实际为 ${localeValue.length}`);
      return;
    }

    baseValue.forEach((item, index) => validateLocale(item, localeValue[index], localeCode, [...parts, String(index)]));
    return;
  }

  if (isRecord(baseValue)) {
    Object.keys(localeValue).forEach((key) => {
      if (!(key in baseValue)) {
        errors.push(`${localeCode}:${formatPath([...parts, key])} 不是基准语言包中的有效 key`);
      }
    });

    Object.keys(baseValue).forEach((key) => {
      validateLocale(baseValue[key], localeValue[key], localeCode, [...parts, key]);
    });
  }
}

function printGroupedWarnings() {
  const missingByLocale = new Map();
  const emptyWarnings = [];
  const staleWarnings = [];

  warnings.forEach((warning) => {
    if (warning.type === "missing") {
      const items = missingByLocale.get(warning.localeCode) ?? [];
      items.push(warning.pathLabel);
      missingByLocale.set(warning.localeCode, items);
      return;
    }

    if (warning.type === "empty") {
      emptyWarnings.push(warning);
      return;
    }

    staleWarnings.push(warning);
  });

  missingByLocale.forEach((items, localeCode) => {
    const examples = items.slice(0, 8).join(", ");
    const suffix = items.length > 8 ? `共 ${items.length} 项` : `${items.length} 项`;
    console.log(`[i18n] ${localeCode} 缺失翻译：${suffix}。示例：${examples}`);
  });

  emptyWarnings.forEach((warning) => {
    console.log(`[i18n] ${warning.localeCode}:${warning.pathLabel} 是空字符串，将使用英文兜底。`);
  });

  staleWarnings.forEach((warning) => {
    console.log(`[i18n] ${warning.message}`);
  });
}

const basePath = path.join(localeDir, `${fallbackLocale}.json`);
const baseCopy = readJson(basePath);

if (baseCopy) {
  validateBaseline(baseCopy);

  const sourceHash = hashSource(baseCopy);
  const translationStatus = existsSync(statusPath) ? readJson(statusPath) ?? {} : {};

  localeCodes.forEach((localeCode) => {
    const filePath = path.join(localeDir, `${localeCode}.json`);

    if (!existsSync(filePath)) {
      errors.push(`${localeCode}: 缺少语言包文件 ${path.relative(projectRoot, filePath)}`);
      return;
    }

    const localeCopy = readJson(filePath);

    if (!localeCopy) {
      return;
    }

    if (localeCode !== fallbackLocale) {
      validateLocale(baseCopy, localeCopy, localeCode);

      const status = translationStatus[localeCode];
      if (!status?.sourceHash || status.sourceHash !== sourceHash) {
        warnings.push({
          type: "stale",
          message: `${localeCode} 翻译状态过期或未记录 sourceHash，当前英文基准 hash 为 ${sourceHash.slice(0, 12)}。`,
        });
      }
    }
  });
}

if (errors.length > 0) {
  console.error("[i18n] 校验失败：");
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}

printGroupedWarnings();
console.log("[i18n] 校验通过。缺失翻译会在运行时使用英文兜底。");
