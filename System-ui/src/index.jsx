import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Import the main layout component
import MainLayout from './layouts/MainLayout';

// Import all the page components for each feature
// Tenant Management
import TenantDashboardPage from './features/tenant-management/pages/TenantDashboardPage';
import OnboardingWizardPage from './features/tenant-management/pages/OnboardingWizardPage';

// Billing Management
import TierSetupPage from './features/billing-management/pages/TierSetupPage';
import BillingOperationsPage from './features/billing-management/pages/BillingOperationsPage';


// Global Configuration
import SecuritySettingsPage from './features/global-configuration/pages/SecuritySettingsPage';

// Monitoring
import MonitoringDashboardPage from './features/monitoring/pages/MonitoringDashboardPage';
import SecurityInsightsPage from './features/monitoring/pages/SecurityInsightsPage';
import SecurityEventDetailsPage from './features/monitoring/pages/SecurityEventDetailsPage';

// Data Management
import DataMigrationPage from './features/data-management/pages/DataMigrationPage';
import TenantDetailsPage from './features/tenant-management/components/TenantDeailspage';
import Dashboard from './features/dashboard';
import Home from './features/home';
import FuzzyText from './components/FuzzyText';
import Login from './features/login';
import TenantMigrationPage from './features/data-management/pages/TenantMigrationPage';
import RoleSetting from './features/userRoleSetting';
import CreateUserPage from './features/CreateUserPage';
import UsageMetricsPage from './features/UsageMetricsPage/UsageMetricsPage';
import BankTransferApprovals from './features/payments/BankTransferApprovals';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<OnboardingWizardPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<MainLayout pageTitle="Dashboard"><Dashboard /></MainLayout>} />
        <Route path="/tenants" element={<MainLayout pageTitle="Tenants" permission="super_admin"><TenantDashboardPage /></MainLayout>} />
        <Route path="/tenants/:companyId" element={<MainLayout pageTitle="Tenants" permission="super_admin"><TenantDetailsPage /></MainLayout>} />
        <Route path="/tenants/onboarding" element={<MainLayout pageTitle="Tenant Onboarding" permission="super_admin"><OnboardingWizardPage /></MainLayout>} />
        <Route path="/billing/tiers" element={<MainLayout pageTitle="Billing Tiers" permission="read_pricing_tier"><TierSetupPage /></MainLayout>} />
        <Route path="/billing/operations" element={<MainLayout pageTitle="Billing Operations" permission="read_pricing_plan"><BillingOperationsPage /></MainLayout>} />
        <Route path="/configuration/security" element={<MainLayout pageTitle="Security Settings" permission="security.read"><SecuritySettingsPage /></MainLayout>} />
        <Route path="/settings" element={<MainLayout pageTitle="Security Settings" permission="security.read"><SecuritySettingsPage /></MainLayout>} />
        <Route path="/RoleSetting" element={<MainLayout pageTitle="Security Settings" permission="super_admin"><RoleSetting /></MainLayout>} />
        <Route path="/usage-metrics" element={<MainLayout pageTitle="API Metrics Page" permission="monitoring.read"><UsageMetricsPage /></MainLayout>} />
        <Route path="/monitoring" element={<MainLayout pageTitle="Monitoring Dashboard" permission="monitoring.read"><MonitoringDashboardPage /></MainLayout>} />
        <Route path="/configuration/security-insights" element={<MainLayout pageTitle="Security Insights" permission="security.read"><SecurityInsightsPage /></MainLayout>} />
        <Route path="/security/event/:id" element={<MainLayout pageTitle="Security Analysis" permission="security.read"><SecurityEventDetailsPage /></MainLayout>} />
        <Route path="/user" element={<MainLayout pageTitle="Create User Page" permission="super_admin"><CreateUserPage /></MainLayout>} />
        <Route path="/data/migration" element={<MainLayout pageTitle="Data Migration" permission="tenant.export"><DataMigrationPage /></MainLayout>} />
        <Route path="/data/tenant" element={<MainLayout pageTitle="Migration" permission="tenant.export"><TenantMigrationPage /></MainLayout>} />
        <Route path="/billing/payments" element={<MainLayout pageTitle="Payments" permission="tenant.export"><BankTransferApprovals /></MainLayout>} />

        {/* A catch-all route for 404 Not Found pages */}
        <Route path="*" element={
          <div className="flex flex-col min-h-screen items-center justify-center bg-gray-50 text-gray-700">
            <div className="text-center">
              <FuzzyText
                baseIntensity={1}
                hoverIntensity={2}
                enableHover={true}
                color="#000000"
              >
                {"          404\nPage Not Found"}
              </FuzzyText>

            </div>
          </div>
        } />
      </Routes>
    </BrowserRouter>
  );
}



export default App;
