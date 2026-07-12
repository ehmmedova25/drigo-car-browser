import { Route, Routes } from 'react-router-dom';
import { CarsProvider } from './context/CarsProvider';
import CarListPage from './pages/CarListPage';
import CarDetailPage from './pages/CarDetailPage';
import ComparePage from './pages/ComparePage';
import { NotFound } from './pages/NotFound';

function App() {
  return (
    <CarsProvider>
      <Routes>
        <Route path="/" element={<CarListPage />} />
        <Route path="/cars/:id" element={<CarDetailPage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </CarsProvider>
  );
}

export default App;
