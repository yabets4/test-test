import { useState, useCallback, useMemo } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { FileSignature, Calendar, Filter, Table2, Save, FolderOpen, X } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import useFinanceReports from '../hooks/useFinanceReports';

const availableColumns = [
  { id: 'date', name: 'Date' },
  { id: 'description', name: 'Description' },
  { id: 'account', name: 'Account' },
  { id: 'debit', name: 'Debit' },
  { id: 'credit', name: 'Credit' },
  { id: 'amount', name: 'Amount' },
];

const mockSavedReports = [];

const CustomReportsPage = () => {
  const [reportConfig, setReportConfig] = useState({
    name: '',
    startDate: format(new Date(), 'yyyy-MM-01'),
    endDate: format(new Date(), 'yyyy-MM-dd'),
    selectedAccounts: [],
    selectedColumns: ['date', 'description', 'account', 'debit', 'credit'],
  });
  const [savedReports, setSavedReports] = useState(mockSavedReports);
  const [showSavedReports, setShowSavedReports] = useState(false);

  const { customReport, customReportAccounts } = useFinanceReports();

  const accounts = customReportAccounts.data?.accounts || [];
  const accountsLoading = customReportAccounts.isPending;
  const accountError = customReportAccounts.error?.message;

  const reportRows = customReport.data?.rows || [];
  const loading = customReport.isPending;
  const reportError = customReport.error?.message;

  const formatCurrency = (amount) => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setReportConfig(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleAccountToggle = useCallback((accountId) => {
    setReportConfig(prev => {
      const isSelected = prev.selectedAccounts.includes(accountId);
      return {
        ...prev,
        selectedAccounts: isSelected
          ? prev.selectedAccounts.filter(id => id !== accountId)
          : [...prev.selectedAccounts, accountId],
      };
    });
  }, []);

  const handleColumnToggle = useCallback((columnId) => {
    setReportConfig(prev => {
      const isSelected = prev.selectedColumns.includes(columnId);
      return {
        ...prev,
        selectedColumns: isSelected
          ? prev.selectedColumns.filter(id => id !== columnId)
          : [...prev.selectedColumns, columnId],
      };
    });
  }, []);

  const handleGenerateReport = useCallback(() => {
    if (reportConfig.selectedAccounts.length === 0) {
      alert('Please select at least one account to generate a report.');
      return;
    }
    customReport.mutate({
      startDate: reportConfig.startDate,
      endDate: reportConfig.endDate,
      accountIds: reportConfig.selectedAccounts,
    });
  }, [customReport, reportConfig]);

  const handleSaveReport = useCallback(() => {
    if (!reportConfig.name) {
      alert('Please provide a name for the report before saving.');
      return;
    }
    const newReport = {
      ...reportConfig,
      id: `s-${Date.now()}`,
    };
    setSavedReports(prev => [...prev, newReport]);
    alert(`Report "${reportConfig.name}" saved!`);
  }, [reportConfig]);

  const handleLoadReport = useCallback((report) => {
    setReportConfig({
      name: report.name,
      startDate: report.startDate,
      endDate: report.endDate,
      selectedAccounts: report.selectedAccounts,
      selectedColumns: report.selectedColumns,
    });
    setShowSavedReports(false);
    customReport.mutate({
      startDate: report.startDate,
      endDate: report.endDate,
      accountIds: report.selectedAccounts,
    });
  }, [customReport]);

  const renderReportTable = useMemo(() => {
    if (!reportRows || reportRows.length === 0) {
      return (
        <div className="text-center text-gray-500 italic py-8">
          No data available for the selected criteria.
        </div>
      );
    }

    const headers = reportConfig.selectedColumns.map(columnId =>
      availableColumns.find(col => col.id === columnId)?.name || columnId
    );

    return (
      <div className="overflow-x-auto">
        <table className="min-w-full table-auto border-collapse">
          <thead>
            <tr className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
              {headers.map(header => (
                <th key={header} className="p-4 text-left font-semibold">{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {reportRows.map((row, index) => (
              <tr key={`${row.accountId}-${index}`} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800">
                {reportConfig.selectedColumns.map(columnId => {
                  if (columnId === 'account') return <td key={columnId} className="p-4 text-gray-800 dark:text-gray-200">{row.accountName}</td>;
                  if (columnId === 'debit' || columnId === 'credit' || columnId === 'amount') {
                    return <td key={columnId} className="p-4 text-gray-800 dark:text-gray-200">{formatCurrency(row[columnId])}</td>;
                  }
                  if (columnId === 'date') {
                    return <td key={columnId} className="p-4 text-gray-800 dark:text-gray-200">{row.date ? format(parseISO(row.date), 'yyyy-MM-dd') : ''}</td>;
                  }
                  return <td key={columnId} className="p-4 text-gray-800 dark:text-gray-200">{row[columnId]}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }, [reportRows, reportConfig.selectedColumns]);

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <FileSignature className="w-8 h-8 mr-2 text-rose-600" />
          Custom Reports
        </h1>
      </div>

      <p className="mb-6 text-gray-600 dark:text-gray-300">
        Build and run custom financial reports tailored to your specific needs.
      </p>

      {/* Report Configuration Section */}
      <Card className="p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4">Report Configuration</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <Input
            label="Report Name"
            type="text"
            name="name"
            value={reportConfig.name}
            onChange={handleInputChange}
            placeholder="e.g., Q1 Revenue by Account"
          />
          <Input
            label="Start Date"
            type="date"
            name="startDate"
            value={reportConfig.startDate}
            onChange={handleInputChange}
          />
          <Input
            label="End Date"
            type="date"
            name="endDate"
            value={reportConfig.endDate}
            onChange={handleInputChange}
          />
        </div>

        {/* Accounts Filter */}
        <div className="mb-6">
          <h3 className="text-md font-semibold text-gray-700 dark:text-gray-200 mb-2 flex items-center">
            <Filter className="w-4 h-4 mr-2" /> Select Accounts
          </h3>
          {accountsLoading ? (
            <div className="py-4"><LoadingSpinner size="sm" /></div>
          ) : accountError ? (
            <div className="text-sm text-red-600 dark:text-red-400">{accountError}</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
              {accounts.map(account => (
                <Button
                  key={account.account_id}
                  onClick={() => handleAccountToggle(account.account_id)}
                  variant={reportConfig.selectedAccounts.includes(account.account_id) ? 'primary' : 'outlined'}
                  size="sm"
                >
                  {account.account_name}
                </Button>
              ))}
            </div>
          )}
        </div>
        
        {/* Columns Selection */}
        <div className="mb-6">
          <h3 className="text-md font-semibold text-gray-700 dark:text-gray-200 mb-2 flex items-center">
            <Table2 className="w-4 h-4 mr-2" /> Select Columns
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
            {availableColumns.map(column => (
              <Button
                key={column.id}
                onClick={() => handleColumnToggle(column.id)}
                variant={reportConfig.selectedColumns.includes(column.id) ? 'primary' : 'outlined'}
                size="sm"
              >
                {column.name}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mt-6">
          <Button
            onClick={handleGenerateReport}
            loading={loading}
            disabled={accountsLoading}
            icon={Calendar}
            variant="success"
            className="w-full sm:w-auto"
          >
            Generate Report
          </Button>
          <Button
            onClick={handleSaveReport}
            icon={Save}
            variant="secondary"
            className="w-full sm:w-auto"
          >
            Save Report
          </Button>
          <Button
            onClick={() => setShowSavedReports(prev => !prev)}
            icon={FolderOpen}
            variant="outlined"
            className="w-full sm:w-auto"
          >
            {showSavedReports ? 'Hide Saved Reports' : 'Load Saved Report'}
          </Button>
        </div>
      </Card>
      
      {/* Saved Reports Dropdown */}
      {showSavedReports && (
        <Card className="p-4 mb-6">
          <h3 className="text-md font-semibold text-gray-700 dark:text-gray-200 mb-2 flex items-center justify-between">
            Saved Reports
            <Button onClick={() => setShowSavedReports(false)} variant="secondary" size="sm" iconOnly icon={X} />
          </h3>
          <ul className="space-y-2">
            {savedReports.length > 0 ? (
              savedReports.map(report => (
                <li key={report.id}>
                  <Button
                    onClick={() => handleLoadReport(report)}
                    variant="secondary"
                    size="sm"
                    fullWidth
                    className="text-left justify-start"
                  >
                    {report.name} ({format(parseISO(report.startDate), 'MMM yyyy')} to {format(parseISO(report.endDate), 'MMM yyyy')})
                  </Button>
                </li>
              ))
            ) : (
              <li className="text-sm text-gray-500 italic">No saved reports found.</li>
            )}
          </ul>
        </Card>
      )}

      {/* Report Results Section */}
      <Card className="p-6">
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4">Report Results</h2>
        {reportError && (
          <div className="mb-4 text-sm text-red-600 dark:text-red-400">{reportError}</div>
        )}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          renderReportTable
        )}
      </Card>
    </div>
  );
};

export default CustomReportsPage;
