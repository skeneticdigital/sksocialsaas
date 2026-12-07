import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import AdminLoginPage from './pages/AdminLoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import DashboardHome from './pages/DashboardHome';
import BusinessProfilesPage from './pages/BusinessProfilesPage';
import ContentStudioPage from './pages/ContentStudioPage';
import PosterStudioPage from './pages/PosterStudioPage';
import HashtagGeneratorPage from './pages/HashtagGeneratorPage';
import MarketingAssistantPage from './pages/MarketingAssistantPage';
import ContentCalendarPage from './pages/ContentCalendarPage';
import CampaignsPage from './pages/CampaignsPage';
import SocialAccountsPage from './pages/SocialAccountsPage';
import BillingPage from './pages/BillingPage';
import AdminDashboardHome from './pages/AdminDashboardHome';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminPlansPage from './pages/AdminPlansPage';
import AdminSubscriptionsPage from './pages/AdminSubscriptionsPage';
import AdminCouponsPage from './pages/AdminCouponsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Customer & Agency Auth */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />

          {/* Customer & Agency Workspace */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['customer', 'agency']}>
                <DashboardHome />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/businesses"
            element={
              <ProtectedRoute allowedRoles={['customer', 'agency']}>
                <BusinessProfilesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/content-studio"
            element={
              <ProtectedRoute allowedRoles={['customer', 'agency']}>
                <ContentStudioPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/poster-studio"
            element={
              <ProtectedRoute allowedRoles={['customer', 'agency']}>
                <PosterStudioPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/hashtags"
            element={
              <ProtectedRoute allowedRoles={['customer', 'agency']}>
                <HashtagGeneratorPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/assistant"
            element={
              <ProtectedRoute allowedRoles={['customer', 'agency']}>
                <MarketingAssistantPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/calendar"
            element={
              <ProtectedRoute allowedRoles={['customer', 'agency']}>
                <ContentCalendarPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/campaigns"
            element={
              <ProtectedRoute allowedRoles={['customer', 'agency']}>
                <CampaignsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/social"
            element={
              <ProtectedRoute allowedRoles={['customer', 'agency']}>
                <SocialAccountsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/billing"
            element={
              <ProtectedRoute allowedRoles={['customer', 'agency']}>
                <BillingPage />
              </ProtectedRoute>
            }
          />

          {/* Super Admin Routes */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['super_admin']}>
                <AdminDashboardHome />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={['super_admin']}>
                <AdminUsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/plans"
            element={
              <ProtectedRoute allowedRoles={['super_admin']}>
                <AdminPlansPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/subscriptions"
            element={
              <ProtectedRoute allowedRoles={['super_admin']}>
                <AdminSubscriptionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/coupons"
            element={
              <ProtectedRoute allowedRoles={['super_admin']}>
                <AdminCouponsPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
