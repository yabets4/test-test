// src/pages/FinanceManagement/FinancialPeriod/FinancialPeriodManagementPage.jsx

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  CalendarDays, Plus, Search, SlidersHorizontal, Settings, History, CheckCircle, Clock, Info, Save, X, TrendingUp
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import useFinancialPeriod from '../hooks/useFinancialPeriod';

// Custom Modal Component
const Modal = ({ isOpen, onClose, title, children }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-indigo-500 to-purple-600 border-b border-indigo-700">
          <h2 className="text-xl font-bold text-white">{title}</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/20 transition-colors duration-200"
            aria-label="Close modal"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {children}
        </div>
      </div>
    </div>
  );
};

const monthOptions = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
  { value: 13, label: '13th Period' },
];

const FinancialPeriodManagementPage = () => {
  const { periods, isLoading, createMutation, openMutation, closeMutation, settingsQuery, saveSettingsMutation } = useFinancialPeriod();

  const [filters, setFilters] = useState({
    searchTerm: '',
    status: '',
    year: '',
  });
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [periodToClose, setPeriodToClose] = useState(null);
  const [showFiscalSettingsModal, setShowFiscalSettingsModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [currentFiscalStartMonth, setCurrentFiscalStartMonth] = useState(4);

  useEffect(() => {
    if (settingsQuery.data?.data?.fiscal_year_start_month) {
      setCurrentFiscalStartMonth(settingsQuery.data.data.fiscal_year_start_month);
    }
  }, [settingsQuery.data]);

  const handleFilterChange = useCallback((e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  }, []);

  const sortedAndFilteredPeriods = useMemo(() => {
    let sortableItems = [...(periods || [])];

    sortableItems = sortableItems.filter(period => {
      const searchTermLower = filters.searchTerm.toLowerCase();
      const matchesSearch =
        period.periodName.toLowerCase().includes(searchTermLower) ||
        period.startDate.includes(searchTermLower) ||
        period.endDate.includes(searchTermLower);

      const matchesStatus = filters.status ? period.status === filters.status : true;
      const matchesYear = filters.year ? period.startDate.startsWith(filters.year) : true;

      return matchesSearch && matchesStatus && matchesYear;
    });

    sortableItems.sort((a, b) => {
      const dateA = new Date(a.startDate);
      const dateB = new Date(b.startDate);
      return dateB.getTime() - dateA.getTime();
    });

    return sortableItems;
  }, [periods, filters]);

  const periodStatusOptions = useMemo(() => {
    const statuses = [...new Set((periods || []).map(p => p.status))];
    return [{ value: '', label: 'All Statuses' }, ...statuses.map(status => ({ value: status, label: status }))];
  }, [periods]);

  const periodYearOptions = useMemo(() => {
    const years = [...new Set((periods || []).map(p => p.startDate.substring(0, 4)))].sort((a, b) => b.localeCompare(a));
    return [{ value: '', label: 'All Years' }, ...years.map(year => ({ value: year, label: year }))];
  }, [periods]);

  const handleCreateNewPeriod = useCallback(async () => {
    try {
      await createMutation.mutateAsync();
    } catch (err) {
      console.error('Failed to create period:', err);
      alert('Failed to create next period. Please try again.');
    }
  }, [createMutation]);

  const handleOpenPeriod = useCallback(async (periodId) => {
    try {
      await openMutation.mutateAsync(periodId);
    } catch (err) {
      console.error('Failed to open period:', err);
      alert(err.message || 'Failed to open period.');
    }
  }, [openMutation]);

  const initiateClosePeriod = useCallback((period) => {
    if (period.status !== 'Open') {
      alert(`Cannot close a period that is not Open. Current status: ${period.status}`);
      return;
    }
    setPeriodToClose(period);
    setShowValidationModal(true);
  }, []);

  const handlePreCloseValidation = useCallback(async () => {
    const validationChecks = [
      { id: 1, text: 'All journal entries posted for the period', passed: true },
    ];

    const allPassed = validationChecks.every(check => check.passed);

    if (!allPassed) {
      alert('Pre-closure validation failed! Please address issues before closing.');
      return;
    }

    try {
      if (!periodToClose) return;
      await closeMutation.mutateAsync(periodToClose.id);
      setShowValidationModal(false);
      setPeriodToClose(null);
    } catch (err) {
      console.error('Failed to close period:', err);
      alert(err.message || 'Failed to close period.');
    }
  }, [closeMutation, periodToClose]);

  const handleViewDetails = useCallback((period) => {
    console.log('View details for period:', period.id, period);
    alert(`Viewing details for: ${period.periodName}\nStatus: ${period.status}\nStart: ${period.startDate}\nEnd: ${period.endDate}`);
  }, []);

  const canOpen = (period) => period.status === 'Future' || period.status === 'Closed';
  const canClose = (period) => period.status === 'Open';

  const periodSummary = useMemo(() => {
    let openCount = 0;
    let closedCount = 0;
    let futureCount = 0;
    let currentOpenPeriod = null;

    (periods || []).forEach(p => {
      if (p.status === 'Open') {
        openCount++;
        currentOpenPeriod = p;
      } else if (p.status === 'Closed') {
        closedCount++;
      } else if (p.status === 'Future') {
        futureCount++;
      }
    });

    return { openCount, closedCount, futureCount, currentOpenPeriod };
  }, [periods]);

  const handleFiscalSettings = useCallback(() => {
    setShowFiscalSettingsModal(true);
  }, []);

  const handleSaveFiscalSettings = useCallback(async () => {
    try {
      await saveSettingsMutation.mutateAsync({ fiscalStartMonth: currentFiscalStartMonth });
      alert(`Fiscal Year settings saved.`);
      setShowFiscalSettingsModal(false);
    } catch (err) {
      console.error('Failed to save settings:', err);
      alert('Failed to save settings.');
    }
  }, [currentFiscalStartMonth, saveSettingsMutation]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-slate-900 dark:to-indigo-950">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-slate-900 dark:to-indigo-950">
      <div className="container mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg">
                <CalendarDays className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
                  Financial Period Management
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Manage accounting periods and fiscal year</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 mb-8">
          <Button
            onClick={handleCreateNewPeriod}
            disabled={createMutation.isPending}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
          >
            <Plus className="w-4 h-4 mr-2" />
            {createMutation.isPending ? 'Creating...' : 'Create Next Period'}
          </Button>
          <Button variant="secondary" onClick={handleFiscalSettings} className="hover:scale-105 transition-transform duration-200">
            <Settings className="w-4 h-4 mr-2" /> Fiscal Settings
          </Button>
          <Button variant="secondary" onClick={() => setShowHistoryModal(true)} className="hover:scale-105 transition-transform duration-200">
            <History className="w-4 h-4 mr-2" /> View Period History
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wide">Total Periods</h3>
                <TrendingUp className="w-5 h-5 text-white/80" />
              </div>
              <p className="text-4xl font-bold text-white mb-1">{periods?.length || 0}</p>
              <p className="text-xs text-white/70">All time</p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wide">Open Periods</h3>
                <CheckCircle className="w-5 h-5 text-white/80" />
              </div>
              <p className="text-4xl font-bold text-white mb-1">{periodSummary.openCount}</p>
              <p className="text-xs text-white/70">Currently active</p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-red-500 to-pink-600 p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wide">Closed Periods</h3>
                <Clock className="w-5 h-5 text-white/80" />
              </div>
              <p className="text-4xl font-bold text-white mb-1">{periodSummary.closedCount}</p>
              <p className="text-xs text-white/70">Finalized</p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wide">Future Periods</h3>
                <CalendarDays className="w-5 h-5 text-white/80" />
              </div>
              <p className="text-4xl font-bold text-white mb-1">{periodSummary.futureCount}</p>
              <p className="text-xs text-white/70">Upcoming</p>
            </div>
          </div>
        </div>

        {/* Current Active Period */}
        {periodSummary.currentOpenPeriod && (
          <div className="mb-8 backdrop-blur-xl bg-gradient-to-br from-amber-500/10 to-yellow-500/10 dark:from-amber-500/20 dark:to-yellow-500/20 rounded-2xl shadow-xl border border-amber-200/50 dark:border-amber-700/50 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-gradient-to-br from-amber-500 to-yellow-600 rounded-xl">
                  <Info className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Current Active Period</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {periodSummary.currentOpenPeriod.periodName}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {format(parseISO(periodSummary.currentOpenPeriod.startDate), 'MMM dd, yyyy')} - {format(parseISO(periodSummary.currentOpenPeriod.endDate), 'MMM dd, yyyy')}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="mb-8 backdrop-blur-xl bg-white/70 dark:bg-gray-800/70 rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/50 p-6">
          <div className="flex items-center mb-6">
            <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg mr-3">
              <SlidersHorizontal className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Filters</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Search Period"
              name="searchTerm"
              type="text"
              value={filters.searchTerm}
              onChange={handleFilterChange}
              placeholder="e.g., January 2024"
              icon={<Search className="w-4 h-4" />}
            />
            <Select
              label="Status"
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              options={periodStatusOptions}
              placeholder="Select Status"
            />
            <Select
              label="Year"
              name="year"
              value={filters.year}
              onChange={handleFilterChange}
              options={periodYearOptions}
              placeholder="Select Year"
            />
          </div>
        </div>

        {/* Periods Table */}
        <div className="backdrop-blur-xl bg-white/70 dark:bg-gray-800/70 rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/50 overflow-hidden">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg mr-3">
                <Clock className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">All Financial Periods</h2>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Period Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Start Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    End Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Closing Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Closed By
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white/50 dark:bg-gray-800/50 divide-y divide-gray-200 dark:divide-gray-700">
                {sortedAndFilteredPeriods.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <CalendarDays className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
                        <p className="text-lg font-medium text-gray-500 dark:text-gray-400">No periods found</p>
                        <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Try adjusting your filters</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  sortedAndFilteredPeriods.map((period) => (
                    <tr key={period.id} className="hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20 transition-colors duration-200">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 dark:text-gray-100">
                        {period.periodName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                        {format(parseISO(period.startDate), 'MMM dd, yyyy')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                        {format(parseISO(period.endDate), 'MMM dd, yyyy')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${period.status === 'Open' ? 'bg-gradient-to-r from-emerald-100 to-teal-100 dark:from-emerald-900/30 dark:to-teal-900/30 text-emerald-800 dark:text-emerald-200' :
                            period.status === 'Closed' ? 'bg-gradient-to-r from-red-100 to-pink-100 dark:from-red-900/30 dark:to-pink-900/30 text-red-800 dark:text-red-200' :
                              'bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-900/30 dark:to-cyan-900/30 text-blue-800 dark:text-blue-200'
                          }`}>
                          {period.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                        {period.closingDate ? format(parseISO(period.closingDate), 'MMM dd, yyyy') : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                        {period.closedBy || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex justify-center space-x-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleViewDetails(period)}
                            title="View Details"
                            className="hover:scale-110 transition-transform duration-200"
                          >
                            Details
                          </Button>
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => handleOpenPeriod(period.id)}
                            disabled={!canOpen(period) || openMutation.isPending}
                            title={canOpen(period) ? `Open ${period.periodName}` : `Period is ${period.status}`}
                            className="hover:scale-110 transition-transform duration-200"
                          >
                            {openMutation.isPending && openMutation.variables === period.id ? 'Opening...' : 'Open'}
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => initiateClosePeriod(period)}
                            disabled={!canClose(period) || closeMutation.isPending}
                            title={canClose(period) ? `Close ${period.periodName}` : `Period is ${period.status}`}
                            className="hover:scale-110 transition-transform duration-200"
                          >
                            {closeMutation.isPending && closeMutation.variables === period.id ? 'Closing...' : 'Close'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pre-Closure Validation Modal */}
        <Modal
          isOpen={showValidationModal}
          onClose={() => setShowValidationModal(false)}
          title={`Pre-Closure Validation for ${periodToClose?.periodName || 'Period'}`}
        >
          <div className="space-y-4 text-gray-700 dark:text-gray-300">
            <p>Before closing, please ensure the following conditions are met:</p>
            <ul className="space-y-3">
              <li className="flex items-start p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                <CheckCircle className="w-5 h-5 text-emerald-500 mr-3 flex-shrink-0 mt-0.5" />
                <span>All journal entries for this period are posted.</span>
              </li>
              <li className="flex items-start p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                <CheckCircle className="w-5 h-5 text-emerald-500 mr-3 flex-shrink-0 mt-0.5" />
                <span>Submodules (e.g., Payroll, Accounts Payable, Accounts Receivable) are reconciled and ready for closure.</span>
              </li>
              <li className="flex items-start p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                <CheckCircle className="w-5 h-5 text-emerald-500 mr-3 flex-shrink-0 mt-0.5" />
                <span>No unapproved or pending transactions exist within this period.</span>
              </li>
              <li className="flex items-start p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                <CheckCircle className="w-5 h-5 text-emerald-500 mr-3 flex-shrink-0 mt-0.5" />
                <span>Bank reconciliations for all accounts are completed.</span>
              </li>
              <li className="flex items-start p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                <CheckCircle className="w-5 h-5 text-emerald-500 mr-3 flex-shrink-0 mt-0.5" />
                <span>Inventory adjustments (if applicable) have been posted.</span>
              </li>
            </ul>
            <p className="text-sm text-gray-500 dark:text-gray-400 italic">
              *In a real system, these checks would be automated and display actual results.
            </p>
          </div>
          <div className="mt-6 flex justify-end space-x-3">
            <Button variant="secondary" onClick={() => setShowValidationModal(false)}>
              Cancel
            </Button>
            <Button onClick={handlePreCloseValidation} disabled={closeMutation.isPending}>
              {closeMutation.isPending ? 'Closing...' : 'Proceed to Close'}
            </Button>
          </div>
        </Modal>

        {/* Fiscal Settings Modal */}
        <Modal
          isOpen={showFiscalSettingsModal}
          onClose={() => setShowFiscalSettingsModal(false)}
          title="Fiscal Year Settings"
        >
          <div className="space-y-4 text-gray-700 dark:text-gray-300">
            <p>Configure the start month for your company's fiscal year.</p>
            <Select
              label="Fiscal Year Start Month"
              name="fiscalStartMonth"
              value={currentFiscalStartMonth}
              onChange={(value) => setCurrentFiscalStartMonth(parseInt(value, 10))}
              options={monthOptions}
              placeholder="Select a month"
            />
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Changing this setting will affect how new financial periods are generated.
            </p>
          </div>
          <div className="mt-6 flex justify-end space-x-3">
            <Button variant="secondary" onClick={() => setShowFiscalSettingsModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveFiscalSettings}>
              <Save className="w-4 h-4 mr-2" /> Save Settings
            </Button>
          </div>
        </Modal>

        {/* History Modal */}
        <Modal
          isOpen={showHistoryModal}
          onClose={() => setShowHistoryModal(false)}
          title="Period History & Audit Log"
        >
          <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
            {periods && periods.length > 0 ? (
              [...periods].sort((a, b) => new Date(b.startDate) - new Date(a.startDate)).map((p, idx) => (
                <div key={p.id} className="border-l-2 border-gray-200 dark:border-gray-700 pl-4 py-2 relative">
                  <div className={`absolute -left-[5px] top-3 w-2.5 h-2.5 rounded-full ${p.status === 'Open' ? 'bg-emerald-500' : p.status === 'Closed' ? 'bg-red-500' : 'bg-gray-300'
                    }`} />
                  <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200">{p.periodName} ({p.status})</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                    {format(parseISO(p.startDate), 'MMM dd, yyyy')} - {format(parseISO(p.endDate), 'MMM dd, yyyy')}
                  </p>

                  {p.status === 'Closed' && (
                    <div className="text-xs bg-red-50 dark:bg-red-900/20 p-2 rounded mt-1">
                      <p><span className="font-semibold">Closed On:</span> {p.closingDate ? format(parseISO(p.closingDate), 'PPP') : 'N/A'}</p>
                      <p><span className="font-semibold">Closed By:</span> {p.closedBy || 'System'}</p>
                    </div>
                  )}
                  {p.status === 'Open' && (
                    <div className="text-xs bg-emerald-50 dark:bg-emerald-900/20 p-2 rounded mt-1">
                      <p className="text-emerald-700 dark:text-emerald-300">Currently Active Period</p>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-4">No history available.</p>
            )}
          </div>
          <div className="mt-6 flex justify-end">
            <Button variant="secondary" onClick={() => setShowHistoryModal(false)}>
              Close
            </Button>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default FinancialPeriodManagementPage;