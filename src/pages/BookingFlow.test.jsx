import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../context/AuthProvider';
import { ToastProvider } from '../context/ToastProvider';
import { BookingsProvider } from '../context/BookingsProvider';
import { CarsProvider } from '../context/CarsProvider';
import { RequireAuth } from '../components/RequireAuth';
import { BookingWizardPage } from './BookingWizardPage';
import { MyBookingsPage } from './MyBookingsPage';

// Deterministic: no random mock-server failures during this test.
function forceSuccess() {
  vi.spyOn(Math, 'random').mockReturnValue(0.9);
}

function signInAs(user) {
  localStorage.setItem('drigo:user', JSON.stringify(user));
}

function renderApp(initialPath) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <ToastProvider>
          <BookingsProvider>
            <CarsProvider>
              <Routes>
                <Route
                  path="/cars/:id/book"
                  element={
                    <RequireAuth>
                      <BookingWizardPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/bookings"
                  element={
                    <RequireAuth>
                      <MyBookingsPage />
                    </RequireAuth>
                  }
                />
              </Routes>
            </CarsProvider>
          </BookingsProvider>
        </ToastProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}

// Picks a day button by the plain day-of-month number currently on screen.
function clickDay(dayNumber) {
  const cell = screen.getAllByRole('gridcell').find((button) => button.textContent === String(dayNumber));
  fireEvent.click(cell);
}

describe('booking flow (integration)', () => {
  beforeEach(() => {
    localStorage.clear();
    forceSuccess();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('lets a signed-in user pick dates, enter driver details, confirm, and see it in My bookings', async () => {
    signInAs({ name: 'Ada Lovelace', email: 'ada@example.com' });
    renderApp('/cars/2/book');

    await screen.findByRole('heading', { name: 'Choose your dates' }, { timeout: 3000 });

    // Jump a full month ahead so the two picked dates are always in the
    // future regardless of what day the test suite happens to run on.
    fireEvent.click(screen.getByLabelText('Next month'));
    clickDay(5);
    clickDay(8);

    fireEvent.click(screen.getByRole('button', { name: 'Next' }));

    await screen.findByRole('heading', { name: 'Driver details' }, { timeout: 3000 });
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Ada Lovelace' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ada@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));

    await screen.findByRole('heading', { name: 'Review & confirm' }, { timeout: 3000 });
    expect(screen.getByText(/3 nights/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));

    await waitFor(() => expect(screen.getByRole('heading', { name: 'My bookings' })).toBeTruthy(), { timeout: 3000 });
    await waitFor(() => expect(screen.getByText('Hyundai Accent')).toBeTruthy(), { timeout: 3000 });
  }, 15000);
});
