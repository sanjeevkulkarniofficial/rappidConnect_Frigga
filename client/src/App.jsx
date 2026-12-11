import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { CartProvider } from './context/CartContext';
import ProtectedRoute from './components/ProtectedRoute';

import DiscoveryHome from './pages/DiscoveryHome';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const SignupPage = lazy(() => import('./pages/SignupPage'));
const VendorProfilePage = lazy(() => import('./pages/VendorProfilePage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const AccountHubPage = lazy(() => import('./pages/AccountHubPage'));
const VendorDashboard = lazy(() => import('./pages/VendorDashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

const PageLoader = () => (
  <div className="min-h-screen cyber-bg flex items-center justify-center">
    <div className="w-10 h-10 rounded-full border-2 border-cyan-500/30 border-t-cyan-600 animate-spin" />
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <CartProvider>
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: '#FFFFFF',
                  color: '#0F172A',
                  border: '1px solid rgba(6, 182, 212, 0.35)',
                  borderRadius: '14px',
                  fontSize: '13px',
                  boxShadow: '0 10px 25px -10px rgba(15, 23, 42, 0.15)',
                },
              }}
            />

            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<DiscoveryHome />} />
                <Route path="/vendors/:id" element={<VendorProfilePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />

                <Route
                  path="/checkout"
                  element={
                    <ProtectedRoute allowedRoles={['customer']}>
                      <CheckoutPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/account"
                  element={
                    <ProtectedRoute allowedRoles={['customer']}>
                      <AccountHubPage />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/vendor"
                  element={
                    <ProtectedRoute allowedRoles={['vendor']}>
                      <VendorDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </CartProvider>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
