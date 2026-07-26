import { useState } from 'react';
import { fromISODate, todayISO, toISODate } from '../lib/dateUtils';
import styles from './DateRangePicker.module.css';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function buildMonthCells(year, month) {
  const startWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = Array.from({ length: startWeekday }, () => null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(toISODate(new Date(year, month, day)));
  }
  return cells;
}

function isBooked(dateISO, bookings) {
  return bookings.some((booking) => booking.startDate <= dateISO && dateISO <= booking.endDate);
}

/**
 * A single-month calendar grid. First click picks a start date, second
 * click picks the end date; clicking before the current start restarts the
 * selection there instead. Past dates and dates already covered by an
 * existing booking for this car are disabled outright — the full-range
 * overlap check (a range can still straddle a booking without touching its
 * exact start/end) is done separately in bookingValidation.js and shown as
 * a message alongside the calendar.
 *
 * `readOnly` turns it into a plain availability display (every day
 * disabled, no selection) — used on the car detail page, which just wants
 * to show booked ranges without offering to pick anything.
 */
export function DateRangePicker({ startDate, endDate, bookings, onSelect, readOnly = false }) {
  const today = todayISO();
  const initial = fromISODate(startDate || today);
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());

  const cells = buildMonthCells(viewYear, viewMonth);
  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });

  function goToMonth(delta) {
    let month = viewMonth + delta;
    let year = viewYear;
    if (month < 0) {
      month = 11;
      year -= 1;
    } else if (month > 11) {
      month = 0;
      year += 1;
    }
    setViewMonth(month);
    setViewYear(year);
  }

  function handleDayClick(dateISO) {
    if (readOnly) return;
    if (!startDate || endDate || dateISO < startDate) {
      onSelect({ startDate: dateISO, endDate: '' });
    } else {
      onSelect({ startDate, endDate: dateISO });
    }
  }

  return (
    <div className={styles.picker}>
      <div className={styles.header}>
        <button type="button" onClick={() => goToMonth(-1)} aria-label="Previous month">
          ‹
        </button>
        <span aria-live="polite">{monthLabel}</span>
        <button type="button" onClick={() => goToMonth(1)} aria-label="Next month">
          ›
        </button>
      </div>

      <div className={styles.weekdays} aria-hidden="true">
        {WEEKDAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>

      <div className={styles.grid} role="grid" aria-label={readOnly ? 'Availability' : 'Choose your rental dates'}>
        {cells.map((dateISO, index) => {
          if (!dateISO) return <span key={`pad-${index}`} className={styles.pad} />;

          const past = dateISO < today;
          const booked = isBooked(dateISO, bookings);
          const isStart = dateISO === startDate;
          const isEnd = dateISO === endDate;
          const inRange = startDate && endDate && dateISO > startDate && dateISO < endDate;

          const labelParts = [dateISO];
          if (booked) labelParts.push('already booked');
          if (past) labelParts.push('in the past');

          return (
            <button
              key={dateISO}
              type="button"
              role="gridcell"
              disabled={readOnly || past || booked}
              aria-pressed={!readOnly && (isStart || isEnd)}
              aria-label={labelParts.join(', ')}
              className={[
                styles.day,
                inRange && styles.inRange,
                !readOnly && (isStart || isEnd) && styles.selected,
                booked && !past && styles.booked,
                readOnly && !past && !booked && styles.readOnlyOpen,
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => handleDayClick(dateISO)}
            >
              {Number(dateISO.slice(-2))}
            </button>
          );
        })}
      </div>
    </div>
  );
}
