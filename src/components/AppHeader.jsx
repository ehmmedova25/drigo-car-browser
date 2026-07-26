import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthProvider';
import styles from './AppHeader.module.css';

export function AppHeader() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  // The home page has its own dark hero banner right underneath — sit on
  // top of it there (transparent, light text) instead of stacking a second,
  // separate white bar above it.
  const isOverHero = useLocation().pathname === '/';

  function handleSignOut() {
    signOut();
    navigate('/');
  }

  return (
    <header className={[styles.header, isOverHero && styles.overHero].filter(Boolean).join(' ')}>
      {/* Same max-width + side padding as the hero's own content wrapper
          (CarListPage.module.css .heroContent), so the logo lines up with
          "Search your / Car Browser" underneath it instead of just being
          flush with the header's own, differently-sized padding. */}
      <div className={styles.headerInner}>
        <Link to="/" className={styles.brand}>
          {isOverHero ? <img src="/drigo-logo.svg" alt="Drigo" className={styles.brandLogo} /> : 'Drigo'}
        </Link>
        <nav className={styles.nav} aria-label="Account">
          {user ? (
            <>
              <Link to="/bookings">My bookings</Link>
              <span className={styles.greeting}>Hi, {user.name}</span>
              <button type="button" className={styles.signOut} onClick={handleSignOut}>
                Sign out
              </button>
            </>
          ) : (
            <Link to="/sign-in">Sign in</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
