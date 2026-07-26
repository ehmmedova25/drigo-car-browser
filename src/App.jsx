import { Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthProvider';
import { ToastProvider } from './context/ToastProvider';
import { BookingsProvider } from './context/BookingsProvider';
import { CarsProvider } from './context/CarsProvider';
import { ToastViewport } from './components/ToastViewport';
import CarListPage from './pages/CarListPage';
import CarDetailPage from './pages/CarDetailPage';
import ComparePage from './pages/ComparePage';
import SignInPage from './pages/SignInPage';
import { NotFound } from './pages/NotFound';

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BookingsProvider>
          <CarsProvider>
            <Routes>
              <Route path="/" element={<CarListPage />} />
              <Route path="/cars/:id" element={<CarDetailPage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/sign-in" element={<SignInPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </CarsProvider>
          <ToastViewport />
        </BookingsProvider>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
