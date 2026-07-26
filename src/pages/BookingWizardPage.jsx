import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { NotFoundError } from '../api/mockApi';
import { useAuth } from '../context/AuthProvider';
import { useBookings } from '../context/BookingsProvider';
import { useCar } from '../hooks/useCar';
import { useCarBookings } from '../hooks/useCarBookings';
import { validateDateRange, validateDriver } from '../lib/bookingValidation';
import { calculatePrice } from '../lib/pricing';
import { DateRangePicker } from '../components/DateRangePicker';
import { LoadingState } from '../components/LoadingState';
import { ErrorState } from '../components/ErrorState';
import { carPhotos } from '../data/carPhotos';
import { NotFound } from './NotFound';
import styles from './BookingWizardPage.module.css';

const STEPS = ['Dates', 'Driver details', 'Review'];

function FieldError({ children }) {
  if (!children) return null;
  return (
    <span className={styles.error} role="alert">
      {children}
    </span>
  );
}

export function BookingWizardPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { createBooking } = useBookings();

  const car = useCar(id);
  const carBookings = useCarBookings(id);

  const [step, setStep] = useState(0);
  const [dates, setDates] = useState({ startDate: '', endDate: '' });
  const [driver, setDriver] = useState({ name: user?.name ?? '', email: user?.email ?? '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const headingRef = useRef(null);

  // Move focus to the step heading every time the step changes, same as a
  // route change, so keyboard/screen-reader users land somewhere meaningful
  // instead of wherever the DOM happened to leave focus.
  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  if (car.status === 'loading' || carBookings.status === 'loading') {
    return (
      <div className={styles.page}>
        <LoadingState message="Loading booking details…" />
      </div>
    );
  }

  if (car.status === 'error') {
    if (car.error instanceof NotFoundError) {
      return <NotFound message={`We couldn't find a car with id "${id}".`} />;
    }
    return (
      <div className={styles.page}>
        <ErrorState message={car.error.message} onRetry={car.retry} />
      </div>
    );
  }

  if (carBookings.status === 'error') {
    return (
      <div className={styles.page}>
        <ErrorState message={carBookings.error.message} onRetry={carBookings.retry} />
      </div>
    );
  }

  if (!car.data.available) {
    return (
      <div className={styles.page}>
        <p>{car.data.name} isn't available for booking.</p>
        <Link to={`/cars/${id}`}>Back to car details</Link>
      </div>
    );
  }

  const dateErrors = validateDateRange({ ...dates, carId: car.data.id, existingBookings: carBookings.data });
  const driverErrors = validateDriver(driver);
  const dateRangeValid = Object.keys(dateErrors).length === 0;
  const driverValid = Object.keys(driverErrors).length === 0;
  const price = dateRangeValid ? calculatePrice(dates.startDate, dates.endDate, car.data.pricePerDay) : null;

  async function handleConfirm() {
    setSubmitting(true);
    setSubmitError(null);
    try {
      await createBooking({
        carId: car.data.id,
        startDate: dates.startDate,
        endDate: dates.endDate,
        driverName: driver.name,
      });
      navigate('/bookings');
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.page}>
      <Link to={`/cars/${id}`} className={styles.backLink}>
        ← Back to {car.data.name}
      </Link>

      <div className={styles.card}>
        <div className={styles.carSummary}>
          <img src={carPhotos[car.data.id]} alt="" className={styles.carThumb} />
          <div>
            <p className={styles.carName}>{car.data.name}</p>
            <p className={styles.carPrice}>${car.data.pricePerDay} / day</p>
          </div>
        </div>

        <ol className={styles.stepper} aria-label="Booking steps">
          {STEPS.map((label, index) => (
            <li key={label} aria-current={index === step ? 'step' : undefined} className={styles.step}>
              <span className={[styles.stepDot, index <= step && styles.stepDotDone, index === step && styles.stepDotActive]
                .filter(Boolean)
                .join(' ')}
              >
                {index + 1}
              </span>
              <span className={index === step ? styles.stepLabelActive : styles.stepLabel}>{label}</span>
            </li>
          ))}
        </ol>

        {step === 0 && (
          <section aria-labelledby="wizard-heading">
            <h1 id="wizard-heading" ref={headingRef} tabIndex={-1} className={styles.heading}>
              Choose your dates
            </h1>
            <DateRangePicker startDate={dates.startDate} endDate={dates.endDate} bookings={carBookings.data} onSelect={setDates} />
            <FieldError>{dateErrors.startDate}</FieldError>
            <FieldError>{dateErrors.endDate}</FieldError>
            <FieldError>{dateErrors.range}</FieldError>
            <div className={styles.actions}>
              <button type="button" className={styles.primary} disabled={!dateRangeValid} onClick={() => setStep(1)}>
                Next
              </button>
            </div>
          </section>
        )}

        {step === 1 && (
          <section aria-labelledby="wizard-heading">
            <h1 id="wizard-heading" ref={headingRef} tabIndex={-1} className={styles.heading}>
              Driver details
            </h1>

            <label className={styles.field}>
              <span>Full name</span>
              <input
                type="text"
                value={driver.name}
                onChange={(event) => setDriver((prev) => ({ ...prev, name: event.target.value }))}
                aria-invalid={Boolean(driverErrors.name)}
              />
              <FieldError>{driverErrors.name}</FieldError>
            </label>

            <label className={styles.field}>
              <span>Email</span>
              <input
                type="email"
                value={driver.email}
                onChange={(event) => setDriver((prev) => ({ ...prev, email: event.target.value }))}
                aria-invalid={Boolean(driverErrors.email)}
              />
              <FieldError>{driverErrors.email}</FieldError>
            </label>

            <div className={styles.actions}>
              <button type="button" className={styles.secondary} onClick={() => setStep(0)}>
                Back
              </button>
              <button type="button" className={styles.primary} disabled={!driverValid} onClick={() => setStep(2)}>
                Next
              </button>
            </div>
          </section>
        )}

        {step === 2 && price && (
          <section aria-labelledby="wizard-heading">
            <h1 id="wizard-heading" ref={headingRef} tabIndex={-1} className={styles.heading}>
              Review &amp; confirm
            </h1>

            <dl className={styles.summary}>
              <dt>Car</dt>
              <dd>{car.data.name}</dd>
              <dt>Dates</dt>
              <dd>
                {dates.startDate} → {dates.endDate} ({price.nights} nights)
              </dd>
              <dt>Driver</dt>
              <dd>
                {driver.name} · {driver.email}
              </dd>
              <dt>Price</dt>
              <dd>
                {price.nights} × ${price.pricePerDay} = ${price.subtotal}, + ${price.serviceFee} service fee ={' '}
                <strong>${price.total}</strong>
              </dd>
            </dl>

            <FieldError>{submitError}</FieldError>

            <div className={styles.actions}>
              <button type="button" className={styles.secondary} onClick={() => setStep(1)} disabled={submitting}>
                Back
              </button>
              <button type="button" className={styles.primary} onClick={handleConfirm} disabled={submitting}>
                {submitting ? 'Booking…' : 'Confirm booking'}
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default BookingWizardPage;
