import { createContext, useContext } from 'react';
import { useCars } from '../hooks/useCars';

const CarsContext = createContext(null);

export function CarsProvider({ children }) {
  const cars = useCars();
  return <CarsContext.Provider value={cars}>{children}</CarsContext.Provider>;
}

export function useCarsContext() {
  const context = useContext(CarsContext);
  if (!context) {
    throw new Error('useCarsContext must be used within a CarsProvider');
  }
  return context;
}
