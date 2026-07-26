import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useBookings } from '../context/BookingsProvider';
import { useCarsContext } from '../context/CarsProvider';
import { todayISO } from '../lib/dateUtils';
import { carPhotos } from '../data/carPhotos';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EditBookingDialog } from '../components/EditBookingDialog';
import { LoadingState } from '../components/LoadingState';
import { ErrorState } from '../components/ErrorState';
import styles from './MyBookingsPage.module.css';

// onCancelRequest/onEditRequest are omitted for past bookings — there's
// nothing to cancel or reschedule.
function BookingRow({ booking, car, onCancelRequest, onEditRequest }) {
  return (
    <li className={styles.item}>
      {car && <img src={carPhotos[car.id]} alt="" className={styles.thumb} />}
      <div className={styles.itemInfo}>
        <p className={styles.carName}>
          {car ? <Link to={`/cars/${car.id}`}>{car.name}</Link> : `Car #${booking.carId}`}
        </p>
        <p className={styles.dates}>
          {booking.startDate} → {booking.endDate}
        </p>
      </div>
      {onEditRequest && (
        <button type="button" className={styles.editButton} onClick={() => onEditRequest(booking.id)}>
          Edit dates
        </button>
      )}
      {onCancelRequest && (
        <button type="button" className={styles.cancelButton} onClick={() => onCancelRequest(booking.id)}>
          Cancel
        </button>
      )}
    </li>
  );
}

export function MyBookingsPage() {
  const { status, bookings, error, cancelBooking, updateBooking, reload } = useBookings();
  const { data: cars } = useCarsContext();
  const [pendingCancelId, setPendingCancelId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const headingRef = useRef(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const carsById = useMemo(() => new Map((cars ?? []).map((car) => [car.id, car])), [cars]);
  const today = todayISO();

  const upcoming = [...bookings].filter((booking) => booking.endDate >= today).sort((a, b) => a.startDate.localeCompare(b.startDate));
  const past = [...bookings].filter((booking) => booking.endDate < today).sort((a, b) => b.startDate.localeCompare(a.startDate));

  async function handleConfirmCancel() {
    const id = pendingCancelId;
    setPendingCancelId(null);
    // BookingsProvider already handles the optimistic removal, the rollback
    // on failure, and the success/error toast — nothing left to do here.
    await cancelBooking(id).catch(() => {});
  }

  const editingBooking = editingId ? bookings.find((booking) => booking.id === editingId) : null;

  if (status === 'loading' && bookings.length === 0) {
    return (
      <div className={styles.page}>
        <LoadingState message="Loading your bookings…" />
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className={styles.page}>
        <ErrorState message={error.message} onRetry={reload} />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h1 ref={headingRef} tabIndex={-1} className={styles.heading}>
        My bookings
      </h1>

      <section>
        <h2 className={styles.sectionTitle}>Upcoming</h2>
        {upcoming.length === 0 ? (
          <p className={styles.empty}>No upcoming bookings.</p>
        ) : (
          <ul className={styles.list}>
            {upcoming.map((booking) => (
              <BookingRow
                key={booking.id}
                booking={booking}
                car={carsById.get(booking.carId)}
                onCancelRequest={setPendingCancelId}
                onEditRequest={setEditingId}
              />
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className={styles.sectionTitle}>Past</h2>
        {past.length === 0 ? (
          <p className={styles.empty}>No past bookings.</p>
        ) : (
          <ul className={styles.list}>
            {past.map((booking) => (
              <BookingRow key={booking.id} booking={booking} car={carsById.get(booking.carId)} />
            ))}
          </ul>
        )}
      </section>

      <ConfirmDialog
        open={pendingCancelId != null}
        title="Cancel this booking?"
        message="This can't be undone from here — you'd need to book the same dates again."
        confirmLabel="Cancel booking"
        onConfirm={handleConfirmCancel}
        onCancel={() => setPendingCancelId(null)}
      />

      {editingBooking && (
        <EditBookingDialog
          booking={editingBooking}
          onCancel={() => setEditingId(null)}
          onSave={async (dates) => {
            await updateBooking(editingBooking.id, dates);
            setEditingId(null);
          }}
        />
      )}
    </div>
  );
}

export default MyBookingsPage;
