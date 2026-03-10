import React, { useState, useEffect, useCallback } from 'react';
import Card from '../../../components/ui/Card';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { Banknote } from 'lucide-react';
import Table from '../../../components/ui/Table'; 

// --- INLINE MOCK DATA ---
const financialData = {
  'fy_2025': {
    incomeStatement: {
      netIncome: 125000,
      depreciation: 25000,
    },
    balanceSheet: {
      cash: 250000,
      accountsReceivable: 100000,
      inventory: 75000,
      accountsPayable: 60000,
    },
    investingActivities: {
      purchaseOfEquipment: -50000,
      saleOfAssets: 15000,
    },
    financingActivities: {
      issuanceOfStock: 75000,
      repaymentOfDebt: -30000,
    },
  },
  'fy_2024': {
    incomeStatement: {
      netIncome: 110000,
      depreciation: 22000,
    },
    balanceSheet: {
      cash: 150000,
      accountsReceivable: 120000,
      inventory: 60000,
      accountsPayable: 50000,
    },
    investingActivities: {},
    financingActivities: {},
  },
};

const periodOptions = [
  { value: 'fy_2025', label: 'Fiscal Year 2025' },
  { value: 'fy_2024', label: 'Fiscal Year 2024' },
];

const CashFlowStatementPage = () => {
  const [selectedPeriod, setSelectedPeriod] = useState(periodOptions[0].value);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  const formatCurrency = (amount) => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);

  const formatWithSign = (amount) => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    signDisplay: 'exceptZero',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);

  const getAmountColor = (amount) => {
    if (amount > 0) return 'text-green-600 dark:text-green-400';
    if (amount < 0) return 'text-red-600 dark:text-red-400';
    return 'text-gray-900 dark:text-gray-100';
  };

  const generateReport = useCallback(() => {
    setLoading(true);
    setReport(null);

    setTimeout(() => {
      const currentData = financialData[selectedPeriod];
      const priorData = financialData[selectedPeriod === 'fy_2025' ? 'fy_2024' : 'fy_2024'];

      if (!currentData || !priorData) {
        setLoading(false);
        return;
      }

      // 1. Operating Activities
      const netIncome = currentData.incomeStatement.netIncome;
      const depreciation = currentData.incomeStatement.depreciation;
      const changeInAR = priorData.balanceSheet.accountsReceivable - currentData.balanceSheet.accountsReceivable;
      const changeInInventory = priorData.balanceSheet.inventory - currentData.balanceSheet.inventory;
      const changeInAP = currentData.balanceSheet.accountsPayable - priorData.balanceSheet.accountsPayable;
      const cashFromOperations = netIncome + depreciation + changeInAR - changeInInventory + changeInAP;

      // 2. Investing Activities
      const cashFromInvesting = Object.values(currentData.investingActivities).reduce((sum, amount) => sum + amount, 0);

      // 3. Financing Activities
      const cashFromFinancing = Object.values(currentData.financingActivities).reduce((sum, amount) => sum + amount, 0);

      // 4. Net Change and Ending Balance
      const netChangeInCash = cashFromOperations + cashFromInvesting + cashFromFinancing;
      const beginningCashBalance = priorData.balanceSheet.cash;
      const endingCashBalance = beginningCashBalance + netChangeInCash;

      setReport({
        netIncome,
        depreciation,
        changeInAR,
        changeInInventory,
        changeInAP,
        cashFromOperations,
        investingActivities: currentData.investingActivities,
        cashFromInvesting,
        financingActivities: currentData.financingActivities,
        cashFromFinancing,
        netChangeInCash,
        beginningCashBalance,
        endingCashBalance,
      });

      setLoading(false);
    }, 800);
  }, [selectedPeriod]);

  useEffect(() => {
    generateReport();
  }, [generateReport]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  // Define the columns for the reusable table
  const columns = [
    {
      header: 'Item',
      accessor: 'item',
      render: (item) => (
        <span className={`${item.isSubcategory ? 'pl-8' : ''} ${item.isHeader ? 'font-bold' : ''} ${item.isTotal ? 'font-bold' : ''}`}>
          {item.item}
        </span>
      ),
    },
    {
      header: 'Amount',
      accessor: 'amount',
      render: (item) => (
        <span className={`text-right ${getAmountColor(item.amount)} ${item.isTotal ? 'font-bold' : ''}`}>
          {item.isSubtotal ? formatWithSign(item.amount) : formatCurrency(item.amount)}
        </span>
      ),
    },
  ];

  // Map the report data into a format the table can use
  const tableData = report ? [
    { item: 'Cash Flow from Operating Activities', amount: 0, isHeader: true },
    { item: 'Net Income', amount: report.netIncome },
    { item: 'Depreciation & Amortization', amount: report.depreciation },
    { item: 'Changes in Working Capital', amount: null, isSubcategory: true },
    { item: 'Decrease (Increase) in Accounts Receivable', amount: report.changeInAR, isSubcategory: true, isSubtotal: true },
    { item: 'Decrease (Increase) in Inventory', amount: -report.changeInInventory, isSubcategory: true, isSubtotal: true },
    { item: 'Increase (Decrease) in Accounts Payable', amount: report.changeInAP, isSubcategory: true, isSubtotal: true },
    { item: 'Net Cash from Operating Activities', amount: report.cashFromOperations, isTotal: true },

    { item: 'Cash Flow from Investing Activities', amount: 0, isHeader: true },
    { item: 'Purchase of Equipment', amount: report.investingActivities.purchaseOfEquipment, isSubtotal: true },
    { item: 'Sale of Assets', amount: report.investingActivities.saleOfAssets, isSubtotal: true },
    { item: 'Net Cash from Investing Activities', amount: report.cashFromInvesting, isTotal: true },

    { item: 'Cash Flow from Financing Activities', amount: 0, isHeader: true },
    { item: 'Issuance of Stock', amount: report.financingActivities.issuanceOfStock, isSubtotal: true },
    { item: 'Repayment of Debt', amount: report.financingActivities.repaymentOfDebt, isSubtotal: true },
    { item: 'Net Cash from Financing Activities', amount: report.cashFromFinancing, isTotal: true },

    { item: 'Net Increase (Decrease) in Cash', amount: report.netChangeInCash, isTotal: true },
    { item: 'Beginning Cash Balance', amount: report.beginningCashBalance },
    { item: 'Ending Cash Balance', amount: report.endingCashBalance, isTotal: true },
  ] : [];

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <Banknote className="w-8 h-8 mr-2 text-indigo-600" />
          Statement of Cash Flows
        </h1>
        <div className="flex items-center space-x-4">
          <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">Select Period:</span>
          <Select
            name="periodSelector"
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            options={periodOptions}
            className="w-48"
          />
        </div>
      </div>

      {report && (
        <Card className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200">
              For the Fiscal Year Ended December 31, {selectedPeriod.substring(3)}
            </h2>
          </div>
          <Table columns={columns} data={tableData} />
          <div className="mt-6 text-sm text-gray-500 dark:text-gray-400">
            <p><strong>Note:</strong> This report is a simplified simulation for demonstration purposes. In a real-world scenario, it would include more detailed line items and sub-sections.</p>
          </div>
        </Card>
      )}
    </div>
  );
};

export default CashFlowStatementPage;