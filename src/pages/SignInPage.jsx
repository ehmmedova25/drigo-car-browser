import { useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthProvider';
import styles from './SignInPage.module.css';

function validate({ name, email }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Name is required.';
  if (!email.trim()) {
    errors.email = 'Email is required.';
  } else if (!/^\S+@\S+\.\S+$/.test(email)) {
    errors.email = 'Enter a valid email address.';
  }
  return errors;
}

export function SignInPage() {
  const { user, signIn } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const headingRef = useRef(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});

  // Landing on this page (redirected or navigated directly) should move
  // focus to its heading, same as any other route change in the app.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  // Already signed in and landed here anyway (e.g. bookmarked /sign-in) —
  // send straight through instead of asking to sign in again.
  if (user) {
    const from = location.state?.from?.pathname ?? '/';
    return <Navigate to={from} replace />;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate({ name, email });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    signIn({ name: name.trim(), email: email.trim() });
    const from = location.state?.from?.pathname ?? '/';
    navigate(from, { replace: true });
  }

  return (
    <div className={styles.page}>
      <form className={styles.card} onSubmit={handleSubmit} noValidate>
        <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
          Sign in
        </h1>
        <p className={styles.subtitle}>This is a mock sign-in — no password, just remembers who you are.</p>

        <label className={styles.field}>
          <span>Name</span>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'name-error' : undefined}
          />
          {errors.name && (
            <span id="name-error" className={styles.error} role="alert">
              {errors.name}
            </span>
          )}
        </label>

        <label className={styles.field}>
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
          />
          {errors.email && (
            <span id="email-error" className={styles.error} role="alert">
              {errors.email}
            </span>
          )}
        </label>

        <button type="submit" className={styles.submit}>
          Sign in
        </button>
      </form>
    </div>
  );
}

export default SignInPage;
