import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './layouts/AppLayout';
import AtractivosPage from './pages/app/AtractivosPage';
import DashboardHomePage from './pages/app/DashboardHomePage';
import ExperienciasPage from './pages/app/ExperienciasPage';
import MapPage from './pages/app/MapPage';
import PlanCheckoutPage from './pages/app/PlanCheckoutPage';
import PlanPage from './pages/app/PlanPage';
import ReservaExperienciaPage from './pages/app/ReservaExperienciaPage';
import ReservasPage from './pages/app/ReservasPage';
import RutaDetailPage from './pages/app/RutaDetailPage';
import RutasPage from './pages/app/RutasPage';
import ShareViajePage from './pages/ShareViajePage';
import ViajeDetailPage from './pages/app/ViajeDetailPage';
import ViajeFormPage from './pages/app/ViajeFormPage';
import ViajesPage from './pages/app/ViajesPage';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

function LandingLayout() {
  return (
    <>
      <Navbar />
      <LandingPage />
    </>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingLayout />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/registro" element={<RegisterPage />} />
      <Route path="/compartir/:token" element={<ShareViajePage />} />
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardHomePage />} />
        <Route path="viajes" element={<ViajesPage />} />
        <Route path="viajes/nuevo" element={<ViajeFormPage />} />
        <Route path="viajes/:id" element={<ViajeDetailPage />} />
        <Route path="viajes/:id/editar" element={<ViajeFormPage />} />
        <Route path="atractivos" element={<AtractivosPage />} />
        <Route path="mapa" element={<MapPage />} />
        <Route path="experiencias" element={<ExperienciasPage />} />
        <Route path="reserva/:id" element={<ReservaExperienciaPage />} />
        <Route path="reservas" element={<ReservasPage />} />
        <Route path="plan" element={<PlanPage />} />
        <Route path="plan/checkout/:planId" element={<PlanCheckoutPage />} />
        <Route path="rutas" element={<RutasPage />} />
        <Route path="rutas/:id" element={<RutaDetailPage />} />
      </Route>
    </Routes>
  );
}

export default App;
