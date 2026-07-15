import { Navigate, Route, Routes } from 'react-router-dom';
import { LoginPage } from '@/features/auth/pages/login-page';
import { AdminLayout } from '@/components/layout/admin-layout';
import { DeveloperLayout } from '@/components/layout/developer-layout';
import { AdminRoute } from '@/components/guards/admin-route';
import { DeveloperRoute } from '@/components/guards/developer-route';
import { ProtectedRoute } from '@/components/guards/protected-route';
import { AdminDashboardPage } from '@/pages/admin/dashboard-page';
import { AdminModulePlaceholderPage } from '@/pages/admin/module-placeholder-page';
import { AdminProfilePage } from '@/pages/admin/profile-page';
import { LeadsPage } from '@/pages/admin/leads-page';
import { LeadDetailPage } from '@/pages/admin/lead-detail-page';
import { PackagesPage } from '@/pages/admin/packages-page';
import { CreatePackagePage } from '@/pages/admin/create-package-page';
import { EditPackagePage } from '@/pages/admin/edit-package-page';
import { VendorsPage } from '@/pages/admin/vendors-page';
import { FinanceReportsPage } from '@/pages/admin/finance-reports-page';
import { AdminUserUiPage } from '@/pages/admin/user-ui-page';
import { EmployeesPage } from '@/pages/admin/employees-page';
import { DeveloperDashboardPage } from '@/pages/developer/dashboard-page';
import { DeveloperModulePlaceholderPage } from '@/pages/developer/module-placeholder-page';
import { DeveloperProfilePage } from '@/pages/developer/profile-page';
import { AdminAccountsPage } from '@/pages/developer/admin-accounts-page';
import { UnauthorizedPage } from '@/pages/errors/unauthorized-page';
import { NotFoundPage } from '@/pages/errors/not-found-page';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { LoadingScreen } from '@/components/common/loading-screen';

// Public Marketing Website
import { PublicLayout } from '@/components/layout/public-layout';
import { PublicHomePage } from '@/pages/public/home-page';
import { PublicPackagesPage } from '@/pages/public/packages-page';
import { PublicPackageDetailPage } from '@/pages/public/package-detail-page';
import { PublicContactPage } from '@/pages/public/contact-page';
import { PublicTransportPage } from '@/pages/public/transport-page';
import { PublicAboutPage } from '@/pages/public/about-page';
import { PublicGalleryPage } from '@/pages/public/gallery-page';
import { PublicRegionDetailPage } from '@/pages/public/region-detail-page';
import { PublicDealsPage } from '@/pages/public/deals-page';

function RootRedirect() {
  const { user, isLoading, isDeveloper } = useAuth();

  if (isLoading) return <LoadingScreen />;

  if (!user) return <Navigate to="/login" replace />;

  return <Navigate to={isDeveloper ? '/developer/dashboard' : '/dashboard'} replace />;
}

export function AppRouter() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<PublicHomePage />} />
        <Route path="/contact" element={<PublicContactPage />} />
        <Route path="/packages" element={<PublicPackagesPage />} />
        <Route path="/packages/:slug" element={<PublicPackageDetailPage />} />
        <Route path="/transport" element={<PublicTransportPage />} />
        <Route path="/tempo-traveller-in-varanasi" element={<PublicTransportPage />} />
        <Route path="/about" element={<PublicAboutPage />} />
        <Route path="/gallery" element={<PublicGalleryPage />} />
        <Route path="/regions/:regionId" element={<PublicRegionDetailPage />} />
        <Route path="/deals" element={<PublicDealsPage />} />
      </Route>

      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/unauthorized"
        element={
          <ProtectedRoute>
            <UnauthorizedPage />
          </ProtectedRoute>
        }
      />

      {/* Admin CRM — ADMIN only */}
      <Route
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route path="/dashboard" element={<AdminDashboardPage />} />
        <Route path="/lead-queue" element={<Navigate to="/leads" replace />} />
        <Route path="/leads" element={<LeadsPage />} />
        <Route path="/leads/:id" element={<LeadDetailPage />} />
        <Route path="/customers" element={<Navigate to="/leads?status=Confirmed+Customer" replace />} />
        <Route path="/trips" element={<Navigate to="/leads?status=Confirmed+Customer" replace />} />
        <Route path="/admin/packages" element={<PackagesPage />} />
        <Route path="/admin/packages/new" element={<CreatePackagePage />} />
        <Route path="/admin/packages/:id/edit" element={<EditPackagePage />} />
        <Route path="/vendors" element={<VendorsPage />} />
        <Route path="/finance-reports" element={<FinanceReportsPage />} />
        <Route path="/profile" element={<AdminProfilePage />} />
        <Route path="/user-ui" element={<AdminUserUiPage />} />
        <Route path="/employees" element={<EmployeesPage />} />
      </Route>

      {/* Developer Portal — DEVELOPER only */}
      <Route
        path="/developer"
        element={
          <DeveloperRoute>
            <DeveloperLayout />
          </DeveloperRoute>
        }
      >
        <Route index element={<Navigate to="/developer/dashboard" replace />} />
        <Route path="dashboard" element={<DeveloperDashboardPage />} />
        <Route path="admins" element={<AdminAccountsPage />} />
        <Route path="website-settings" element={<DeveloperModulePlaceholderPage />} />
        <Route path="company-settings" element={<DeveloperModulePlaceholderPage />} />
        <Route path="communication-settings" element={<DeveloperModulePlaceholderPage />} />
        <Route path="payment-settings" element={<DeveloperModulePlaceholderPage />} />
        <Route path="backup" element={<DeveloperModulePlaceholderPage />} />
        <Route path="logs" element={<DeveloperModulePlaceholderPage />} />
        <Route path="profile" element={<DeveloperProfilePage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
