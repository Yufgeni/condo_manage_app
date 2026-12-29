import { CarInfo, MONTHS_ES_TITLE, UserRole } from '../types/models';

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const BLUEPRINT_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  idMaxLength: 128,
  emailMaxLength: 200,
  nameMaxLength: 100,
  fullNameMaxLength: 160,
  phoneMaxLength: 30,
  unitMaxLength: 30,
  shiftMaxLength: 40,
  conceptMaxLength: 120,
  expenseConceptMaxLength: 160,
  descriptionMaxLength: 300,
  expenseDescriptionMaxLength: 400,
  reportTitleMaxLength: 160,
  reportDescriptionMaxLength: 1500,
  carBrandMaxLength: 60,
  carModelMaxLength: 60,
  carColorMaxLength: 40,
  carYearMaxLength: 10,
  carPlatesMaxLength: 24,
  paymentMethodMaxLength: 60,
  commentsMaxLength: 300,
  associationNameMaxLength: 200,
  photoUrlMaxLength: 2048,
  mediaDataUrlMaxLength: 250000,
  maxCarsPerResident: 5,
  maxAmount: 1000000,
  yearPattern: /^20[2-9][0-9]$/,
  datePattern: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
} as const;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Deterministic, injective Firestore document ID derived from an email address.
 * Always matches `^[a-zA-Z0-9_-]+$` and fits within 128 characters.
 * Guarantees zero duplicate invitations/residents/guards per email.
 */
export function encodeEmailKey(email: string): string {
  const norm = normalizeEmail(email);
  let encoded = '';
  for (let i = 0; i < norm.length; i++) {
    const ch = norm[i];
    if ((ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9')) {
      encoded += ch;
    } else if (ch === '_') {
      encoded += '_u';
    } else if (ch === '-') {
      encoded += '_d';
    } else if (ch === '.') {
      encoded += '_p';
    } else if (ch === '@') {
      encoded += '_a';
    } else if (ch === '+') {
      encoded += '_x';
    } else {
      encoded += `_h${ch.charCodeAt(0).toString(16)}_`;
    }
  }
  const prefixed = `em_${encoded || 'unknown'}`;
  if (prefixed.length <= BLUEPRINT_LIMITS.idMaxLength) {
    return prefixed;
  }
  // Deterministic FNV-1a 32-bit suffix for ultra-long emails (>128 encoded chars)
  let hash = 2166136261;
  for (let i = 0; i < norm.length; i++) {
    hash ^= norm.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const suffix = `_${(hash >>> 0).toString(36)}`;
  return `${prefixed.slice(0, BLUEPRINT_LIMITS.idMaxLength - suffix.length)}${suffix}`;
}

export function generateSessionId(): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
  return sanitizeId(`sess_${Date.now().toString(36)}_${randomPart}`, 'sess').slice(0, 64);
}

export function sanitizeId(raw: string, fallbackPrefix = 'doc'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, BLUEPRINT_LIMITS.idMaxLength);
  if (cleaned.length > 0 && BLUEPRINT_LIMITS.idPattern.test(cleaned)) {
    return cleaned;
  }
  return `${fallbackPrefix}-${Date.now()}`;
}

export function clampString(value: string | undefined | null, maxLen: number): string {
  return String(value ?? '')
    .trim()
    .slice(0, maxLen);
}

export function clampOptionalString(
  value: string | undefined | null,
  maxLen: number
): string | undefined {
  if (value === undefined || value === null) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, maxLen);
}

export function clampMediaUrl(value: string | undefined | null): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > BLUEPRINT_LIMITS.mediaDataUrlMaxLength) {
    return undefined;
  }
  return trimmed;
}

export function normalizeMonth(month: string): (typeof MONTHS_ES_TITLE)[number] {
  const match = MONTHS_ES_TITLE.find((m) => m.toLowerCase() === month.trim().toLowerCase());
  return match ?? MONTHS_ES_TITLE[new Date().getMonth()];
}

export function normalizeYearString(year: string | number): string {
  const s = String(year).trim();
  if (BLUEPRINT_LIMITS.yearPattern.test(s)) return s;
  return String(new Date().getFullYear());
}

export function normalizeYearInt(year: string | number): number {
  const n = Math.trunc(Number(year));
  if (Number.isFinite(n) && n >= 2020 && n <= 2099) return n;
  return new Date().getFullYear();
}

export function normalizeExpenseDate(dateStr?: string): string {
  if (dateStr && BLUEPRINT_LIMITS.datePattern.test(dateStr.trim())) {
    return dateStr.trim();
  }
  return new Date().toISOString().split('T')[0];
}

export function normalizeAmount(amount: number): number {
  const n = Number(amount);
  if (!Number.isFinite(n) || n <= 0) return 1;
  return Math.min(Math.round(n * 100) / 100, BLUEPRINT_LIMITS.maxAmount);
}

export function normalizeRole(role: string): UserRole {
  if (role === 'admin' || role === 'guard' || role === 'resident') return role;
  return 'resident';
}

export function sanitizeCars(cars: CarInfo[]): CarInfo[] {
  return cars.slice(0, BLUEPRINT_LIMITS.maxCarsPerResident).map((car) => ({
    brand: clampString(car.brand, BLUEPRINT_LIMITS.carBrandMaxLength) || 'N/A',
    year: clampString(car.year, BLUEPRINT_LIMITS.carYearMaxLength) || 'N/A',
    color: clampString(car.color, BLUEPRINT_LIMITS.carColorMaxLength) || 'N/A',
    plates: clampString(car.plates, BLUEPRINT_LIMITS.carPlatesMaxLength) || 'S/P',
  }));
}

export function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result;
}
