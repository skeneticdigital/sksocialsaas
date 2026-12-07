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
import AdminDashboardHome from './pages/AdminDashboardHome';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminPlansPage from './pages/AdminPlansPage';
import AdminSubscriptionsPage from './pages/AdminSubscriptionsPage';
import AdminCouponsPage from './pages/AdminCouponsPage';
import StagePlaceholderPage from './pages/StagePlaceholderPage';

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
                <StagePlaceholderPage
                  title="AI Content Studio"
                  description="Generate platform-tailored captions, headlines, CTAs, and hashtags powered by Google Gemini using your active business profile."
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/poster-studio"
            element={
              <ProtectedRoute allowedRoles={['customer', 'agency']}>
                <StagePlaceholderPage
                  title="AI Poster Studio"
                  description="Generate promotional, festival, and product ad posters with your brand logo and color scheme."
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/hashtags"
            element={
              <ProtectedRoute allowedRoles={['customer', 'agency']}>
                <StagePlaceholderPage
                  title="AI Hashtag Generator"
                  description="Generate Popular, Niche, Local, and Industry-specific hashtags tailored to your business."
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/assistant"
            element={
              <ProtectedRoute allowedRoles={['customer', 'agency']}>
                <StagePlaceholderPage
                  title="AI Marketing Assistant"
                  description="Chat with a brand-aware AI marketing strategist with saved conversation history."
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/calendar"
            element={
              <ProtectedRoute allowedRoles={['customer', 'agency']}>
                <StagePlaceholderPage
                  title="Content Calendar"
                  description="Plan, schedule, and manage monthly posts across all social media platforms."
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/campaigns"
            element={
              <ProtectedRoute allowedRoles={['customer', 'agency']}>
                <StagePlaceholderPage
                  title="Campaign Manager"
                  description="Organize multi-platform marketing campaigns, objectives, timelines, and performance."
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/social"
            element={
              <ProtectedRoute allowedRoles={['customer', 'agency']}>
                <StagePlaceholderPage
                  title="Social Media Accounts"
                  description="Connect Facebook, Instagram, LinkedIn, and YouTube accounts via official OAuth."
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/billing"
            element={
              <ProtectedRoute allowedRoles={['customer', 'agency']}>
                <StagePlaceholderPage
                  title="Subscription & Billing"
                  description="Manage Starter, Professional, and Agency plans with Razorpay checkout and invoices."
                />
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
