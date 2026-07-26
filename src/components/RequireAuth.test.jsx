import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthProvider } from '../context/AuthProvider';
import { RequireAuth } from './RequireAuth';
import { SignInPage } from '../pages/SignInPage';

function BookingsStub() {
  return <p>My bookings page</p>;
}

function renderApp(initialPath) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <Routes>
          <Route path="/sign-in" element={<SignInPage />} />
          <Route
            path="/bookings"
            element={
              <RequireAuth>
                <BookingsStub />
              </RequireAuth>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('protected route + return-to-intended-page', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('redirects an unauthenticated visitor from a protected route to sign-in', () => {
    renderApp('/bookings');
    expect(screen.queryByRole('heading', { name: 'Sign in' })).toBeTruthy();
    expect(screen.queryByText('My bookings page')).toBeNull();
  });

  it('returns the user to the page they were headed to after signing in', () => {
    renderApp('/bookings');

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Ada Lovelace' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ada@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(screen.queryByText('My bookings page')).toBeTruthy();
  });
});
