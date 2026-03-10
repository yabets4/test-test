import { BrowserRouter, Routes, Route, Outlet, Navigate, useLocation } from 'react-router-dom';
import { ErrorProvider } from '../contexts/ErrorContext';
import PermissionGuard from '../components/PermissionGuard';

import Layout from '../components/Layout';
import Login from '../pages/Login.jsx';
import Home from '../pages/home.jsx';

import Customers from '../pages/crm/Customer/Customers.jsx';
import Quotes from '../pages/crm/Quotes/Quotes';
import CreateQuote from '../pages/crm/Quotes/CreateQuote.jsx';
import QuoteDetailsPage from '../pages/crm/Quotes/QuoteDetailsPage.jsx';
import PaymentEntryForm from '../pages/crm/Payment/PaymentEntryForm.jsx';
import PaymentTrackingPage from '../pages/crm/Payment/PaymentTrackingPage.jsx';
import SalesReports from '../pages/crm/SalesReports';
import ChangeRequests from '../pages/crm/ChangeRequests';
import AnalyticsPage from '../pages/crm/analytics.jsx';
import CreateSalesOrder from '../pages/crm/SalesOrder/createSalesOrder.jsx';
import SalesOrderList from '../pages/crm/SalesOrder/salesOrderList.jsx';
import LeadList from '../pages/crm/Lead/LeadList.jsx';
import LeadDetailPage from '../pages/crm/Lead/LeadDetailPage.jsx';
import MetaManager from '../pages/crm/Lead/ads/meta/MetaManager.jsx';
import TikTokManager from '../pages/crm/Lead/ads/tiktok/TikTokManager.jsx';
import MarketingManager from '../pages/crm/Marketing/MarketingManager.jsx';
import ManualLeadForm from '../pages/crm/Lead/ManualLeadForm.jsx';
import CustomerformPage from '../pages/crm/Customer/customerformPage.jsx';
import SalesOrderDetailRefactored from '../pages/crm/SalesOrder/SalesOrderDetailRefactored.jsx';
import CustomersProfile from '../pages/crm/Customer/CustomersProfie.jsx';
import OpportunityList from '../pages/crm/Opportunity/OpportunityList.jsx';
import OpportunityForm from '../pages/crm/Opportunity/OpportunityForm.jsx';
import CRMSettings from '../pages/crm/settings/CRMSettings.jsx';
import CommunicationLogPage from '../pages/crm/Communication/CommunicationLogPage.jsx';


import HRLoanManagementPage from '../pages/hr/Loan/LoanManagementPage';
import PycoDashboard from '../pages/hr/PycoDashboard';


// Project & Task Management pages
import ToolAssignments from '../pages/ProjectTaskManagement/ToolAssignments.jsx';


import CustomReportBuilder from '../pages/reports/CustomReportBuilder.jsx';
import Dashboardd from '../pages/reports/Dashboard.jsx';
import KPIs from '../pages/reports/KPIs.jsx';
import ScheduledReports from '../pages/reports/ScheduledReports.jsx';
import Alertss from '../pages/reports/Alerts.jsx';
import AssetReports from '../pages/reports/BuiltInReports/AssetReports.jsx';
import FinanceReports from '../pages/reports/BuiltInReports/FinanceReports.jsx';
import HRReports from '../pages/reports/BuiltInReports/HRReports.jsx';
import InventoryReports from '../pages/reports/BuiltInReports/InventoryReports.jsx';
import ProjectReports from '../pages/reports/BuiltInReports/ProjectReports.jsx';
import QualityReports from '../pages/reports/BuiltInReports/QualityReports.jsx';
import SalesReportss from '../pages/reports/BuiltInReports/SalesReports.jsx';


import Dashboard from '../pages/finance/Dashboard';
import Income from '../pages/finance/Income';
import Expenses from '../pages/finance/Expenses';
import Receivables from '../pages/finance/Receivables';
import Payables from '../pages/finance/Payables';
import Payments from '../pages/finance/Payments';
import Loans from '../pages/finance/Loans';
import Reconciliation from '../pages/finance/Reconciliation';
import PayrollIntegration from '../pages/finance/PayrollIntegration';
import Reports from '../pages/finance/Reports';
import ProfitLossStatement from '../pages/finance/fs/ProfitLossStatement.jsx'
import BalanceSheet from '../pages/finance/fs/BalanceSheet.jsx'
import CashFlowStatement from '../pages/finance/fs/CashFlowStatement.jsx';




import EmployeeListPage from '../pages/hr/EmployeeManagement/EmployeeListPage.jsx';
import DepartmentsPage from '../pages/hr/Departments/DepartmentsPage.jsx';
import EmployeeLeaveBalances from '../pages/hr/EmployeeLeaveBalances.jsx';
import EmployeeDetailsPage from '../pages/hr/EmployeeManagement/EmployeeDetailsPage.jsx';
import EmployeeFormPage from '../pages/hr/EmployeeManagement/EmployeeFormPage.jsx';
import PerformanceDashboardPage from '../pages/hr/PerformanceManagement/PerformanceDashboardPage.jsx';
import ReviewFormPage from '../pages/hr/PerformanceManagement/ReviewFormPage.jsx';
import FeedbackLogPage from '../pages/hr/PerformanceManagement/FeedbackLogPage.jsx';
import AttendanceLogPage from '../pages/hr/AttendanceManagement/AttendanceLogPage.jsx';
import ShiftSchedulePage from '../pages/hr/AttendanceManagement/ShiftSchedulePage.jsx';
import LeaveRequestPage from '../pages/hr/LeaveManagement/LeaveRequestPage.jsx';
import LeaveApprovalPage from '../pages/hr/LeaveManagement/LeaveApprovalPage.jsx';
import LeaveCalendarPage from '../pages/hr/LeaveManagement/LeaveCalendarPage.jsx';
import CompensationSettingsPage from '../pages/hr/PayrollManagement/CompensationSettingsPage.jsx';
import PayslipHistoryPage from '../pages/hr/PayrollManagement/PayslipHistoryPage.jsx';
import PayrollProcessingPage from '../pages/hr/PayrollManagement/PayrollProcessingPage.jsx';
import PayslipPage from '../pages/hr/PayrollManagement/PaySlip.jsx';
import ReportsDashboardPage from '../pages/hr/HRReporting/ReportsDashboardPage.jsx';
import LeaveRequestHistoryPlaceholder from '../pages/hr/LeaveManagement/LeaveRequestHistoryPlaceholder.jsx';
import LeaveRequestHistory from '../pages/hr/LeaveManagement/LeaveRequestHistory.jsx';
import FeedbackLog from '../pages/hr/PerformanceManagement/FeedbackLog.jsx';
import PerformanceReviewPage from '../pages/hr/PerformanceManagement/PerformanceReviewPage.jsx';
import AttendancePage from '../pages/hr/AttendanceManagement/AttendancePage.jsx';
import AssetAssignmentPage from '../pages/hr/ToolAssetAssignment/AssetAssignmentPage.jsx';
import ToolCheckoutLogPage from '../pages/hr/ToolAssetAssignment/ToolCheckoutLogPage.jsx';
import SpecificReportPage from '../pages/hr/HRReporting/SpecificReportPage.jsx';
import NotificationsPage from '../pages/hr/NotificationsPage.jsx';
import OnboardingChecklistPage from '../pages/hr/OnboardingManagement/OnboardingChecklistPage.jsx';
import OffboardingChecklistPage from '../pages/hr/OnboardingManagement/OffboardingChecklistPage.jsx';
import OnboardingTemplatePage from '../pages/hr/OnboardingManagement/OnboardingTemplatePage.jsx';
import OffboardingTemplatePage from '../pages/hr/OnboardingManagement/OffboardingTemplatePage.jsx';
import ProjectKanbanBoardPage from '../pages/ProjectTaskManagement/ProjectKanbanBoardPage.jsx';
import EmployeeEdit from '../pages/hr/EmployeeManagement/EmployeeEdit.jsx';
import AttendanceSettingsPage from '../pages/hr/AttendanceManagement/AutoAttendance/AttendanceSettingsPage.jsx';
import AttendanceStatusCard from '../pages/hr/AttendanceManagement/AutoAttendance/AttendanceStatusCard.jsx';
import AttendanceLiveDashboard from '../pages/hr/AttendanceManagement/AutoAttendance/AttendanceLiveDashboard.jsx';
import LeavePolicySettingsPage from '../pages/hr/LeaveManagement/LeavePolicySettingsPage.jsx';




import ProjectListPage from '../pages/ProjectTaskManagement/ProjectListPage.jsx';
import ProjectDetailsPage from '../pages/ProjectTaskManagement/ProjectDetailsPage.jsx';
import ProjectFormPage from '../pages/ProjectTaskManagement/ProjectFormPage.jsx';
import TaskListPage from '../pages/ProjectTaskManagement/TaskListPage.jsx';
import TaskDetailsPage from '../pages/ProjectTaskManagement/TaskDetailsPage.jsx';
import TaskFormPage from '../pages/ProjectTaskManagement/TaskFormPage.jsx';
import ProjectGanttChartPage from '../pages/ProjectTaskManagement/ProjectGanttChartPage.jsx';
import ProfitabilityPage from '../pages/ProjectTaskManagement/ProjectProfitability.jsx';
import ProjectReportsPage from '../pages/ProjectTaskManagement/ProjectReportsPage.jsx';
import Projectsingle from '../pages/ProjectTaskManagement/ProjectSingle.jsx';
import ProjectMonteCarlo from '../pages/ProjectTaskManagement/ProjectMonteCarlo.jsx';





import RawMaterialListPage from '../pages/inventory/RawMaterials/RawMaterialListPage.jsx';
import RawMaterialDetailsPage from '../pages/inventory/RawMaterials/RawMaterialDetailsPage.jsx';
import RawMaterialFormPage from '../pages/inventory/RawMaterials/RawMaterialFormPage.jsx';
import RawMaterialMovementPage from '../pages/inventory/RawMaterials/RawMaterialMovementPage.jsx';
import RawMaterialMovementListPage from '../pages/inventory/RawMaterials/RawMaterialMovementListPage.jsx';
import RawMaterialMovementDetailsPage from '../pages/inventory/RawMaterials/RawMaterialMovementDetailsPage.jsx';
import RawMaterialReportsPage from '../pages/inventory/RawMaterials/RawMaterialReportsPage.jsx';
import FinishedGoodDetailsPage from '../pages/inventory/FinishedGoods/FinishedGoodDetailsPage.jsx';
import FinishedGoodListPage from '../pages/inventory/FinishedGoods/FinishedGoodListPage.jsx';
import FinishedGoodFormPage from '../pages/inventory/FinishedGoods/FinishedGoodFormPage.jsx';
import OrderFulfillmentPage from '../pages/inventory/FinishedGoods/OrderFulfillmentPage.jsx';
import ToolMachineListPage from '../pages/inventory/ToolsMachinery/ToolMachineListPage.jsx';
import ToolMachineDetailsPage from '../pages/inventory/ToolsMachinery/ToolMachineDetailsPage.jsx';
import ToolMachineFormPage from '../pages/inventory/ToolsMachinery/ToolMachineFormPage.jsx';
import ToolUsageLogPage from '../pages/inventory/ToolsMachinery/ToolUsageLogPage.jsx';
import ToolMaintenancePage from '../pages/inventory/ToolsMachinery/ToolMaintenancePage.jsx';
import FixedAssetListPage from '../pages/inventory/FixedAssets/FixedAssetListPage.jsx';
import FixedAssetDetailsPage from '../pages/inventory/FixedAssets/FixedAssetDetailsPage.jsx';
import FixedAssetFormPage from '../pages/inventory/FixedAssets/FixedAssetFormPage.jsx';
import FixedAssetDisposalPage from '../pages/inventory/FixedAssets/FixedAssetDisposalPage.jsx';
import FixedAssetMaintenancePage from '../pages/inventory/FixedAssets/FixedAssetMaintenancePage.jsx';
import CategoriesPage from '../pages/inventory/Setting/categories/CategoriesPage.jsx'
import UOMPage from '../pages/inventory/Setting/uom/UOMPage.jsx';
import PycoOpsPage from '../pages/inventory/PycoOps/PycoOpsPage.jsx';




import ProductCatalogListPage from '../pages/ProductDesignManagement/ProductCatalog/ProductCatalogListPage.jsx';
import ProductCatalogDetailsPage from '../pages/ProductDesignManagement/ProductCatalog/ProductCatalogDetailsPage.jsx';
import ProductCatalogFormPage from '../pages/ProductDesignManagement/ProductCatalog/ProductCatalogFormPage.jsx';
import DesignLibraryPage from '../pages/ProductDesignManagement/DesignTemplates/DesignLibraryPage.jsx';
import DesignDetailsPage from '../pages/ProductDesignManagement/DesignTemplates/DesignDetailsPage.jsx';
import DesignUploadPage from '../pages/ProductDesignManagement/DesignTemplates/DesignUploadPage.jsx';
import DesignApprovalPage from '../pages/ProductDesignManagement/DesignTemplates/DesignApprovalPage.jsx';
import DesignApprovalDetailsPage from '../pages/ProductDesignManagement/DesignTemplates/DesignApprovalDetailsPage.jsx';
import BOMListPage from '../pages/ProductDesignManagement/BOMManagement/BOMListPage.jsx';
import BOMDetailsPage from '../pages/ProductDesignManagement/BOMManagement/BOMDetailsPage.jsx';
import DynamicBOMRulesPage from '../pages/ProductDesignManagement/BOMManagement/DynamicBOMRulesPage.jsx';
import BOMFormPage from '../pages/ProductDesignManagement/BOMManagement/BOMFormPage.jsx';
import CostingSettingsPage from '../pages/ProductDesignManagement/BOMManagement/CostingSettingsPage.jsx';
import MaterialNestingPage from '../pages/ProductDesignManagement/AdvancedFeatures/MaterialNestingPage.jsx';
import OffcutManagementPage from '../pages/ProductDesignManagement/AdvancedFeatures/OffcutManagementPage.jsx';
import MappingManagementPage from '../pages/FinanceManagement/Setting/MappingManagementPage.jsx';
import ProductDesignReportsPage from '../pages/ProductDesignManagement/ProductDesignReportsPage.jsx';
import MarginControlDashboard from '../pages/product/MarginControlDashboard.jsx';



import GeneralLedgerPage from '../pages/FinanceManagement/GeneralLedger/GeneralLedgerPage.jsx';
import JournalEntryFormPage from '../pages/FinanceManagement/GeneralLedger/JournalEntryFormPage.jsx';
import ChartOfAccountsPage from '../pages/FinanceManagement/GeneralLedger/ChartOfAccountsPage.jsx';
import FinancialPeriodManagementPage from '../pages/FinanceManagement/GeneralLedger/FinancialPeriodManagementPage.jsx';
import CurrencyManagementPage from '../pages/FinanceManagement/GeneralLedger/CurrencyManagementPage.jsx';
import AccountsPayableListPage from '../pages/FinanceManagement/AccountsPayable/AccountsPayableListPage.jsx';
import AccountsPayableDetailsPage from '../pages/FinanceManagement/AccountsPayable/AccountsPayableDetailsPage.jsx';
import VendorInvoiceFormPage from '../pages/FinanceManagement/AccountsPayable/VendorInvoiceFormPage.jsx';
import PaymentProcessingPage from '../pages/FinanceManagement/AccountsPayable/PaymentProcessingPage.jsx';
import VendorsManagementPage from '../pages/FinanceManagement/AccountsPayable/VendorManagementPage.jsx';
import VendorFormPage from '../pages/FinanceManagement/AccountsPayable/VendorFormPage.jsx';
import AccountsReceivableListPage from '../pages/FinanceManagement/AccountsReceivable/AccountsReceivableListPage.jsx';
import CustomerInvoiceFormPage from '../pages/FinanceManagement/AccountsReceivable/CustomerInvoiceFormPage.jsx';
import PaymentReceiptPage from '../pages/FinanceManagement/AccountsReceivable/PaymentReceiptPage.jsx';
import CreditManagementPage from '../pages/FinanceManagement/AccountsReceivable/CreditManagementPage.jsx';
import CreditFormPage from '../pages/FinanceManagement/AccountsReceivable/CreditFormPage.jsx';
import CustomerManagementPage from '../pages/FinanceManagement/AccountsReceivable/CustomerManagementPage.jsx';
import FixedAssetRegisterPage from '../pages/FinanceManagement/FixedAssetFinance/FixedAssetRegisterPage.jsx';
import DepreciationCalculationPage from '../pages/FinanceManagement/FixedAssetFinance/DepreciationCalculationPage.jsx';
import AssetDisposalReportingPage from '../pages/FinanceManagement/FixedAssetFinance/AssetDisposalReportingPage.jsx';
import BudgetingPage from '../pages/FinanceManagement/BudgetingForecasting/BudgetingPage.jsx';
import ForecastingPage from '../pages/FinanceManagement/BudgetingForecasting/ForecastingPage.jsx';
import VarianceAnalysisPage from '../pages/FinanceManagement/BudgetingForecasting/VarianceAnalysisPage.jsx';
import CashBalancePage from '../pages/FinanceManagement/CashBankManagement/CashBalancePage.jsx';
import BankReconciliationPage from '../pages/FinanceManagement/CashBankManagement/BankReconciliationPage.jsx';
import CashFlowStatementPage from '../pages/FinanceManagement/CashBankManagement/CashFlowStatementPage.jsx';
import PettyCashManagementPage from '../pages/FinanceManagement/CashBankManagement/PettyCashManagementPage.jsx';
import TaxSettingsPage from '../pages/FinanceManagement/TaxManagement/TaxSettingsPage.jsx';
import TaxCalculationPage from '../pages/FinanceManagement/TaxManagement/TaxCalculationPage.jsx';
import TaxFilingReportsPage from '../pages/FinanceManagement/TaxManagement/TaxFilingReportsPage.jsx';
import LoanManagementPage from '../pages/FinanceManagement/LoanLiabilityManagement/LoanManagementPage.jsx';
import LiabilityTrackingPage from '../pages/FinanceManagement/LoanLiabilityManagement/LiabilityTrackingPage.jsx';
import PayrollIntegrationPage from '../pages/FinanceManagement/PayrollAccounting/PayrollIntegrationPage.jsx';
import FinancialReportsDashboardPage from '../pages/FinanceManagement/FinancialReporting/FinancialReportsDashboardPage.jsx';
import BalanceSheetReportPage from '../pages/FinanceManagement/FinancialReporting/BalanceSheetReportPage.jsx';
import IncomeStatementReportPage from '../pages/FinanceManagement/FinancialReporting/IncomeStatementReportPage.jsx';
import CashFlowReportPage from '../pages/FinanceManagement/FinancialReporting/CashFlowReportPage.jsx';
import KPIDashboardPage from '../pages/FinanceManagement/FinancialReporting/KPIDashboardPage.jsx';
import CustomReportsPage from '../pages/FinanceManagement/FinancialReporting/CustomReportsPage.jsx';
import VendorDetailsPage from '../pages/FinanceManagement/AccountsPayable/VendorDetailsPage.jsx';

// Notifications
import SMSManagementPage from '../pages/notifications/SMSManagementPage.jsx';
import TelegramBotPage from '../pages/notifications/TelegramBotPage.jsx';
import MarketingLayout from '../pages/marketing/MarketingLayout.jsx';
import MarketingDashboard from '../pages/marketing/Dashboard.jsx';
import CampaignListPage from '../pages/marketing/Campaigns/CampaignListPage.jsx';
import SegmentManager from '../pages/marketing/Segments/SegmentManager.jsx';
import AutomationRules from '../pages/marketing/Automation/AutomationRules.jsx';
import ReferralDashboard from '../pages/marketing/Referral/ReferralDashboard.jsx';
import CouponManager from '../pages/marketing/Coupons/CouponManager.jsx';
import TemplateManager from '../pages/marketing/Templates/TemplateManager.jsx';
import TemplateFormPage from '../pages/marketing/Templates/TemplateFormPage.jsx';
import TemplateDetailsPage from '../pages/marketing/Templates/TemplateDetailsPage.jsx';
import CreateCampaignPage from '../pages/marketing/Campaigns/CreateCampaignPage.jsx';
import CreateSegmentPage from '../pages/marketing/Segments/CreateSegmentPage.jsx';
import CreateRulePage from '../pages/marketing/Automation/CreateRulePage.jsx';
import CreateCouponPage from '../pages/marketing/Coupons/CreateCouponPage.jsx';
import AffiliateListPage from '../pages/marketing/Affiliate/AffiliateListPage.jsx';
import AffiliateDetailsPage from '../pages/marketing/Affiliate/AffiliateDetailsPage.jsx';
import OnboardAffiliatePage from '../pages/marketing/Affiliate/OnboardAffiliatePage.jsx';
import TierManagementPage from '../pages/marketing/Affiliate/TierManagementPage.jsx';
import EcommerceConfigPage from '../pages/EcommerceManagement/EcommerceConfigPage.jsx';
import StoreLayoutBuilder from '../pages/EcommerceManagement/StoreLayoutBuilder.jsx';


import MainSetting from '../pages/setting/mainSetting.jsx';
import AuditLog from '../pages/setting/auditLog.jsx';
import Profile from '../pages/setting/profile.jsx';
import RoleSetting from '../pages/setting/userRoleSetting.jsx';
import SubscriptionRenewalPage from '../pages/setting/SubscriptionRenewalPage.jsx';
import JwtDecoder from '../components/JwtDecoder.jsx';


import ResetPassword from '../pages/ResetPassword.jsx';
import ForgotPassword from '../pages/ForgotPassword.jsx';
import CustomerPortalApp from '../pages/customerPortal.jsx';
import CreateReferralPage from '../pages/marketing/Referral/CreateReferralPage.jsx';
import IssuePointsPage from '../pages/marketing/Referral/IssuePointsPage.jsx';
import LoyaltyTiersPage from '../pages/marketing/Referral/LoyaltyTiersPage.jsx';

import FuzzyText from './components/FuzzyText.jsx';

function useAuth() {
  const session = localStorage.getItem("session");
  return { user: session ? JSON.parse(session) : null };
}

// Check if the overall session (refresh token) is expired.
function isSessionExpired() {
  try {
    const sessionStr = localStorage.getItem('session');
    if (!sessionStr) return true;
    const session = JSON.parse(sessionStr);
    if (session.expiresAt) {
      if (new Date(session.expiresAt) < new Date()) return true;
      return false;
    }

    // Fallback to checking JWT token access expiry
    const token = localStorage.getItem('token') || session.token;
    if (!token) return true;
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    const payload = JSON.parse(jsonPayload);
    if (!payload || !payload.exp) return true;
    return Date.now() / 1000 > payload.exp;
  } catch (err) {
    return true; // if error parsing, consider expired
  }
}

// wrapper for protected routes
function ProtectedRoute() {
  const { user } = useAuth();
  const location = useLocation();

  // If there's no user or session expired, clear session and redirect to login.
  if (!user || isSessionExpired()) {
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('session');
    } catch (e) {
      // ignore
    }
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}



export default function AppRoutes() {
  return (
    <BrowserRouter>
      <ErrorProvider>
        <Routes>
          <Route path="/settings/subscription" element={<SubscriptionRenewalPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/customer" element={<CustomerPortalApp />} />
          <Route path="/jwt" element={<JwtDecoder />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />

              {/* Inventory routes */}
              <Route path="/inventory/pycoops" element={<PycoOpsPage />} />
              <Route path="/inventory/raw-materials/reports" element={<RawMaterialReportsPage />} />
              <Route path="/inventory/raw-materials/new" element={<RawMaterialFormPage />} />
              <Route path="/inventory/raw-materials/movements/new" element={<RawMaterialMovementPage />} />
              <Route path="/inventory/raw-materials/movements/:id/edit" element={<RawMaterialMovementPage />} />
              <Route path="/inventory/raw-materials/movements/:id" element={<RawMaterialMovementDetailsPage />} />
              <Route path="/inventory/raw-materials/movements" element={<RawMaterialMovementListPage />} />
              <Route path="/inventory/raw-materials/:id/edit" element={<RawMaterialFormPage />} />
              <Route path="/inventory/raw-materials/:id" element={<RawMaterialDetailsPage />} />
              <Route path="/inventory/raw-materials" element={<RawMaterialListPage />} />
              <Route path="/inventory/movements" element={<RawMaterialMovementPage />} />
              <Route path="/inventory/finished-goods/new" element={<FinishedGoodFormPage />} />
              <Route path="/inventory/finished-goods/:id/edit" element={<FinishedGoodFormPage />} />
              <Route path="/inventory/finished-goods/:id" element={<FinishedGoodDetailsPage />} />
              <Route path="/inventory/finished-goods" element={<FinishedGoodListPage />} />


              <Route path="/inventory/setting/categories" element={<CategoriesPage />} />
              <Route path="/inventory/setting/uoms" element={<UOMPage />} />



              <Route path="/inventory/fulfillment" element={<OrderFulfillmentPage />} />
              <Route path="/inventory/tools-machinery/new" element={<ToolMachineFormPage />} />
              <Route path="/inventory/tools-machinery/usage-logs" element={<ToolUsageLogPage />} />
              <Route path="/inventory/tools-machinery/maintenance" element={<ToolMaintenancePage />} />
              <Route path="/inventory/tools-machinery/:id/edit" element={<ToolMachineFormPage />} />
              <Route path="/inventory/tools-machinery/:id" element={<ToolMachineDetailsPage />} />
              <Route path="/inventory/tools-machinery" element={<ToolMachineListPage />} />
              <Route path="/inventory/assets/new" element={<FixedAssetFormPage />} />
              <Route path="/inventory/assets/:id/edit" element={<FixedAssetFormPage />} />
              <Route path="/inventory/assets/:id/disposal" element={<FixedAssetDisposalPage />} />
              <Route path="/inventory/assets/:id/maintenance" element={<FixedAssetMaintenancePage />} />
              <Route path="/inventory/assets/:id" element={<FixedAssetDetailsPage />} />
              <Route path="/inventory/assets" element={<FixedAssetListPage />} />





              {/* CRM routes */}
              <Route path="/crm/brain" element={<Home />} />
              <Route path="/crm/quotes" element={<Quotes />} />
              <Route path="/crm/quotes/create" element={<CreateQuote />} />
              <Route path="/crm/quotes/:id" element={<QuoteDetailsPage />} />
              <Route path="/crm/quotes/edit/:id" element={<CreateQuote />} />

              <Route path="/crm/orders" element={<SalesOrderList />} />
              <Route path="/crm/orders/create" element={<CreateSalesOrder />} />
              <Route path="/crm/orders/edit/:id" element={<CreateSalesOrder />} />
              <Route path="/crm/changes" element={<ChangeRequests />} />
              <Route path="/crm/salesorderlist" element={<SalesOrderList />} />
              <Route path="/crm/orders/:id" element={<SalesOrderDetailRefactored />} />

              <Route path="/crm/payments" element={<PaymentTrackingPage />} />
              <Route path="/crm/paymententryform" element={<PaymentEntryForm />} />

              <Route path="/crm/reports" element={<SalesReports />} />
              <Route path="/crm/montecarlo" element={<AnalyticsPage />} />

              <Route path="/crm/leads" element={<LeadList />} />
              <Route path="/crm/lead/manualform" element={<ManualLeadForm />} />
              <Route path="/crm/lead/edit/:id" element={<ManualLeadForm />} />
              <Route path="/crm/lead/details/:id" element={<LeadDetailPage />} />

              <Route path="/crm/ads/meta" element={<MetaManager />} />
              <Route path="/crm/ads/tiktok" element={<TikTokManager />} />
              <Route path="/crm/marketing" element={<MarketingManager />} />

              <Route path="/crm/customers" element={<Customers />} />
              <Route path="/crm/customers/profile/:id" element={<CustomersProfile />} />
              <Route path="/crm/customers/:id" element={<CustomerformPage />} />
              <Route path="/crm/customers/new" element={<CustomerformPage />} />

              <Route path="/crm/opportunities" element={<OpportunityList />} />
              <Route path="/crm/opportunities/create" element={<OpportunityForm />} />
              <Route path="/crm/opportunities/edit/:id" element={<OpportunityForm />} />
              <Route path="/crm/communications" element={<CommunicationLogPage />} />
              <Route path="/crm/settings" element={<CRMSettings />} />



              {/* Product & Design routes */}
              <Route path="/product/product-catalog" element={<ProductCatalogListPage />} />
              <Route path="/product/:id/detail" element={<ProductCatalogDetailsPage />} />
              <Route path="/product/new" element={<ProductCatalogFormPage />} />
              <Route path="/product/:id/edit" element={<ProductCatalogFormPage />} />

              <Route path="/product/design-library" element={<DesignLibraryPage />} />
              <Route path="/product/design-library/design-upload" element={<DesignUploadPage />} />
              <Route path="/product/design-library/:id/detail" element={<DesignDetailsPage />} />
              <Route path="/product/design-library/new" element={<DesignUploadPage />} />
              <Route path="/product/design-library/:id/edit" element={<DesignUploadPage />} />
              <Route path="/product/design-library/design-approval" element={<DesignApprovalPage />} />
              <Route path="/product/design-library/design-approval/:id" element={<DesignApprovalDetailsPage />} />

              <Route path="/product/bom" element={<BOMListPage />} />
              <Route path="/product/bom/:id" element={<BOMDetailsPage />} />
              <Route path="/product/bom/new" element={<BOMFormPage />} />
              <Route path="/product/bom/:id/edit" element={<BOMFormPage />} />
              <Route path="/product/bom/bom-rules" element={<DynamicBOMRulesPage />} />
              <Route path="/product/costing-settings" element={<CostingSettingsPage />} />
              <Route path="/product/material-nesting" element={<MaterialNestingPage />} />
              <Route path="/product/offcut-management" element={<OffcutManagementPage />} />
              <Route path="/product/report" element={<ProductDesignReportsPage />} />
              <Route path="/product/margin-control" element={<MarginControlDashboard />} />
              <Route path="/commerce/config" element={<EcommerceConfigPage />} />
              <Route path="/commerce/layout" element={<StoreLayoutBuilder />} />




              {/* Project & Task Management routes */}
              <Route path="/projects/:projectId/gantt" element={<ProjectGanttChartPage />} />
              <Route path="/projects/kanban" element={<ProjectKanbanBoardPage />} />
              <Route path="/projects/report" element={<ProjectReportsPage />} />
              <Route path="/projects/tools" element={<ToolAssignments />} />
              <Route path="/projects/:projectId/profit" element={<ProfitabilityPage />} />
              <Route path="/projects/:projectId/montecarlo" element={<ProjectMonteCarlo />} />
              <Route path="/projects" element={<ProjectListPage />} />
              <Route path="/projects/:projectId/details" element={<ProjectDetailsPage />} />
              <Route path="/projects/new" element={<ProjectFormPage />} />
              <Route path="/projects/:projectId/edit" element={<ProjectFormPage />} />
              <Route path="/projects/:projectId/reports" element={<Projectsingle />} />
              <Route path="/projects/:projectId/tasks" element={<TaskListPage />} />
              <Route path="/projects/:projectId/tasks/new" element={<TaskFormPage />} />
              <Route path="/projects/:projectId/tasks/:taskId/edit" element={<TaskFormPage />} />
              <Route path="/projects/:projectId/tasks/:taskId/details" element={<TaskDetailsPage />} />


              <Route path="/finance/general-ledger" element={<GeneralLedgerPage />} />
              <Route path="/finance/general-ledger/new" element={<JournalEntryFormPage />} />
              <Route path="/finance/general-ledger/coa" element={<ChartOfAccountsPage />} />
              <Route path="/finance/general-ledger/financial-period" element={<FinancialPeriodManagementPage />} />
              <Route path="/finance/currency" element={<CurrencyManagementPage />} />



              <Route path="/finance/accounts-payable" element={<AccountsPayableListPage />} />
              <Route path="/finance/accounts-payable/:id/details" element={<AccountsPayableDetailsPage />} />
              <Route path="/finance/accounts-payable/new" element={<VendorInvoiceFormPage />} />
              <Route path="/finance/accounts-payable/:taskId/edit" element={<VendorInvoiceFormPage />} />
              <Route path="/finance/accounts-payable/:id" element={<PaymentProcessingPage />} />




              <Route path="/finance/accounts-receivable" element={<AccountsReceivableListPage />} />
              <Route path="/finance/accounts-receivable/new" element={<CustomerInvoiceFormPage />} />
              <Route path="/finance/accounts-receivable/:id/edit" element={<CustomerInvoiceFormPage />} />
              <Route path="/finance/accounts-receivable/:id/details" element={<PaymentReceiptPage />} />
              <Route path="/finance/accounts-receivable/receipt/:id" element={<PaymentReceiptPage />} />
              <Route path="/finance/credit-management" element={<CreditManagementPage />} />
              <Route path="/finance/credit-management/new" element={<CreditFormPage />} />
              <Route path="/finance/credit-management/:id/edit" element={<CreditFormPage />} />
              <Route path="/finance/credit-management/crm" element={<CustomerManagementPage />} />



              <Route path="/finance/fixed-asset" element={<FixedAssetRegisterPage />} />
              <Route path="/finance/depreciation-calculation" element={<DepreciationCalculationPage />} />
              <Route path="/finance/fixed-assets/:id/details" element={<FixedAssetDetailsPage />} />
              <Route path="/finance/asset-disposal-reporting" element={<AssetDisposalReportingPage />} />


              <Route path="/finance/mappings" element={<MappingManagementPage />} />
              <Route path="/finance/vendors" element={<VendorsManagementPage />} />
              <Route path="/finance/vendors/new" element={<VendorFormPage />} />
              <Route path="/finance/vendors/:id/edit" element={<VendorFormPage />} />
              <Route path="/finance/vendors/:id/details" element={<VendorDetailsPage />} />




              <Route path="/finance/budgeting-page" element={<BudgetingPage />} />
              <Route path="/finance/forecasting-page" element={<ForecastingPage />} />
              <Route path="/finance/variance-analysis" element={<VarianceAnalysisPage />} />



              <Route path="/finance/cash-balance" element={<CashBalancePage />} />
              <Route path="/finance/bank-reconciliation" element={<BankReconciliationPage />} />
              <Route path="/finance/cashflow-statement" element={<CashFlowStatementPage />} />
              <Route path="/finance/petty-cash" element={<PettyCashManagementPage />} />


              <Route path="/finance/tax-settings" element={<TaxSettingsPage />} />
              <Route path="/finance/tax-calculation" element={<TaxCalculationPage />} />
              <Route path="/finance/tax-filing-reports" element={<TaxFilingReportsPage />} />


              <Route path="/finance/loan-management" element={<LoanManagementPage />} />
              <Route path="/finance/liability-tracking" element={<LiabilityTrackingPage />} />
              <Route path="/finance/payroll-integration" element={<PayrollIntegrationPage />} />


              <Route path="/finance/financial-reports" element={<FinancialReportsDashboardPage />} />
              <Route path="/finance/balancesheet-report" element={<BalanceSheetReportPage />} />
              <Route path="/finance/incomestatement-report" element={<IncomeStatementReportPage />} />
              <Route path="/finance/cashflow-report" element={<CashFlowReportPage />} />
              <Route path="/finance/kpi-dashboard" element={<KPIDashboardPage />} />
              <Route path="/finance/custom-reports" element={<CustomReportsPage />} />
              <Route path="/finance/dashboard" element={<Dashboard />} />


              <Route path="/finance/income" element={<Income />} />
              <Route path="/finance/expenses" element={<Expenses />} />
              <Route path="/finance/receivables" element={<Receivables />} />
              <Route path="/finance/payables" element={<Payables />} />
              <Route path="/finance/payments" element={<Payments />} />
              <Route path="/finance/loans" element={<Loans />} />
              <Route path="/finance/reconciliation" element={<Reconciliation />} />
              <Route path="/finance/payroll" element={<PayrollIntegration />} />
              <Route path="/finance/reports" element={<Reports />} />
              <Route path="/finance/p&l" element={<ProfitLossStatement />} />
              <Route path="/finance/balance-sheet" element={<BalanceSheet />} />
              <Route path="/finance/Cash-flow" element={<CashFlowStatement />} />



              {/* hr*/}
              <Route path="/hr/employees" element={<EmployeeListPage />} />
              <Route path="/hr/employees/:id" element={<EmployeeDetailsPage />} />
              <Route path="/hr/employees/edit/:id" element={<EmployeeFormPage />} />
              <Route path="/hr/employee-leave-balances" element={<EmployeeLeaveBalances />} />
              <Route path="/hr/onboarding" element={<OnboardingChecklistPage />} />
              <Route path="/hr/onboarding/templates/new" element={<OnboardingTemplatePage />} />
              <Route path="/hr/onboarding/templates/:id/edit" element={<OnboardingTemplatePage />} />
              <Route path="/hr/new-employees" element={<EmployeeFormPage />} />


              <Route path="/hr/performance" element={<PerformanceDashboardPage />} />
              <Route path="/hr/feedback" element={<FeedbackLog />} />
              <Route path="/hr/performance/review-form" element={<ReviewFormPage />} />
              <Route path="/hr/performance/review/:employeeId" element={<PerformanceReviewPage />} />


              <Route path="/hr/leave-request" element={<LeaveRequestPage />} />
              <Route path="/hr/leave-approval" element={<LeaveApprovalPage />} />
              <Route path="/hr/leave-schedule" element={<LeaveCalendarPage />} />
              <Route path="/hr/leave-history" element={<LeaveRequestHistory />} />
              <Route path="/hr/leave/settings" element={<LeavePolicySettingsPage />} />
              <Route path="/hr/leave-request/:employeeId" element={<LeaveRequestHistoryPlaceholder />} />




              <Route path="/hr/payroll/:employeeId" element={<PayslipHistoryPage />} />
              <Route path="/hr/payroll" element={<PayrollProcessingPage />} />
              <Route path="/hr/payroll/view/:id" element={<PayslipPage />} />

              <Route path="/hr/payroll/Compensation-Settings" element={<CompensationSettingsPage />} />



              <Route path="/hr/attendance-schedule" element={<ShiftSchedulePage />} />
              <Route path="/hr/attendance" element={<AttendanceLogPage />} />
              <Route path="/hr/attendance/log/:employeeId" element={<AttendancePage />} />

              {/* Auto Attendance Routes */}
              <Route path="/hr/attendance/live" element={<AttendanceLiveDashboard />} />
              <Route path="/hr/attendance/auto-settings" element={<AttendanceSettingsPage />} />
              <Route path="/hr/self/attendance" element={<AttendanceStatusCard />} />

              <Route path="/hr/loans" element={<HRLoanManagementPage />} />
              <Route path="/hr/ai/dashboard" element={<PycoDashboard />} />

              {/* Departments */}
              <Route path="/hr/departments" element={<DepartmentsPage />} />

              <Route path="/hr/tools-assigned" element={<AssetAssignmentPage />} />
              <Route path="/hr/tools-checkout" element={<ToolCheckoutLogPage />} />

              <Route path="/hr/exit" element={<OffboardingChecklistPage />} />
              <Route path="/hr/offboarding/templates/new" element={<OffboardingTemplatePage />} />
              <Route path="/hr/offboarding/templates/:id/edit" element={<OffboardingTemplatePage />} />
              <Route path="/hr/Reports-Dashboard" element={<ReportsDashboardPage />} />
              <Route path="/hr/SpecificReport" element={<SpecificReportPage />} />
              <Route path="/hr/reports/:reportId" element={<SpecificReportPage />} />
              <Route path="/hr/Notifications-Page" element={<NotificationsPage />} />


              <Route path="/reports/CustomReportBuilder" element={<CustomReportBuilder />} />
              <Route path="/reports/Dashboardd" element={<Dashboardd />} />
              <Route path="/reports/KPIs" element={<KPIs />} />
              <Route path="/reports/ScheduledReports" element={<ScheduledReports />} />
              <Route path="/reports/Alertss" element={<Alertss />} />
              <Route path="/reports/AssetReports" element={<AssetReports />} />
              <Route path="/reports/FinanceReports" element={<FinanceReports />} />
              <Route path="/reports/HRReports" element={<HRReports />} />
              <Route path="/reports/InventoryReports" element={<InventoryReports />} />
              <Route path="/reports/ProjectReports" element={<ProjectReports />} />
              <Route path="/reports/QualityReports" element={<QualityReports />} />
              <Route path="/reports/SalesReportss" element={<SalesReportss />} />


              {/* Notifications */}
              <Route path="/notifications/sms" element={
                <PermissionGuard requiredPermission="notifications.sms.read.all">
                  <SMSManagementPage />
                </PermissionGuard>
              } />
              <Route path="/notifications/telegram" element={
                <PermissionGuard requiredPermission="notifications.telegram.read.all">
                  <TelegramBotPage />
                </PermissionGuard>
              } />

              {/* Marketing Routes */}
              <Route path="/marketing" element={<MarketingLayout />}>
                <Route index element={<Navigate to="/marketing/dashboard" replace />} />
                <Route path="dashboard" element={<MarketingDashboard />} />
                <Route path="campaigns" element={<CampaignListPage />} />
                <Route path="campaigns/create" element={<CreateCampaignPage />} />
                <Route path="campaigns/edit/:id" element={<CreateCampaignPage />} />
                <Route path="segments" element={<SegmentManager />} />
                <Route path="segments/create" element={<CreateSegmentPage />} />
                <Route path="automation" element={<AutomationRules />} />
                <Route path="automation/create" element={<CreateRulePage />} />
                <Route path="referrals" element={<ReferralDashboard />} />
                <Route path="referrals/invite" element={<CreateReferralPage />} />
                <Route path="referrals/issue-points" element={<IssuePointsPage />} />
                <Route path="referrals/tiers" element={<LoyaltyTiersPage />} />
                <Route path="affiliates" element={<AffiliateListPage />} />
                <Route path="affiliates/new" element={<OnboardAffiliatePage />} />
                <Route path="affiliates/tiers" element={<TierManagementPage />} />
                <Route path="affiliates/:id" element={<AffiliateDetailsPage />} />
                <Route path="coupons" element={<CouponManager />} />
                <Route path="coupons/create" element={<CreateCouponPage />} />
                <Route path="templates" element={<TemplateManager />} />
                <Route path="templates/create" element={<TemplateFormPage />} />
                <Route path="templates/view/:id" element={<TemplateDetailsPage />} />
                <Route path="templates/edit/:id" element={<TemplateFormPage />} />
              </Route>

              <Route path="/settings/system" element={<MainSetting />} />
              <Route path="/settings/users-roles" element={
                <PermissionGuard requiredPermission={['users.read.all', 'users.read.own']}>
                  <RoleSetting />
                </PermissionGuard>
              } />
              <Route path="/settings/audit-logs" element={
                <PermissionGuard requiredPermission="audit.read.all">
                  <AuditLog />
                </PermissionGuard>
              } />
              <Route path="/profile" element={<Profile />} />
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
            </Route>
          </Route>
        </Routes>
      </ErrorProvider>
    </BrowserRouter>
  );
}
