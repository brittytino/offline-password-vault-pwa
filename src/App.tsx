import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import OfflineAlert from './components/OfflineAlert';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollManager from './components/ScrollManager';
import { Loader } from './components/ui/kit';
import { AuthProvider } from './contexts/AuthContext';
import { CryptoProvider } from './contexts/CryptoContext';
import { DataProvider } from './contexts/DataContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { ThemeProvider } from './contexts/ThemeContext';

const Landing = lazy(() => import('./pages/Landing'));
const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const VaultManager = lazy(() => import('./pages/VaultManager'));
const SecureNotes = lazy(() => import('./pages/SecureNotes'));
const PasswordGenerator = lazy(() => import('./pages/PasswordGenerator'));
const SecurityAnalyzer = lazy(() => import('./pages/SecurityAnalyzer'));
const DataBackup = lazy(() => import('./pages/DataBackup'));
const EmergencyAccess = lazy(() => import('./pages/EmergencyAccess'));
const Settings = lazy(() => import('./pages/Settings'));

const PageLoader = () => <Loader label="Opening up…" className="min-h-[70vh] justify-center" />;

/** Everything behind the lock shares this frame. */
const AppLayout: React.FC = () => (
  <ProtectedRoute>
    <div className="lg:flex">
      <Navbar />
      <main className="min-w-0 flex-1 px-5 pb-28 pt-6 sm:px-8 lg:px-10 lg:pb-16 lg:pt-10 xl:px-14">
        <div className="mx-auto max-w-6xl">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
    </div>
  </ProtectedRoute>
);

function App() {
  return (
    <Router>
      <AuthProvider>
        <CryptoProvider>
          <DataProvider>
            <ThemeProvider>
              <NotificationProvider>
                <ScrollManager />
                <OfflineAlert />
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    <Route path="/" element={<Landing />} />
                    <Route path="/unlock" element={<Login />} />
                    <Route element={<AppLayout />}>
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/vault" element={<VaultManager />} />
                      <Route path="/secure-notes" element={<SecureNotes />} />
                      <Route path="/password-generator" element={<PasswordGenerator />} />
                      <Route path="/security-analyzer" element={<SecurityAnalyzer />} />
                      <Route path="/data-backup" element={<DataBackup />} />
                      <Route path="/emergency-access" element={<EmergencyAccess />} />
                      <Route path="/settings" element={<Settings />} />
                    </Route>
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </Suspense>
              </NotificationProvider>
            </ThemeProvider>
          </DataProvider>
        </CryptoProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
