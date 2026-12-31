// doc 09 §6 — money and dates in the interface. Display only: these
// functions format already-computed values; they never do arithmetic.
// Money math happens server-side (Decimal), never in the client.

const CURRENCY_SYMBOL = '৳';
const HAIR_SPACE = ' '; // doc 09 §6 — "currency symbol precedes, with a hair space"
export const DHAKA_TIME_ZONE = 'Asia/Dhaka';
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;

/**
 * Formats a money amount for display: always two decimals, ৳ prefix
 * (e.g. "৳ 500.00", never "৳ 500"). Accepts the decimal string the API
 * sends (doc 06/07: money is serialized as a string, never a JSON number)
 * or a plain number for literal/test values.
 */
export function formatMoney(amount: string | number): string {
  const value = typeof amount === 'number' ? amount : Number.parseFloat(amount);
  if (!Number.isFinite(value)) {
    throw new Error(`formatMoney: invalid amount "${String(amount)}"`);
  }
  return `${CURRENCY_SYMBOL}${HAIR_SPACE}${value.toFixed(2)}`;
}

export type DateFormatVariant = 'short' | 'month';

/**
 * Formats a date for display, always in Asia/Dhaka (doc 09 §6 — never a
 * raw UTC timestamp). Two variants:
 *   - 'short' (default): "5 Mar 2026" — due dates, timestamps
 *   - 'month': "March 2026" — billing period months
 */
export function formatDate(
  date: string | Date,
  variant: DateFormatVariant = 'short',
): string {
  const value = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(value.getTime())) {
    throw new Error(`formatDate: invalid date "${String(date)}"`);
  }

  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: DHAKA_TIME_ZONE,
    day: variant === 'short' ? 'numeric' : undefined,
    month: variant === 'short' ? 'short' : 'long',
    year: 'numeric',
  });

  return formatter.format(value);
}

/** Formats date + time consistently in Asia/Dhaka across every role. */
export function formatDateTime(date: string | Date): string {
  const value = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(value.getTime())) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: DHAKA_TIME_ZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(value);
}

/** Short day + month in Asia/Dhaka, e.g. "9 Sept". */
export function formatDayMonth(date: string | Date): string {
  const value = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(value.getTime())) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: DHAKA_TIME_ZONE,
    day: 'numeric',
    month: 'short',
  }).format(value);
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/** Converts an instant ISO string to YYYY-MM-DD in Asia/Dhaka. */
export function formatDhakaDateInput(date: string | Date): string {
  const value = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(value.getTime())) return '';
  const shifted = new Date(value.getTime() + DHAKA_OFFSET_MS);
  return `${shifted.getUTCFullYear()}-${pad2(shifted.getUTCMonth() + 1)}-${pad2(shifted.getUTCDate())}`;
}

/** Converts an instant ISO string to YYYY-MM-DDTHH:mm in Asia/Dhaka. */
export function formatDhakaDateTimeInput(date: string | Date): string {
  const value = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(value.getTime())) return '';
  const shifted = new Date(value.getTime() + DHAKA_OFFSET_MS);
  return `${shifted.getUTCFullYear()}-${pad2(shifted.getUTCMonth() + 1)}-${pad2(shifted.getUTCDate())}T${pad2(shifted.getUTCHours())}:${pad2(shifted.getUTCMinutes())}`;
}

/** Today's YYYY-MM-DD calendar date in Asia/Dhaka. */
export function todayDhakaDateInput(): string {
  return formatDhakaDateInput(new Date());
}

/** Adds/subtracts whole days to a YYYY-MM-DD string. */
export function addDaysToDateInput(dateInput: string, days: number): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateInput);
  if (!match) return dateInput;
  const d = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + days),
  );
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

/** Interprets YYYY-MM-DD as start of day in Asia/Dhaka and returns UTC ISO. */
export function dhakaDateInputToIso(dateInput: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateInput);
  if (!match) return new Date(`${dateInput}T00:00:00+06:00`).toISOString();
  return new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) -
      DHAKA_OFFSET_MS,
  ).toISOString();
}

/** Interprets YYYY-MM-DDTHH:mm as Asia/Dhaka local wall time and returns UTC ISO. */
export function dhakaDateTimeInputToIso(dateTimeInput: string): string {
  if (!dateTimeInput) return '';
  const [datePart = '', timePart = '00:00'] = dateTimeInput.split('T');
  const [y = 1970, m = 1, d = 1] = datePart.split('-').map(Number);
  const [hh = 0, mm = 0] = timePart.split(':').map(Number);
  return new Date(
    Date.UTC(y, m - 1, d, hh, mm, 0) - DHAKA_OFFSET_MS,
  ).toISOString();
}
