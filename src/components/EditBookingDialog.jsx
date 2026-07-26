import { useEffect, useRef, useState } from 'react';
import { useCarBookings } from '../hooks/useCarBookings';
import { validateDateRange } from '../lib/bookingValidation';
import { DateRangePicker } from './DateRangePicker';
import styles from './EditBookingDialog.module.css';

/**
 * Lets the user pick new dates for an existing booking, reusing the same
 * calendar and validation the booking wizard uses. `booking` itself is
 * excluded from the "already booked" ranges shown/checked (excludeId) —
 * otherwise the booking's own current dates would look like a conflict
 * with themselves.
 */
export function EditBookingDialog({ booking, onSave, onCancel }) {
  const carBookings = useCarBookings(booking.carId);
  const [dates, setDates] = useState({ startDate: booking.startDate, endDate: booking.endDate });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  function handleKeyDown(event) {
    if (event.key === 'Escape') onCancel();
  }

  const otherBookings = (carBookings.data ?? []).filter((existing) => existing.id !== booking.id);
  const errors = validateDateRange({ ...dates, carId: booking.carId, existingBookings: otherBookings });
  const valid = carBookings.status === 'success' && Object.keys(errors).length === 0;

  async function handleSave() {
    setSaving(true);
    setSaveError(null);
    try {
      await onSave(dates);
    } catch (error) {
      setSaveError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={styles.overlay} onKeyDown={handleKeyDown}>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-dates-title"
        tabIndex={-1}
        className={styles.dialog}
      >
        <h2 id="edit-dates-title" className={styles.title}>
          Edit dates
        </h2>

        {carBookings.status === 'loading' && <p className={styles.loading}>Loading availability…</p>}

        {carBookings.status === 'error' && (
          <div className={styles.errorBlock}>
            <p role="alert" className={styles.error}>
              {carBookings.error.message}
            </p>
            <button type="button" className={styles.cancel} onClick={carBookings.retry}>
              Retry
            </button>
          </div>
        )}

        {carBookings.status === 'success' && (
          <>
            {carBookings.isFetching && (
              <p className={styles.revalidating} aria-live="polite">
                Checking availability…
              </p>
            )}
            <DateRangePicker startDate={dates.startDate} endDate={dates.endDate} bookings={otherBookings} onSelect={setDates} />
            {errors.startDate && (
              <p role="alert" className={styles.error}>
                {errors.startDate}
              </p>
            )}
            {errors.endDate && (
              <p role="alert" className={styles.error}>
                {errors.endDate}
              </p>
            )}
            {errors.range && (
              <p role="alert" className={styles.error}>
                {errors.range}
              </p>
            )}
          </>
        )}

        {saveError && (
          <p role="alert" className={styles.error}>
            {saveError}
          </p>
        )}

        <div className={styles.actions}>
          <button type="button" className={styles.cancel} onClick={onCancel} disabled={saving}>
            Cancel
          </button>
          <button type="button" className={styles.save} onClick={handleSave} disabled={!valid || saving}>
            {saving ? 'Saving…' : 'Save dates'}
          </button>
        </div>
      </div>
    </div>
  );
}
