export const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
export const lerp = (a, b, t) => a + (b - a) * t;

export function normalizeDuration(value) {
  if (typeof value === "number" && Number.isFinite(value) && value > 0) {
    return `${value}s`;
  }

  if (typeof value === "string" && /^\d+(\.\d+)?m?s$/.test(value.trim())) {
    return value.trim();
  }

  return null;
}

export function normalizeScale(value) {
  const number = Number(value);

  if (!Number.isFinite(number) || number <= 0) {
    return null;
  }

  return clamp(number, 0.55, 1.6);
}

export function normalizePixelNumber(value) {
  const number = Number(value);

  if (!Number.isFinite(number) || number < 0) {
    return null;
  }

  return clamp(number, 0, 1200);
}
