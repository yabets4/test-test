import {
  Gauge, Star, MessageCircle, ClipboardList, CalendarSync, BanknoteArrowDown, HandCoins, Receipt, Calendar, CircleDollarSign,
  ChevronDown, CircleGauge, ShoppingCart, ChartPie, ChartSpline, Percent, Coins, Landmark, WalletCards,
  ChevronRight, ClipboardPlus, Files, Radiation, Users, ParkingMeter, Columns3Cog, ChartCandlestick,
  Settings, Box, BarChart, CreditCard, List, X, UsersRound, Hammer, LayoutDashboard, Sparkles, Store,
  Calculator, FileWarning, UserPlus, ChartBarStacked, PiggyBank, UserRoundPen, UserRoundPlus, FileClock,
  FolderSearch, Calendar1, FileStack, Cog, LogOut, FileText, Drill, Wrench, Bolt, ArrowBigDownDash, Trash,
  BadgeCent, Sheet, BanknoteArrowUp, Scale, Menu, Bell, Share2, Link2, LayoutGrid, Megaphone, Zap, Ticket,
  Layout
} from "lucide-react";



export const moduleConfig = {
  crm: {
    label: "CRM & Sales",
    icon: Users,
    basePath: "/crm",
    links: [
      {
        label: "Sales Brain",
        icon: Sparkles,
        path: "/crm/brain",
        permission: 'crm.leads.read.all' // Using a broad permission for now
      },
      {
        label: "Leads",
        children: [
          { path: "/crm/leads", label: "Leads List", permission: 'crm.leads.read.all' },
          { path: "/crm/lead/manualform", label: "Capture Lead", permission: 'crm.leads.create' },
        ],
      },
      {
        label: "Customers",
        children: [
          { path: "/crm/customers", label: "Customers", permission: 'crm.customers.read.all' },
        ],

      },
      {
        label: "Price Inquiries",
        children: [
          { path: "/crm/opportunities", label: "Price Inquiries", permission: 'crm.opportunities.read.all' },
          { path: "/crm/opportunities/create", label: "Create Price Inquiry", permission: 'crm.opportunities.create' },
        ],
      },
      {
        label: "Quotes",
        children: [
          { path: "/crm/quotes", label: "All Quotes", permission: 'sales.quotes.read.all' },
          { path: "/crm/quotes/create", label: "Create Quote", permission: 'sales.quotes.create' },
        ],
      },
      {
        label: "Sales Orders",
        children: [
          { path: "/crm/salesorderlist", label: "Order list", permission: 'sales.orders.read.all' },
          { path: "/crm/orders/create", label: "Create Order", permission: 'sales.orders.create' },
        ],
      },
      {
        label: "Sales Reports",
        children: [
          { path: "/crm/reports", label: "Sales Data", permission: 'sales.reports.read.all' },
          { path: "/crm/montecarlo", label: "Sales Forecasting", permission: 'sales.reports.read.all' },
        ],
      },
      {
        label: "Communications",
        children: [
          { path: "/crm/communications", label: "Interaction Hub", icon: MessageCircle, permission: 'crm.leads.read.all' },
        ],
      },
      {
        label: "Settings",
        children: [
          { path: "/crm/settings", label: "Settings", icon: Settings },
        ]
      },
    ],
  },
  inventory: {
    label: "Inventory",
    icon: Box,
    basePath: "/inventory",
    links: [
      {
        label: "PycoOps",
        icon: Sparkles,
        path: "/inventory/pycoops",
        permission: 'inventory.raw_materials.read.all'
      },
      {
        label: "Raw Materials",
        children: [
          { path: "/inventory/raw-materials", label: "Raw Materials", icon: Receipt, permission: 'inventory.raw_materials.read.all' },
          { path: "/inventory/raw-materials/reports", label: "Raw Materials Report", icon: Calendar, permission: 'inventory.raw_materials.read.all' },
        ],
      },
      {
        label: "Finished Goods",
        children: [
          { path: "/inventory/finished-goods", label: "Finished Goods", icon: Calendar, permission: 'inventory.finished_products.read.all' },
        ],
      },
      {
        label: "Others",
        children: [
          { path: "/inventory/raw-materials/movements", label: "Stock Movements", icon: List, permission: 'inventory.movements.read.all' },
          { path: "/inventory/raw-materials/movements/new", label: "New Stock Movements", icon: Receipt, permission: 'inventory.movements.create' },
          { path: "/inventory/fulfillment", label: "Fulfillment", icon: CircleDollarSign, permission: 'inventory.finished_products.read.all' },
        ],
      },
      {
        label: "Assets",
        children: [
          { path: "/inventory/assets", label: "Assets", icon: ChartCandlestick, permission: 'inventory.assets.read.all' },
          { path: "/inventory/tools-machinery", label: "Tools & Machinery List", icon: Calendar, permission: 'inventory.tools.read.all' },
        ],
      },
      {
        label: "Settings",
        children: [
          { path: "/inventory/setting/uoms", label: "UOMs", icon: Store, permission: 'inventory.categories.read.all' },
          { path: "/inventory/setting/categories", label: "Categories", icon: ChartBarStacked, permission: 'inventory.categories.read.all' },
        ],
      },
    ],
  },
  product: {
    label: "Product & Design",
    icon: ClipboardList,
    basePath: "/product",
    links: [
      {
        label: "Product",
        children: [
          { path: "/product/product-catalog", label: "Product Catalog", icon: UsersRound, permission: 'product.products.read.all' },
          { path: "/product/new", label: "Add Product", icon: UserRoundPlus, permission: 'product.products.create' },
          { path: "/product/margin-control", label: "Margin Control", icon: UserRoundPlus, permission: 'product.products.create' },
        ],
      },
      {
        label: "Design",
        children: [
          { path: "/product/design-library", label: "Design Library", icon: UsersRound, permission: 'product.designs.read.all' },
          { path: "/product/design-library/design-upload", label: "Design Upload", icon: UserRoundPlus, permission: 'product.designs.create' },
          { path: "/product/design-library/design-approval", label: "Design Approval", icon: UserRoundPlus, permission: 'product.designs.update' },
        ],
      },
      {
        label: "BOM Templates",
        children: [
          { path: "/product/bom", label: "BOM", icon: UsersRound, permission: 'product.boms.read.all' },
          { path: "/product/bom/new", label: "New BOM", icon: UserRoundPlus, permission: 'product.boms.create' },
          { path: "/product/bom/bom-rules", label: "BOM Rules", icon: UserRoundPlus, permission: 'product.boms.read.all' },
        ],
      },
      {
        label: "Others",
        children: [
          { path: "/product/costing-settings", label: "Costing Settings", icon: UsersRound, permission: 'product.costing.read.all' },
          { path: "/product/material-nesting", label: "Material Nesting", icon: UserRoundPlus, permission: 'product.advanced.read.all' },
          { path: "/product/offcut-management", label: "Offcut Management", icon: UserRoundPlus, permission: 'product.advanced.read.all' },
        ],
      },

    ],
  },
  projects: {
    label: "Project & Task Management",
    icon: Hammer,
    basePath: "/projects",
    links: [
      { path: "/projects", label: "Projects", permission: ['project.projects.read.all', 'project.projects.read.own_only'] },
      { path: "/projects/report", label: "Project Report", permission: 'project.projects.read.all' },
      { path: "/projects/tools", label: "Tool Assignments", permission: 'project.tool_assignments.read.all' },
    ],
  },
  hr: {
    label: "HR & Payroll",
    icon: Users, // Reusing Users icon
    basePath: "/hr",
    links: [
      {
        label: "PycoSuite AI",
        icon: Sparkles,
        path: "/hr/ai/dashboard",
        permission: 'hr.reports.read.all'
      },
      {
        label: "Employees",
        children: [
          { path: "/hr/employees", label: "Employees List", icon: UsersRound, permission: ['hr.employees.read.all', 'hr.employees.read.own_only'] },
          { path: "/hr/new-employees", label: "Add Employee", icon: UserRoundPlus, permission: 'hr.employees.create' },
          { path: "/hr/departments", label: "Departments", icon: UsersRound, permission: 'hr.departments.read.all' },
          { path: "/hr/onboarding", label: "Onboarding", icon: UserPlus, permission: 'hr.onboarding.read.all' },
          { path: "/hr/exit", label: "Offboarding", icon: LogOut, permission: 'hr.offboarding.read.all' },
        ],

      },
      {
        label: "Attendance",
        children: [
          { path: "/hr/attendance", label: "Attendance Log", icon: ClipboardList, permission: ['hr.attendance.read.all', 'hr.attendance.read.own_only'] },
          { path: "/hr/attendance/live", label: "Live Monitor", icon: Gauge, permission: 'hr.attendance.live.read' },
          { path: "/hr/attendance/auto-settings", label: "Policy Settings", icon: Cog, permission: 'hr.attendance.settings.read' },
          { path: "/hr/attendance-schedule", label: "Schedule", icon: CalendarSync, permission: 'hr.shifts.read.all' },
        ]
      },
      {
        label: "Performance",
        children: [
          { path: "/hr/performance", label: "Performance", icon: CircleGauge, permission: ['hr.performance.read.all', 'hr.performance.read.own_only'] },
          { path: "/hr/feedback", label: "Feedback", icon: MessageCircle, permission: ['hr.performance.read.all', 'hr.performance.read.own_only'] },
          { path: "/hr/performance/review-form", label: "Review Form", icon: Star, permission: 'hr.performance.create' },
        ]
      },
      {
        label: "Leave Management",
        children: [
          { path: "/hr/leave-history", label: "Overview", icon: FileStack, permission: ['hr.leaves.read.all', 'hr.leaves.read.own_only'] },
          { path: "/hr/leave-request", label: "Submit Request", icon: FileClock, permission: 'hr.leaves.create' },
          { path: "/hr/leave-approval", label: "Approve Leaves", icon: FolderSearch, permission: 'hr.leaves.update.all' },
          { path: "/hr/leave-schedule", label: "Calendar", icon: Calendar1, permission: 'hr.leaves.read.all' },
          { path: "/hr/leave/settings", label: "Policy Settings", icon: Cog, permission: 'hr.leaves.update.all' },
          { path: "/hr/employee-leave-balances", label: "Leave Balances", icon: Scale, permission: 'hr.leaves.read.all' },
        ]
      },
      {
        label: "Payroll Processing",
        children: [
          { path: "/hr/Payroll", label: "Payroll", icon: CircleGauge, permission: ['hr.payroll.read.all', 'hr.payroll.read.own_only'] },
          { path: "/hr/payroll/Compensation-Settings", label: "Compensation Settings", icon: Cog, permission: 'hr.payroll.update' },
        ]
      },
      {
        label: "Loans & Advances",
        children: [
          { path: "/hr/loans", label: "Loans", icon: PiggyBank, permission: 'hr.payroll.read.all' },
        ]
      },
      {
        label: "Tools",
        children: [
          { path: "/hr/tools-assigned", label: "Assigned Tools", icon: Drill, permission: 'hr.tools.read.all' },
          { path: "/hr/tools-checkout", label: "Tool Checkout", icon: Wrench, permission: 'hr.tools.read.all' },
        ]
      },
      {
        label: "Report",
        children: [
          { path: "/hr/Reports-Dashboard", label: "Dashboard", icon: LayoutDashboard, permission: 'hr.reports.read.all' },
          { path: "/hr/SpecificReport", label: "HR Report", icon: FileText, permission: 'hr.reports.read.all' },
        ]
      },
      { path: "/hr/Notifications-Page", label: "HR Alerts", icon: FileWarning, permission: 'hr.reports.read.all' },
    ]
  },
  finance: {
    label: "Financial Management",
    icon: CreditCard,
    basePath: "/finance",
    links: [
      {
        label: "General",
        children: [
          { path: "/finance/general-ledger", label: "General Ledger", icon: Receipt, permission: 'finance.ledger.read.all' },
          { path: "/finance/general-ledger/financial-period", label: "Financial Period", icon: Calendar, permission: 'finance.periods.read.all' },
          { path: "/finance/general-ledger/coa", label: "Chart of Accounts", icon: ChartBarStacked, permission: 'finance.coa.read.all' },
          { path: "/finance/mappings", label: "Accounting Mappings", icon: Settings, permission: 'finance.coa.read.all' },
          { path: "/finance/currency", label: "Currency", icon: CircleDollarSign, permission: 'finance.currency.read.all' },
          { path: "/finance/dashboard", label: "Finance Dashboard", icon: Gauge, permission: 'finance.ledger.read.all' },
        ],
      },
      {
        label: "Account",
        children: [
          { path: "/finance/accounts-payable", label: "Accounts Payable", icon: BanknoteArrowDown, permission: 'finance.ap.read.all' },
          { path: "/finance/accounts-receivable", label: "Accounts Receivable", icon: HandCoins, permission: 'finance.ar.read.all' },
          { path: "/finance/credit-management", label: "Credit Management", icon: CreditCard, permission: 'finance.ar.read.all' },
          { path: "/finance/vendors", label: "vendors", icon: ShoppingCart, permission: 'finance.ap.read.all' },

        ],
      },
      {
        label: "Fixed assets",
        children: [
          { path: "/finance/fixed-asset", label: "Fixed Assets", icon: Bolt, permission: 'finance.assets.read.all' },
          { path: "/finance/depreciation-calculation", label: "Depreciation", icon: ArrowBigDownDash, permission: 'finance.assets.read.all' },
          { path: "/finance/asset-disposal-reporting", label: "Asset Disposal", icon: Trash, permission: 'finance.assets.update' },
        ],
      },
      {
        label: "Budgeting",
        children: [
          { path: "/finance/budgeting-page", label: "Budgeting", icon: ChartPie, permission: 'finance.budget.read.all' },
          { path: "/finance/forecasting-page", label: "Forecasting", icon: ChartSpline, permission: 'finance.forecasting.read.all' },
          { path: "/finance/variance-analysis", label: "Variance Analysis", icon: Percent, permission: 'finance.variance.read.all' },
        ],
      },
      {
        label: "Cash",
        children: [
          { path: "/finance/cash-balance", label: "Cash Balance", icon: Coins, permission: 'finance.ledger.read.all' },
          { path: "/finance/bank-reconciliation", label: "Bank Reconciliation", icon: Landmark, permission: 'finance.reconciliation.read.all' },
          { path: "/finance/cashflow-statement", label: "CashFlow Statement", icon: WalletCards, permission: 'finance.ledger.read.all' },
          { path: "/finance/petty-cash", label: "Petty Cash", icon: PiggyBank, permission: 'finance.ledger.read.all' },
        ],
      },
      {
        label: "Loan & Liability",
        children: [
          { path: "/finance/loan-management", label: "Loan Management", icon: Files, permission: 'finance.loans.read.all' },
          { path: "/finance/liability-tracking", label: "Liability Tracking", icon: Radiation, permission: 'finance.ledger.read.all' },
          { path: "/finance/payroll-integration", label: "Payroll Integration", icon: HandCoins, permission: 'finance.payroll.read.all' },
        ],
      },
      {
        label: "Tax",
        children: [
          { path: "/finance/tax-settings", label: "Tax Settings", icon: FileText, permission: 'finance.tax.read.all' },
          { path: "/finance/tax-calculation", label: "Tax Calculation", icon: Calculator, permission: 'finance.tax.read.all' },
          { path: "/finance/tax-filing-reports", label: "Tax Reports", icon: ClipboardPlus, permission: 'finance.tax.read.all' },
        ],
      },
      {
        label: "Reports",
        children: [
          { path: "/finance/financial-reports", label: "Financial Reports", icon: BadgeCent, permission: 'finance.ledger.read.all' },
          { path: "/finance/balancesheet-report", label: "BalanceSheet Report", icon: Sheet, permission: 'finance.ledger.read.all' },
          { path: "/finance/incomestatement-report", label: "IncomeStatement Report", icon: BanknoteArrowUp, permission: 'finance.ledger.read.all' },
          { path: "/finance/cashflow-report", label: "Cashflow Report", icon: Coins, permission: 'finance.ledger.read.all' },
          { path: "/finance/kpi-dashboard", label: "KPI Dashboard", icon: ParkingMeter, permission: 'finance.ledger.read.all' },
          { path: "/finance/custom-reports", label: "Custom Reports", icon: Columns3Cog, permission: 'finance.ledger.read.all' },
        ],
      },
    ],
  },
  marketing: {
    label: "Marketing & Growth",
    icon: Megaphone,
    basePath: "/marketing",
    links: [
      { path: "/marketing/dashboard", label: "Marketing Dashboard", icon: LayoutDashboard, permission: 'marketing.dashboard.read' },
      { path: "/marketing/campaigns", label: "Campaigns", icon: Megaphone, permission: 'marketing.campaigns.read' },
      { path: "/marketing/segments", label: "Segments", icon: Users, permission: 'marketing.segments.read' },
      { path: "/marketing/automation", label: "Automation Rules", icon: Zap, permission: 'marketing.automation.read' },
      { path: "/marketing/referrals", label: "Referral & Loyalty", icon: Share2, permission: 'marketing.referrals.read' },
      { path: "/marketing/affiliates", label: "Affiliate Partners", icon: UsersRound, permission: 'marketing.affiliates.read' },
      { path: "/marketing/coupons", label: "Coupons & Promos", icon: Ticket, permission: 'marketing.coupons.read' },
      { path: "/marketing/templates", label: "Templates", icon: FileText, permission: 'marketing.templates.read' },
    ],
  },
  notifications: {
    label: "Notifications",
    icon: Bell,
    basePath: "/notifications",
    links: [
      { path: "/notifications/sms", label: "SMS Management", permission: 'notifications.sms.read.all' },
      { path: "/notifications/telegram", label: "Telegram Bot", permission: 'notifications.telegram.read.all' },
    ],
  },
  ecommerce: {
    label: "E-Commerce",
    icon: Store,
    basePath: "/commerce",
    links: [
      { path: "/commerce/config", label: "Storefront Config", icon: Settings },
      { path: "/commerce/layout", label: "Homepage Layout", icon: Layout },
    ],
  },
  settings: {
    label: "Settings",
    icon: Settings,
    basePath: "/settings",
    links: [
      { path: "/settings/system", label: "System Settings" },
      { path: "/customer", label: "Customers" },
      { path: "/settings/users-roles", label: "Users & Roles", permission: ['users.read.all', 'users.read.own'] },
      { path: "/settings/audit-logs", label: "Audit Logs", permission: ['audit.read.all'] },
    ],
  },
};