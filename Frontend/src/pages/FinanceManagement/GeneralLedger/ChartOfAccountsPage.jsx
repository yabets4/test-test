import React, { useState, useMemo, useCallback } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  BookText, Plus, Search, SlidersHorizontal, ArrowDownWideNarrow, ArrowUpWideNarrow,
  DollarSign, CheckCircle, XCircle, ChevronRight, ChevronDown, Edit2, TrendingUp, Layers
} from 'lucide-react';

import useCoa from '../hooks/useCoa';
import ModalWithForm from '../../../components/ui/modal';
import { useCurrencySettings } from '../../../contexts/CurrencyContext';

const ChartOfAccountsPage = () => {
  const { accounts: rawAccounts = [], tree, isLoading, updateMutation, createMutation } = useCoa();
  const { formatMoney } = useCurrencySettings();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editInitialData, setEditInitialData] = useState({});
  const [editingAccountId, setEditingAccountId] = useState(null);

  const handleCreateAccount = async (formData) => {
    try {
      // Normalize form fields to API shape
      const payload = {
        account_number: formData.account_number || formData.accountNumber || null,
        account_name: formData.account_name || formData.accountName || null,
        account_type: formData.account_type || formData.accountType || null,
        description: formData.description || null,
        parent_id: formData.parent_id === '' ? null : (formData.parent_id || null), // Ensure empty string becomes null
        is_cash_flow_relevant: formData.is_cash_flow_relevant === 'true' || formData.is_cash_flow_relevant === true,
        is_control_account: formData.is_control_account === 'true' || formData.is_control_account === true,
        report_group: formData.report_group || null,
        status: formData.status || 'Active',
      };

      await createMutation.mutateAsync(payload);
      setIsAddModalOpen(false);
      alert('Account created');
    } catch (err) {
      console.error('Create account error', err);
      alert(`Error creating account: ${err?.message || 'Unknown error'}`);
    }
  };

  const [filters, setFilters] = useState({
    searchTerm: '',
    accountType: '',
    status: '',
    reportGroup: '',
    isCashFlowRelevant: '',
    isControlAccount: '',
  });
  const [sortConfig, setSortConfig] = useState({ key: 'accountNumber', direction: 'ascending' });
  const [expandedRows, setExpandedRows] = useState(new Set());

  // Normalize API fields to the UI shape
  const accounts = useMemo(() => {
    return (rawAccounts || []).map(a => ({
      id: a.account_id || a.id,
      accountNumber: a.account_number || a.accountNumber || '',
      accountName: a.account_name || a.accountName || '',
      accountType: a.account_type || a.accountType || '',
      description: a.description || '',
      balance: Number(a.balance || 0),
      status: a.status || 'Active',
      lastUpdated: a.updated_at || a.lastUpdated || null,
      parentId: a.parent_id || a.parentId || null,
      isCashFlowRelevant: Boolean(a.is_cash_flow_relevant ?? a.isCashFlowRelevant ?? false),
      isControlAccount: Boolean(a.is_control_account ?? a.isControlAccount ?? false),
      reportGroup: a.report_group || a.reportGroup || null,
      raw: a,
    }));
  }, [rawAccounts]);

  const handleFilterChange = useCallback((e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  }, []);

  const requestSort = useCallback((key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  }, [sortConfig]);

  const toggleRowExpansion = useCallback((accountId) => {
    setExpandedRows(prev => {
      const newExpanded = new Set(prev);
      if (newExpanded.has(accountId)) {
        newExpanded.delete(accountId);
      } else {
        newExpanded.add(accountId);
      }
      return newExpanded;
    });
  }, []);

  // Prepare accounts for display, including hierarchy and filtering/sorting
  const displayedAccounts = useMemo(() => {
    // 1. Filter
    let filteredItems = accounts.filter(account => {
      const searchTermLower = filters.searchTerm.toLowerCase();
      const matchesSearch =
        account.accountName.toLowerCase().includes(searchTermLower) ||
        account.accountNumber.toLowerCase().includes(searchTermLower) ||
        account.description.toLowerCase().includes(searchTermLower);

      const matchesType = filters.accountType ? account.accountType === filters.accountType : true;
      const matchesStatus = filters.status ? account.status === filters.status : true;
      const matchesReportGroup = filters.reportGroup ? account.reportGroup === filters.reportGroup : true;
      const matchesCashFlowRelevant = filters.isCashFlowRelevant === 'true' ? account.isCashFlowRelevant : filters.isCashFlowRelevant === 'false' ? !account.isCashFlowRelevant : true;
      const matchesControlAccount = filters.isControlAccount === 'true' ? account.isControlAccount : filters.isControlAccount === 'false' ? !account.isControlAccount : true;

      return matchesSearch && matchesType && matchesStatus && matchesReportGroup && matchesCashFlowRelevant && matchesControlAccount;
    });

    // 2. Build Hierarchy & Flatten for Table
    const accountMap = new Map(filteredItems.map(acc => [acc.id, { ...acc, children: [] }]));
    const topLevelAccounts = [];

    // Assign children to parents
    accountMap.forEach(account => {
      if (account.parentId && accountMap.has(account.parentId)) {
        accountMap.get(account.parentId).children.push(account);
      } else {
        topLevelAccounts.push(account);
      }
    });

    // Recursively sort children and flatten the hierarchy for display
    const flattenAndSort = (items, depth = 0) => {
      items.sort((a, b) => {
        const aNum = a.accountNumber;
        const bNum = b.accountNumber;
        return aNum.localeCompare(bNum);
      });

      let flatList = [];
      items.forEach(item => {
        flatList.push({ ...item, depth });
        if (expandedRows.has(item.id) && item.children.length > 0) {
          flatList = flatList.concat(flattenAndSort(item.children, depth + 1));
        }
      });
      return flatList;
    };

    return flattenAndSort(topLevelAccounts);

  }, [accounts, filters, expandedRows, sortConfig.key, sortConfig.direction]);

  const getSortIcon = useCallback((key) => {
    if (sortConfig.key === key) {
      return sortConfig.direction === 'ascending' ? <ArrowUpWideNarrow className="ml-1 w-3 h-3" /> : <ArrowDownWideNarrow className="ml-1 w-3 h-3" />;
    }
    return null;
  }, [sortConfig]);

  // Options for Select filters
  const accountTypeOptions = useMemo(() => {
    const types = [...new Set(accounts.map(acc => acc.accountType))];
    return [{ value: '', label: 'All Types' }, ...types.map(type => ({ value: type, label: type }))];
  }, [accounts]);

  const accountStatusOptions = useMemo(() => {
    const statuses = [...new Set(accounts.map(acc => acc.status))];
    return [{ value: '', label: 'All Statuses' }, ...statuses.map(status => ({ value: status, label: status }))];
  }, [accounts]);

  const reportGroupOptions = useMemo(() => {
    const groups = [...new Set(accounts.map(acc => acc.reportGroup))].filter(Boolean);
    return [{ value: '', label: 'All Report Groups' }, ...groups.map(group => ({ value: group, label: group }))];
  }, [accounts]);

  const booleanOptions = [
    { value: '', label: 'All' },
    { value: 'true', label: 'Yes' },
    { value: 'false', label: 'No' },
  ];

  // Options for modal selects
  const parentAccountOptions = useMemo(() => {
    const opts = [{ key: '', value: '', label: 'No Parent' }];
    accounts.forEach(acc => {
      opts.push({ key: `${acc.id}`, value: acc.id, label: `${acc.accountNumber} — ${acc.accountName}` });
    });
    return opts;
  }, [accounts]);

  const modalFields = useMemo(() => {
    return [
      { name: 'account_number', label: 'Account Number', type: 'text', placeholder: 'e.g. 1000', required: true },
      { name: 'account_name', label: 'Account Name', type: 'text', required: true },
      {
        name: 'account_type', label: 'Account Type', type: 'select', required: true, options: [
          { key: '', value: '', label: 'Select Type' },
          { key: 'Asset', value: 'Asset', label: 'Asset' },
          { key: 'Liability', value: 'Liability', label: 'Liability' },
          { key: 'Equity', value: 'Equity', label: 'Equity' },
          { key: 'Revenue', value: 'Revenue', label: 'Revenue' },
          { key: 'Expense', value: 'Expense', label: 'Expense' },
        ]
      },
      { name: 'parent_id', label: 'Parent Account', type: 'select', options: parentAccountOptions },
      { name: 'report_group', label: 'Report Group', type: 'text' },
      {
        name: 'is_cash_flow_relevant', label: 'Cash Flow Relevant', type: 'select', options: [
          { key: '', value: '', label: 'Select' },
          { key: 'true', value: 'true', label: 'Yes' },
          { key: 'false', value: 'false', label: 'No' },
        ]
      },
      {
        name: 'is_control_account', label: 'Control Account', type: 'select', options: [
          { key: '', value: '', label: 'Select' },
          { key: 'true', value: 'true', label: 'Yes' },
          { key: 'false', value: 'false', label: 'No' },
        ]
      },
      { name: 'description', label: 'Description', type: 'textarea', rows: 3 },
    ];
  }, [parentAccountOptions]);

  // Summary calculations
  const summaryBalances = useMemo(() => {
    const totals = {
      Asset: 0,
      Liability: 0,
      Equity: 0,
      Revenue: 0,
      Expense: 0,
    };

    accounts.forEach(account => {
      switch (account.accountType) {
        case 'Asset':
          totals.Asset += account.balance;
          break;
        case 'Liability':
          totals.Liability += account.balance;
          break;
        case 'Equity':
          totals.Equity += account.balance;
          break;
        case 'Revenue':
          totals.Revenue += account.balance;
          break;
        case 'Expense':
          totals.Expense += account.balance;
          break;
        default:
          break;
      }
    });

    return totals;
  }, [accounts]);

  const handleAddNewAccount = () => {
    setIsAddModalOpen(true);
  };

  const handleEditAccount = (account) => {
    const initial = {
      account_number: account.accountNumber || account.raw?.account_number || '',
      account_name: account.accountName || account.raw?.account_name || '',
      account_type: account.accountType || account.raw?.account_type || '',
      description: account.description || account.raw?.description || '',
      parent_id: account.parentId || account.raw?.parent_id || '',
      report_group: account.reportGroup || account.raw?.report_group || '',
      is_cash_flow_relevant: account.isCashFlowRelevant ? 'true' : 'false',
      is_control_account: account.isControlAccount ? 'true' : 'false',
      status: account.status || 'Active',
    };

    setEditingAccountId(account.id);
    setEditInitialData(initial);
    setIsEditModalOpen(true);
  };

  const handleUpdateAccount = async (formData) => {
    try {
      if (!editingAccountId) throw new Error('No account selected for update');

      const payload = {
        account_number: formData.account_number || null,
        account_name: formData.account_name || null,
        account_type: formData.account_type || null,
        description: formData.description || null,
        parent_id: formData.parent_id === '' ? null : (formData.parent_id || null),
        is_cash_flow_relevant: formData.is_cash_flow_relevant === 'true' || formData.is_cash_flow_relevant === true,
        is_control_account: formData.is_control_account === 'true' || formData.is_control_account === true,
        report_group: formData.report_group || null,
        status: formData.status || 'Active',
      };

      await updateMutation.mutateAsync({ id: editingAccountId, data: payload });
      setIsEditModalOpen(false);
      setEditingAccountId(null);
      alert('Account updated');
    } catch (err) {
      console.error('Update account error', err);
      alert(`Error updating account: ${err?.message || 'Unknown error'}`);
    }
  };

  const handleToggleAccountStatus = (account) => {
    (async () => {
      try {
        console.log('Toggle Status for Account:', account.id);
        const newStatus = account.status === 'Active' ? 'Inactive' : 'Active';
        if (updateMutation) {
          await updateMutation.mutateAsync({ id: account.id, data: { status: newStatus } });
        }
        alert(`Account ${account.accountName} status toggled to ${newStatus}`);
      } catch (err) {
        console.error('Error toggling account status', err);
        alert(`Error toggling status: ${err?.message || 'Unknown error'}`);
      }
    })();
  };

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
                <BookText className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
                  Chart of Accounts
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Manage your account hierarchy</p>
              </div>
            </div>
            <Button
              onClick={handleAddNewAccount}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              <Plus className="w-4 h-4 mr-2" /> Add New Account
            </Button>
          </div>
        </div>

        {/* Filter Section */}
        <div className="mb-8 backdrop-blur-xl bg-white/70 dark:bg-gray-800/70 rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/50 p-6">
          <div className="flex items-center mb-6">
            <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg mr-3">
              <SlidersHorizontal className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Filters</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <Input
              label="Search"
              name="searchTerm"
              type="text"
              value={filters.searchTerm}
              onChange={handleFilterChange}
              placeholder="Name, Number, Description"
              icon={<Search className="w-4 h-4" />}
            />
            <Select
              label="Account Type"
              name="accountType"
              value={filters.accountType}
              onChange={handleFilterChange}
              options={accountTypeOptions}
              placeholder="Select Type"
            />
            <Select
              label="Status"
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              options={accountStatusOptions}
              placeholder="Select Status"
            />
            <Select
              label="Report Group"
              name="reportGroup"
              value={filters.reportGroup}
              onChange={handleFilterChange}
              options={reportGroupOptions}
              placeholder="Select Report Group"
            />
            <Select
              label="Cash Flow Relevant?"
              name="isCashFlowRelevant"
              value={filters.isCashFlowRelevant}
              onChange={handleFilterChange}
              options={booleanOptions}
              placeholder="All"
            />
            <Select
              label="Control Account?"
              name="isControlAccount"
              value={filters.isControlAccount}
              onChange={handleFilterChange}
              options={booleanOptions}
              placeholder="All"
            />
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-8">
          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wide">Total Assets</h3>
                <DollarSign className="w-5 h-5 text-white/80" />
              </div>
              <p className="text-4xl font-bold text-white mb-1">${summaryBalances.Asset.toFixed(2)}</p>
              <p className="text-xs text-white/70">Current balance</p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-red-500 to-pink-600 p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wide">Total Liabilities</h3>
                <DollarSign className="w-5 h-5 text-white/80" />
              </div>
              <p className="text-4xl font-bold text-white mb-1">${summaryBalances.Liability.toFixed(2)}</p>
              <p className="text-xs text-white/70">Current balance</p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wide">Total Equity</h3>
                <TrendingUp className="w-5 h-5 text-white/80" />
              </div>
              <p className="text-4xl font-bold text-white mb-1">${summaryBalances.Equity.toFixed(2)}</p>
              <p className="text-xs text-white/70">Current balance</p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wide">Total Revenue</h3>
                <DollarSign className="w-5 h-5 text-white/80" />
              </div>
              <p className="text-4xl font-bold text-white mb-1">${summaryBalances.Revenue.toFixed(2)}</p>
              <p className="text-xs text-white/70">Current balance</p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wide">Total Expenses</h3>
                <DollarSign className="w-5 h-5 text-white/80" />
              </div>
              <p className="text-4xl font-bold text-white mb-1">${summaryBalances.Expense.toFixed(2)}</p>
              <p className="text-xs text-white/70">Current balance</p>
            </div>
          </div>
        </div>

        {/* Chart of Accounts Table */}
        <div className="backdrop-blur-xl bg-white/70 dark:bg-gray-800/70 rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/50 overflow-hidden">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg mr-3">
                <Layers className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">All Accounts</h2>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800">
                <tr>
                  <th
                    className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                    onClick={() => requestSort('accountNumber')}
                  >
                    <div className="flex items-center">
                      Account # {getSortIcon('accountNumber')}
                    </div>
                  </th>
                  <th
                    className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                    onClick={() => requestSort('accountName')}
                  >
                    <div className="flex items-center">
                      Account Name {getSortIcon('accountName')}
                    </div>
                  </th>
                  <th
                    className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                    onClick={() => requestSort('accountType')}
                  >
                    <div className="flex items-center">
                      Type {getSortIcon('accountType')}
                    </div>
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Description
                  </th>
                  <th
                    className="px-6 py-4 text-right text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                    onClick={() => requestSort('balance')}
                  >
                    <div className="flex items-center justify-end">
                      Balance {getSortIcon('balance')}
                    </div>
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Report Group
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    CF Relevant
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Control Account
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white/50 dark:bg-gray-800/50 divide-y divide-gray-200 dark:divide-gray-700">
                {displayedAccounts.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <BookText className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
                        <p className="text-lg font-medium text-gray-500 dark:text-gray-400">No accounts found</p>
                        <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Try adjusting your filters</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  displayedAccounts.map((account) => (
                    <tr key={account.id} className="hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20 transition-colors duration-200">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 dark:text-gray-100">
                        <div className="flex items-center" style={{ paddingLeft: `${account.depth * 20}px` }}>
                          {account.children && account.children.length > 0 ? (
                            <Button
                              size="icon"
                              variant="secondary"
                              onClick={() => toggleRowExpansion(account.id)}
                              className="mr-2 w-5 h-5 hover:scale-110 transition-transform duration-200"
                            >
                              {expandedRows.has(account.id) ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                            </Button>
                          ) : (
                            account.depth > 0 && <span className="mr-2 w-5 h-5 inline-block"></span>
                          )}
                          {account.accountNumber}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-700 dark:text-gray-300">
                        {account.accountName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${account.accountType === 'Asset' ? 'bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-900/30 dark:to-cyan-900/30 text-blue-800 dark:text-blue-200' :
                          account.accountType === 'Liability' ? 'bg-gradient-to-r from-red-100 to-pink-100 dark:from-red-900/30 dark:to-pink-900/30 text-red-800 dark:text-red-200' :
                            account.accountType === 'Equity' ? 'bg-gradient-to-r from-purple-100 to-indigo-100 dark:from-purple-900/30 dark:to-indigo-900/30 text-purple-800 dark:text-purple-200' :
                              account.accountType === 'Revenue' ? 'bg-gradient-to-r from-emerald-100 to-teal-100 dark:from-emerald-900/30 dark:to-teal-900/30 text-emerald-800 dark:text-emerald-200' :
                                'bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30 text-amber-800 dark:text-amber-200'
                          }`}>
                          {account.accountType}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300 max-w-xs overflow-hidden text-ellipsis">
                        {account.description}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300 text-right font-semibold">
                        {formatMoney(account.balance)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                        {account.reportGroup}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm">
                        {account.isCashFlowRelevant ? <CheckCircle className="w-5 h-5 text-emerald-500 mx-auto" /> : <XCircle className="w-5 h-5 text-gray-400 mx-auto" />}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center text-sm">
                        {account.isControlAccount ? <CheckCircle className="w-5 h-5 text-emerald-500 mx-auto" /> : <XCircle className="w-5 h-5 text-gray-400 mx-auto" />}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex justify-center space-x-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleEditAccount(account)}
                            className="hover:scale-110 transition-transform duration-200"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant={account.status === 'Active' ? 'outline' : 'success'}
                            size="sm"
                            onClick={() => handleToggleAccountStatus(account)}
                            className="hover:scale-110 transition-transform duration-200"
                          >
                            {account.status === 'Active' ? 'Deactivate' : 'Activate'}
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

        {/* Add Account Modal */}
        <ModalWithForm
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSubmit={handleCreateAccount}
          title="Add New Account"
          fields={modalFields}
        />

        {/* Edit Account Modal */}
        <ModalWithForm
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={handleUpdateAccount}
          title="Edit Account"
          fields={modalFields}
          formData={editInitialData}
        />
      </div>
    </div>
  );
};

export default ChartOfAccountsPage;