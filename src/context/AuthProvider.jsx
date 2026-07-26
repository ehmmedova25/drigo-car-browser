import { createContext, useCallback, useContext, useEffect, useReducer } from 'react';
import { authReducer, initialAuthState } from '../state/authReducer';

const STORAGE_KEY = 'drigo:user';
const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialAuthState, (initial) => ({
    ...initial,
    user: readStoredUser(),
  }));

  useEffect(() => {
    if (state.user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [state.user]);

  const signIn = useCallback((user) => dispatch({ type: 'SIGN_IN', user }), []);
  const signOut = useCallback(() => dispatch({ type: 'SIGN_OUT' }), []);

  return <AuthContext.Provider value={{ user: state.user, signIn, signOut }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
