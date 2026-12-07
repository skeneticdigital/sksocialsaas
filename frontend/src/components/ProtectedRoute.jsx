import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { adminUser, customerUser, loading } = useAuth();
  const location = useLocation();
  const isAdminRoute = allowedRoles?.includes('super_admin');
  const activeUser = isAdminRoute ? adminUser : customerUser;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-navy-900" />
          <p className="text-sm font-medium text-slate-600">Loading Skenetic Social AI...</p>
        </div>
      </div>
    );
  }

  if (!activeUser) {
    const loginPath = isAdminRoute ? '/admin/login' : '/login';
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(activeUser.role)) {
    const fallback = activeUser.role === 'super_admin' ? '/admin/dashboard' : '/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return children;
}
