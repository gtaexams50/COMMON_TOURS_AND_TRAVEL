import { Navigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { ROLES } from '@/constants/roles';
import { LoadingScreen } from '@/components/common/loading-screen';

export function AdminRoute({ children }) {
  const { user, isLoading, isAuthenticated } = useAuth();

  if (isLoading) return <LoadingScreen />;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== ROLES.ADMIN && user?.role !== ROLES.EMPLOYEE) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
