import React from 'react';
import { createBrowserRouter, RouterProvider, Navigate, createRoutesFromElements, Route, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ScrollToTop } from './components/ScrollToTop';
import Landing from './pages/Landing';
import Terms from './pages/Terms';
import Dashboard from './pages/Dashboard';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import VerifyEmail from './pages/auth/VerifyEmail';
import ResetPassword from './pages/auth/ResetPassword';
import Profile from './pages/auth/Profile';
import HistoryPage from './pages/History';
import BrandProfilesPage from './pages/BrandProfiles';
import Badges from './pages/Badges';
import CalendarPage from './pages/Calendar';
import AnalyticsPage from './pages/Analytics';
import AssetLibraryPage from './pages/AssetLibrary';
import TemplatesPage from './pages/Templates';
import WorkspacesPage from './pages/Workspaces';
import AdminDashboard from './pages/AdminDashboard';
import Support from './pages/Support';
import TipsAndTricks from './pages/TipsAndTricks';
import PlatformGuide from './pages/PlatformGuide';
import StripeTest from './pages/StripeTest';
import { ProtectedRoute, AdminRoute, UserRoute } from './components/auth/ProtectedRoute';
import { AuthInitializer } from './components/auth/AuthInitializer';
import { Layout } from './components/Layout';
import { BrandKitProvider } from './BrandKitContext';

const RootLayout = () => (
  <AuthInitializer>
    <ScrollToTop />
    <Outlet />
  </AuthInitializer>
);

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<RootLayout />}>
      {/* Public Routes */}
      <Route path="/" element={<Landing />} />
      <Route path="/aszf" element={<Terms />} />
      <Route path="/stripe-test" element={<StripeTest />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      
      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          {/* Common Routes */}
          <Route path="/profile" element={<Profile />} />
          
          {/* User Only Routes */}
          <Route element={<UserRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/brand-profiles" element={<BrandProfilesPage />} />
            <Route path="/badges" element={<Badges />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/assets" element={<AssetLibraryPage />} />
            <Route path="/templates" element={<TemplatesPage />} />
            <Route path="/workspaces" element={<WorkspacesPage />} />
            <Route path="/support" element={<Support />} />
            <Route path="/guide" element={<PlatformGuide />} />
            <Route path="/tips" element={<TipsAndTricks />} />
          </Route>

          {/* Admin Only Routes */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/:tab" element={<AdminDashboard />} />
          </Route>
        </Route>
      </Route>
      
      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Route>
  )
);

export default function App() {
  return (
    <BrandKitProvider>
      <Toaster position="top-right" />
      <RouterProvider router={router} />
    </BrandKitProvider>
  );
}
