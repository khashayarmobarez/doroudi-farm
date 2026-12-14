const TEHRAN_TIMEZONE = "Asia/Tehran";

const PERSIAN_DIGITS_MAP: Record<string, string> = {
  "۰": "0",
  "۱": "1",
  "۲": "2",
  "۳": "3",
  "۴": "4",
  "۵": "5",
  "۶": "6",
  "۷": "7",
  "۸": "8",
  "۹": "9",
  "٠": "0",
  "١": "1",
  "٢": "2",
  "٣": "3",
  "٤": "4",
  "٥": "5",
  "٦": "6",
  "٧": "7",
  "٨": "8",
  "٩": "9",
};

/**
 * Converts Persian (۰-۹) and Arabic-Indic (٠-٩) digits to ASCII (0-9).
 */
export function toAsciiDigits(input: string): string {
  return input.replace(/[۰-۹٠-٩]/g, (ch) => PERSIAN_DIGITS_MAP[ch] ?? ch);
}

/**
 * Parses a Persian/Arabic/ASCII integer string after stripping thousands separators.
 * Returns NaN if the input is empty or not a valid integer.
 */
export function parsePersianInt(input: string): number {
  const normalized = toAsciiDigits(input)
    .trim()
    .replace(/[,،\u066C\s_]/g, "");

  if (!/^-?\d+$/.test(normalized)) {
    return Number.NaN;
  }

  const parsed = Number.parseInt(normalized, 10);
  return Number.isSafeInteger(parsed) ? parsed : Number.NaN;
}

/**
 * Formats a finite number using Persian digits and thousands separators (fa-IR).
 */
export function formatPersianNumber(value: number): string {
  if (!Number.isFinite(value)) {
    return "—";
  }
  return new Intl.NumberFormat("fa-IR").format(value);
}

/**
 * Formats a Toman monetary amount with Persian numerals and currency unit.
 */
export function formatToman(value: number): string {
  if (!Number.isFinite(value)) {
    return "—";
  }
  return `${formatPersianNumber(value)} تومان`;
}

/**
 * Returns today's date as an ISO YYYY-MM-DD string in Asia/Tehran timezone.
 */
export function getTehranTodayIso(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TEHRAN_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const year = parts.find((p) => p.type === "year")?.value ?? "1970";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

/**
 * Validates and parses a strict Gregorian ISO YYYY-MM-DD string.
 */
export function parseIsoDate(iso: string): { year: number; month: number; day: number } | null {
  const normalized = toAsciiDigits(iso).trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(normalized);
  if (!match) {
    return null;
  }

  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);
  const day = Number.parseInt(match[3], 10);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const utcDate = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  if (
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() + 1 !== month ||
    utcDate.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

/**
 * Formats an ISO YYYY-MM-DD date string into Persian Jalali (fa-IR-u-ca-persian).
 */
export function isoToJalali(
  iso: string,
  format: "long" | "short" | "numeric" = "numeric"
): string {
  const parsed = parseIsoDate(iso);
  if (!parsed) {
    return "";
  }

  const utcMidday = new Date(
    Date.UTC(parsed.year, parsed.month - 1, parsed.day, 12, 0, 0)
  );

  if (format === "long") {
    return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      timeZone: "UTC",
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(utcMidday);
  }

  if (format === "short") {
    return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      timeZone: "UTC",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(utcMidday);
  }

  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "UTC",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(utcMidday);
}

function isJalaliLeapYear(jy: number): boolean {
  const r = ((jy % 33) + 33) % 33;
  return (
    r === 1 ||
    r === 5 ||
    r === 9 ||
    r === 13 ||
    r === 17 ||
    r === 22 ||
    r === 26 ||
    r === 30
  );
}

/**
 * Converts a Jalali date string (YYYY/MM/DD or YYYY-MM-DD, with Persian/Arabic/ASCII digits)
 * to an ISO YYYY-MM-DD string, or returns null if invalid.
 */
export function jalaliToIso(jalali: string): string | null {
  const normalized = toAsciiDigits(jalali).trim();
  const match = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/.exec(normalized);
  if (!match) {
    return null;
  }

  let jy = Number.parseInt(match[1], 10);
  let jm = Number.parseInt(match[2], 10);
  let jd = Number.parseInt(match[3], 10);

  if (jy < 1200 || jy > 1600 || jm < 1 || jm > 12 || jd < 1) {
    return null;
  }

  let maxDay = 31;
  if (jm >= 7 && jm <= 11) {
    maxDay = 30;
  } else if (jm === 12) {
    maxDay = isJalaliLeapYear(jy) ? 30 : 29;
  }
  if (jd > maxDay) {
    return null;
  }

  jy -= 979;
  jm -= 1;
  jd -= 1;

  let jDayNo =
    365 * jy + Math.floor(jy / 33) * 8 + Math.floor(((jy % 33) + 3) / 4);
  for (let i = 0; i < jm; i++) {
    jDayNo += i < 6 ? 31 : 30;
  }
  jDayNo += jd;

  let gDayNo = jDayNo + 79;
  let gy = 1600 + 400 * Math.floor(gDayNo / 146097);
  gDayNo %= 146097;

  let leap = true;
  if (gDayNo >= 36525) {
    gDayNo -= 1;
    gy += 100 * Math.floor(gDayNo / 36524);
    gDayNo %= 36524;
    if (gDayNo >= 365) {
      gDayNo += 1;
    } else {
      leap = false;
    }
  }

  gy += 4 * Math.floor(gDayNo / 1461);
  gDayNo %= 1461;

  if (gDayNo >= 366) {
    leap = false;
    gDayNo -= 1;
    gy += Math.floor(gDayNo / 365);
    gDayNo %= 365;
  }

  const gDaysInMonth = [
    31,
    leap ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];

  let gm = 0;
  while (gm < 12 && gDayNo >= gDaysInMonth[gm]) {
    gDayNo -= gDaysInMonth[gm];
    gm += 1;
  }

  const mm = String(gm + 1).padStart(2, "0");
  const dd = String(gDayNo + 1).padStart(2, "0");
  return `${String(gy).padStart(4, "0")}-${mm}-${dd}`;
}
