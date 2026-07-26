// All dates are plain 'YYYY-MM-DD' strings so they compare correctly with
// simple string operators (see bookingOverlap.js) and can go straight into
// the mock API / localStorage without a serialization step. Date objects
// are only ever constructed at local midnight, just to do calendar math
// (which day of the week something falls on, adding days, etc.) — never
// compared to each other directly, to sidestep timezone drift.
const MS_PER_DAY = 86_400_000;

export function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function fromISODate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function todayISO() {
  return toISODate(new Date());
}

export function addDays(iso, amount) {
  const date = fromISODate(iso);
  date.setDate(date.getDate() + amount);
  return toISODate(date);
}

export function daysBetween(startISO, endISO) {
  return Math.round((fromISODate(endISO) - fromISODate(startISO)) / MS_PER_DAY);
}

export function isBeforeDay(aISO, bISO) {
  return aISO < bISO;
}
