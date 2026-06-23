import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';

const Fallback = () => (
  <div className="fixed inset-0 flex items-center justify-center bg-background">
    <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
  </div>
);

export function AdminRoute() {
  const { isAuthenticated, isAdmin, isLoadingAuth, authChecked } = useAuth();
  const location = useLocation();

  if (isLoadingAuth || !authChecked) return <Fallback />;
  if (!isAuthenticated) return <Navigate to={`/admin/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return <Outlet />;
}

export function SuperAdminRoute() {
  const { isSuperAdmin, isLoadingAuth, authChecked } = useAuth();
  if (isLoadingAuth || !authChecked) return <Fallback />;
  if (!isSuperAdmin) return <Navigate to="/admin" replace />;
  return <Outlet />;
}
