import { createContext, useCallback, useContext, useReducer } from 'react';
import { initialToastState, toastReducer } from '../state/toastReducer';

const ToastContext = createContext(null);
const AUTO_DISMISS_MS = 4000;
let nextId = 0;

export function ToastProvider({ children }) {
  const [toasts, dispatch] = useReducer(toastReducer, initialToastState);

  const removeToast = useCallback((id) => dispatch({ type: 'REMOVE_TOAST', id }), []);

  const addToast = useCallback(
    (message, type = 'info') => {
      const id = ++nextId;
      dispatch({ type: 'ADD_TOAST', toast: { id, message, type } });
      setTimeout(() => dispatch({ type: 'REMOVE_TOAST', id }), AUTO_DISMISS_MS);
      return id;
    },
    [],
  );

  return <ToastContext.Provider value={{ toasts, addToast, removeToast }}>{children}</ToastContext.Provider>;
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
