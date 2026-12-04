// src/App.jsx
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';
import HomePage from './pages/Home/Home';
import ModelsPage from './pages/ModelsPage/ModelsPage';
import AboutPage from './pages/AboutPage/AboutPage';
import DealershipsPage from './pages/DealershipsPage/DealershipsPage';
import Configurator from './pages/Configurator/Configurator';
import VehicleDetails from './pages/VehicleDetails/VehicleDetails';
import AccountPage from './pages/AccountPage/AccountPage';
import NotFound from './pages/NotFound/NotFound';
import LoginPage from './pages/LoginPage/LoginPage';
import SignupPage from './pages/SignupPage/SignupPage';

const App = () => {
  return (
    <Router>
      <div className="app">
        <Routes>
          {/* Pages WITH Navbar + Footer */}
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/models" element={<ModelsPage />} />
            <Route path="/vehicle/:id" element={<VehicleDetails />} />
            <Route path="/build" element={<Configurator />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/dealerships" element={<DealershipsPage />} />
            <Route
              path="/account"
              element={
                <ProtectedRoute>
                  <AccountPage />
                </ProtectedRoute>
              }
            />
            {/* "*" means "any other address" -> 404 page. Keep it LAST. */}
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* Pages WITHOUT Navbar + Footer */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;
