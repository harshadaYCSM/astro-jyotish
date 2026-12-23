import { InputError } from '../errors';

const HOUR_MS = 3_600_000;

/** Reads a date and clock time as if they were UTC, rejecting impossible values. */
function parseLocal(date: string, time: string): number {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date.trim());
  const t = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(time.trim());
  if (!d) throw new InputError(`Invalid date "${date}". Use YYYY-MM-DD.`);
  if (!t) throw new InputError(`Invalid time "${time}". Use HH:MM or HH:MM:SS.`);
  const [year, month, day] = [Number(d[1]), Number(d[2]), Number(d[3])];
  const [hours, minutes, seconds] = [Number(t[1]), Number(t[2]), Number(t[3] ?? 0)];
  if (hours > 23 || minutes > 59 || seconds > 59) throw new InputError(`Invalid time "${time}".`);
  const ms = Date.UTC(year, month - 1, day, hours, minutes, seconds);
  const check = new Date(ms);
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    throw new InputError(`The date ${date} does not exist.`);
  }
  return ms;
}

/** What a clock in the zone shows at a UTC instant, minus that instant. */
function zoneOffsetMs(fmt: Intl.DateTimeFormat, utcMs: number): number {
  const parts = Object.fromEntries(
    fmt.formatToParts(new Date(utcMs)).map((p) => [p.type, Number(p.value)]),
  ) as Record<string, number>;
  return (
    Date.UTC(
      parts.year ?? NaN,
      (parts.month ?? NaN) - 1,
      parts.day ?? NaN,
      parts.hour ?? NaN,
      parts.minute ?? NaN,
      parts.second ?? NaN,
    ) - utcMs
  );
}

/**
 * Converts local clock time to a UTC instant, using the offset in force at that
 * moment (including historical ones). Never guesses: unknown zones and clock
 * times that were skipped or repeated by a clock change are errors.
 */
export function localToUtc(date: string, time: string, timezone: string | number): Date {
  const local = parseLocal(date, time);
  const raw = String(timezone).trim();

  if (/^[+-]?\d+(\.\d+)?$/.test(raw)) {
    const hours = Number(raw);
    if (Math.abs(hours) > 14) throw new InputError(`Invalid timezone offset "${raw}".`);
    return new Date(local - hours * HOUR_MS);
  }

  let fmt: Intl.DateTimeFormat;
  try {
    fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: raw,
      calendar: 'gregory',
      numberingSystem: 'latn',
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    throw new InputError(`Unknown timezone "${raw}". Use a name like Asia/Kolkata or an offset like 5.5.`);
  }

  const offsets = new Set([-24, 0, 24].map((h) => zoneOffsetMs(fmt, local + h * HOUR_MS)));
  const matches = [...offsets]
    .map((offset) => ({ offset, utc: local - offset }))
    .filter(({ offset, utc }) => zoneOffsetMs(fmt, utc) === offset);

  if (matches.length === 0) {
    throw new InputError(`${time} on ${date} never occurred in ${raw}: the clocks were moved forward past it.`);
  }
  if (matches.length > 1) {
    const options = matches.map((m) => Number((m.offset / HOUR_MS).toFixed(4))).join(' or ');
    throw new InputError(
      `${time} on ${date} occurred twice in ${raw} because the clocks were moved back. Enter the timezone as an offset instead: ${options}.`,
    );
  }
  return new Date(matches[0]!.utc);
}
