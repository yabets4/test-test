import { useCallback } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import {
  DollarSign, Scale, BarChart2, TrendingUp, HandCoins, ListChecks, Percent, Wallet, Banknote, FileText,
} from 'lucide-react';

// --- INLINE MOCK DATA ---
const financialReports = [
  {
    category: 'Core Reports',
    icon: Scale,
    reports: [
      {
        id: 'r-1',
        title: 'Balance Sheet',
        description: 'A snapshot of the company\'s financial position at a specific point in time.',
        icon: Scale,
        path: '/reports/balance-sheet',
      },
      {
        id: 'r-2',
        title: 'Income Statement',
        description: 'Reports the company\'s revenues, costs, and profits or losses over a period.',
        icon: BarChart2,
        path: '/reports/income-statement',
      },
      {
        id: 'r-3',
        title: 'Cash Flow Statement',
        description: 'Details the sources and uses of cash during a specific period.',
        icon: TrendingUp,
        path: '/reports/cash-flow-statement',
      },
    ],
  },
  {
    category: 'Operational Reports',
    icon: Banknote,
    reports: [
      {
        id: 'r-4',
        title: 'Trial Balance',
        description: 'A summary of all ledger accounts and their balances to ensure debits and credits are equal.',
        icon: ListChecks,
        path: '/reports/trial-balance',
      },
      {
        id: 'r-5',
        title: 'General Ledger',
        description: 'A detailed record of all financial transactions posted to each account.',
        icon: FileText,
        path: '/reports/general-ledger',
      },
      {
        id: 'r-6',
        title: 'Petty Cash Ledger',
        description: 'A log of all small, day-to-day transactions from the petty cash fund.',
        icon: HandCoins,
        path: '/finance/petty-cash',
      },
    ],
  },
  {
    category: 'Compliance & Debt',
    icon: Wallet,
    reports: [
      {
        id: 'r-7',
        title: 'Tax Filing Reports',
        description: 'Generates summary reports for sales, VAT, or GST filings by period and region.',
        icon: Percent,
        path: '/finance/tax-filing-reports',
      },
      {
        id: 'r-8',
        title: 'Loan Amortization Schedules',
        description: 'Detailed payment schedules for all active company loans.',
        icon: DollarSign,
        path: '/finance/loan-management',
      },
    ],
  },
];
// --- END INLINE MOCK DATA ---

const FinancialReportsDashboardPage = () => {
  const handleViewReport = useCallback((reportPath) => {
    // In a real application, this would use a router like React Router
    console.log(`Navigating to report at: ${reportPath}`);
    // Example: history.push(reportPath);
    alert(`Simulating navigation to ${reportPath}`);
  }, []);

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <BarChart2 className="w-8 h-8 mr-2 text-blue-600" />
          Financial Reports
        </h1>
      </div>

      <p className="mb-8 text-gray-600 dark:text-gray-300">
        Access key financial insights and reports from a single, centralized dashboard.
      </p>

      {financialReports.map((category) => (
        <div key={category.category} className="mb-10">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
            <category.icon className="w-5 h-5 mr-2 text-gray-500 dark:text-gray-400" />
            {category.category}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {category.reports.map((report) => (
              <Card key={report.id} className="p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center mb-2">
                    <report.icon className="w-6 h-6 mr-3 text-blue-500" />
                    <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100">{report.title}</h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    {report.description}
                  </p>
                </div>
                <div className="flex justify-end mt-auto">
                  <Button onClick={() => handleViewReport(report.path)}>
                    View Report
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default FinancialReportsDashboardPage;