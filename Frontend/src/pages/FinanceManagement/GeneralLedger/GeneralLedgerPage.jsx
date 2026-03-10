import { useState, useEffect, useMemo, useCallback } from 'react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import ModalWithForm from '../../../components/ui/modal';
import {
  ListChecks, DollarSign, SlidersHorizontal, ArrowDownWideNarrow, ArrowUpWideNarrow, X, Plus, TrendingUp, Eye, CheckCircle, FileText
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useJournal from '../hooks/useJournal';
import { useCurrencySettings } from '../../../contexts/CurrencyContext';

const GeneralLedgerPage = () => {
  const { entries, isLoading, postMutation, unpostMutation, fetchById } = useJournal();
  const { formatMoney } = useCurrencySettings();
  const [loading, setLoading] = useState(true);
  const [ledgerEntries, setLedgerEntries] = useState([]);
  // posted ledger entries are provided by the hook as `ledgerEntries`
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    account: '',
    reference: '',
    status: '',
  });
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'descending' });

  // --- State for Modal ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEntryDetails, setSelectedEntryDetails] = useState(null);

  const journalHook = useJournal();
  const navigate = useNavigate();
  const [postingId, setPostingId] = useState(null);

  // Debug: log server responses and normalized hook data for troubleshooting
  useEffect(() => {
    try {
      console.groupCollapsed('GeneralLedger Debug');
      console.log('raw journals response (listQuery.data):', journalHook.listQuery?.data ?? null);
      console.log('normalized journals (journalHook.journals):', journalHook.journals ?? null);
      console.log('raw ledger entries response (ledgerQuery.data):', journalHook.ledgerQuery?.data ?? null);
      console.log('normalized ledger entries (journalHook.ledgerEntries):', journalHook.ledgerEntries ?? null);
      console.log('client-mapped journalLines (ledgerEntries state):', ledgerEntries ?? null);
      console.groupEnd();
    } catch (e) {
      // ignore logging errors
    }
  }, [journalHook.listQuery?.data, journalHook.journals, journalHook.ledgerQuery?.data, journalHook.ledgerEntries, ledgerEntries]);

  // Simulate fetching data
  useEffect(() => {
    const fetchGLEntries = async () => {
      setLoading(true);
      if (journalHook && !journalHook.isLoading) {
        const journals = journalHook.journals || [];
        if (journals.length > 0) {
          // Map journal rows into ledger entry legs
          const entries = journals.flatMap(j => (j.lines || []).map(line => ({
            id: j.journal_id || j.journalId || j.id,
            // normalize dates to ISO and provide display string
            date: j.journal_date ? new Date(j.journal_date).toISOString() : (j.journalDate ? new Date(j.journalDate).toISOString() : null),
            date_display: j.journal_date ? new Date(j.journal_date).toLocaleString() : (j.journalDate ? new Date(j.journalDate).toLocaleString() : null),
            account: line.account_id || line.account || '',
            description: line.description || j.description || '',
            debit: Number(line.debit) || 0,
            credit: Number(line.credit) || 0,
            reference: j.journal_number || j.journalNumber || '',
            status: j.status || 'Draft',
            journalType: j.journal_type || null,
            postedBy: j.posted_by || null,
            attachment: null,
          })));
          setLedgerEntries(entries);
        } else {
          // No journals returned — set empty list
          setLedgerEntries([]);
        }
        setLoading(false);
        return;
      }

      // If hook is still loading, keep loading state until it resolves
      setLoading(journalHook?.isLoading ?? false);
    };
    fetchGLEntries();
  }, [journalHook?.isLoading, journalHook?.journals]);

  // use ledger entries exposed by the hook
  const postedLedgerEntries = journalHook.ledgerEntries || [];

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const sortedAndFilteredEntries = useMemo(() => {
    // Combine posted ledger entries (canonical posted legs) with journal lines so user sees everything
    let combined = [...(postedLedgerEntries || []), ...ledgerEntries];
    // Remove duplicates by journal_id+account+debit+credit
    const seen = new Set();
    const unique = [];
    for (const e of combined) {
      const key = `${e.id}::${e.account}::${e.debit}::${e.credit}`;
      if (!seen.has(key)) { seen.add(key); unique.push(e); }
    }
    let sortableItems = [...unique];

    // Apply Filters
    sortableItems = sortableItems.filter(entry => {
      const entryDate = new Date(entry.date);
      const startDate = filters.startDate ? new Date(filters.startDate) : null;
      const endDate = filters.endDate ? new Date(filters.endDate) : null;

      if (startDate && entryDate < startDate) return false;
      if (endDate && entryDate > endDate) return false;
      if (filters.account && !entry.account.toLowerCase().includes(filters.account.toLowerCase())) return false;
      if (filters.reference && !entry.reference.toLowerCase().includes(filters.reference.toLowerCase())) return false;
      if (filters.status && entry.status !== filters.status) return false;
      return true;
    });

    // Apply Sorting
    if (sortConfig.key) {
      sortableItems.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }

    return sortableItems;
  }, [ledgerEntries, postedLedgerEntries, filters, sortConfig]);

  const totalDebit = useMemo(() => {
    return sortedAndFilteredEntries.reduce((sum, entry) => sum + (Number(entry.debit) || 0), 0);
  }, [sortedAndFilteredEntries]);

  const totalCredit = useMemo(() => {
    return sortedAndFilteredEntries.reduce((sum, entry) => sum + (Number(entry.credit) || 0), 0);
  }, [sortedAndFilteredEntries]);

  const netBalance = useMemo(() => {
    return totalDebit - totalCredit;
  }, [totalDebit, totalCredit]);

  const accountOptions = useMemo(() => {
    const all = [...(postedLedgerEntries || []), ...ledgerEntries];
    const accounts = [...new Set(all.map(entry => entry.account || ''))].filter(Boolean);
    return [{ value: '', label: 'All Accounts' }, ...accounts.map(acc => ({ value: acc, label: acc }))];
  }, [ledgerEntries, postedLedgerEntries]);

  const statusOptions = useMemo(() => {
    const all = [...(postedLedgerEntries || []), ...ledgerEntries];
    const statuses = [...new Set(all.map(entry => entry.status || ''))].filter(Boolean);
    return [{ value: '', label: 'All Statuses' }, ...statuses.map(s => ({ value: s, label: s }))];
  }, [ledgerEntries, postedLedgerEntries]);

  const getSortIcon = (key) => {
    if (sortConfig.key === key) {
      return sortConfig.direction === 'ascending' ? <ArrowUpWideNarrow className="ml-1 w-3 h-3" /> : <ArrowDownWideNarrow className="ml-1 w-3 h-3" />;
    }
    return null;
  };

  // --- Modal Handlers ---
  const handleViewDetails = useCallback((entry) => {
    setSelectedEntryDetails(entry);
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedEntryDetails(null); // Clear details when closing
  }, []);

  const handlePost = useCallback(async (journalId) => {
    if (!journalId) return;
    try {
      setPostingId(journalId);
      await journalHook.postMutation.mutateAsync(journalId);
    } catch (err) {
      console.error('Error posting journal', err);
      // optionally show toast or set a state for UI feedback
    } finally {
      setPostingId(null);
    }
  }, [journalHook]);


  if (loading) {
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
                <ListChecks className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
                  General Ledger
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">View and manage journal entries</p>
              </div>
            </div>
            <Button
              onClick={() => navigate('/finance/general-ledger/new')}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              <Plus className="w-4 h-4 mr-2" /> New Journal Entry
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <Input
              label="Start Date"
              name="startDate"
              type="date"
              value={filters.startDate}
              onChange={handleFilterChange}
            />
            <Input
              label="End Date"
              name="endDate"
              type="date"
              value={filters.endDate}
              onChange={handleFilterChange}
            />
            <Select
              label="Account"
              name="account"
              value={filters.account}
              onChange={handleFilterChange}
              options={accountOptions}
              placeholder="Select Account"
            />
            <Input
              label="Reference"
              name="reference"
              type="text"
              value={filters.reference}
              onChange={handleFilterChange}
              placeholder="e.g., INV-2025-001"
            />
            <Select
              label="Status"
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              options={statusOptions}
              placeholder="Select Status"
            />
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wide">Total Debits</h3>
                <DollarSign className="w-5 h-5 text-white/80" />
              </div>
              <p className="text-4xl font-bold text-white mb-1">{formatMoney(totalDebit)}</p>
              <p className="text-xs text-white/70">All entries</p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wide">Total Credits</h3>
                <DollarSign className="w-5 h-5 text-white/80" />
              </div>
              <p className="text-4xl font-bold text-white mb-1">{formatMoney(totalCredit)}</p>
              <p className="text-xs text-white/70">All entries</p>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white/90 uppercase tracking-wide">Net Balance</h3>
                <TrendingUp className="w-5 h-5 text-white/80" />
              </div>
              <p className={`text-4xl font-bold text-white mb-1`}>
                {formatMoney(netBalance)}
              </p>
              <p className="text-xs text-white/70">{netBalance >= 0 ? 'Debit balance' : 'Credit balance'}</p>
            </div>
          </div>
        </div>

        {/* General Ledger Entries Table */}
        <div className="backdrop-blur-xl bg-white/70 dark:bg-gray-800/70 rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/50 overflow-hidden">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg mr-3">
                <ListChecks className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Journal Entries</h2>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800">
                <tr>
                  <th
                    className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                    onClick={() => requestSort('id')}
                  >
                    <div className="flex items-center">
                      JE ID {getSortIcon('id')}
                    </div>
                  </th>
                  <th
                    className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                    onClick={() => requestSort('date')}
                  >
                    <div className="flex items-center">
                      Date {getSortIcon('date')}
                    </div>
                  </th>
                  <th
                    className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                    onClick={() => requestSort('account')}
                  >
                    <div className="flex items-center">
                      Account {getSortIcon('account')}
                    </div>
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Description
                  </th>
                  <th
                    className="px-6 py-4 text-right text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                    onClick={() => requestSort('debit')}
                  >
                    <div className="flex items-center justify-end">
                      Debit {getSortIcon('debit')}
                    </div>
                  </th>
                  <th
                    className="px-6 py-4 text-right text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                    onClick={() => requestSort('credit')}
                  >
                    <div className="flex items-center justify-end">
                      Credit {getSortIcon('credit')}
                    </div>
                  </th>
                  <th
                    className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                    onClick={() => requestSort('reference')}
                  >
                    <div className="flex items-center">
                      Reference {getSortIcon('reference')}
                    </div>
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Source
                  </th>
                  <th
                    className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                    onClick={() => requestSort('status')}
                  >
                    <div className="flex items-center">
                      Status {getSortIcon('status')}
                    </div>
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white/50 dark:bg-gray-800/50 divide-y divide-gray-200 dark:divide-gray-700">
                {sortedAndFilteredEntries.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <FileText className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
                        <p className="text-lg font-medium text-gray-500 dark:text-gray-400">No entries found</p>
                        <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Try adjusting your filters</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  sortedAndFilteredEntries.map((entry, index) => (
                    <tr key={`${entry.id}-${entry.account}-${index}`} className="hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20 transition-colors duration-200">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 dark:text-gray-100">{entry.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{entry.date_display || entry.date}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-700 dark:text-gray-300">{entry.account}</td>
                      <td className="px-6 py-4 text-sm text-gray-700 dark:text-gray-300 max-w-xs overflow-hidden text-ellipsis">{entry.description}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300 text-right font-semibold">
                        {formatMoney(entry.debit)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300 text-right font-semibold">
                        {formatMoney(entry.credit)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">{entry.reference}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                        {entry.source_module ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 text-gray-800 dark:text-gray-200">
                            {entry.source_module}
                          </span>
                        ) : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 inline-flex text-xs font-bold rounded-full ${entry.status === 'Posted' ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md' :
                          entry.status === 'Pending' ? 'bg-gradient-to-r from-yellow-500 to-amber-500 text-white shadow-md' :
                            'bg-gradient-to-r from-gray-400 to-gray-500 text-white shadow-md'
                          }`}>
                          {entry.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleViewDetails(entry)}
                            className="hover:scale-110 transition-transform duration-200"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          {entry.status !== 'Posted' && (
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => handlePost(entry.id)}
                              disabled={postingId === entry.id}
                              className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 hover:scale-110 transition-transform duration-200"
                            >
                              {postingId === entry.id ? 'Posting...' : <CheckCircle className="w-4 h-4" />}
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Journal Entry Details Modal */}
        <ModalWithForm isOpen={isModalOpen} onClose={closeModal} title="Journal Entry Details">
          {selectedEntryDetails && (
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">JE ID</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{selectedEntryDetails.id}</p>
                </div>
                <div className="p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Date</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{selectedEntryDetails.date_display || selectedEntryDetails.date}</p>
                </div>
                <div className="p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Account</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{selectedEntryDetails.account}</p>
                </div>
                <div className="p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Reference</p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">{selectedEntryDetails.reference}</p>
                </div>
              </div>

              <div className="p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Description</p>
                <p className="text-gray-700 dark:text-gray-300">{selectedEntryDetails.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-xl border border-blue-200 dark:border-blue-700">
                  <p className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-1">Debit</p>
                  <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">${(Number(selectedEntryDetails.debit) || 0).toFixed(2)}</p>
                </div>
                <div className="p-4 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-xl border border-emerald-200 dark:border-emerald-700">
                  <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300 mb-1">Credit</p>
                  <p className="text-2xl font-bold text-emerald-900 dark:text-emerald-100">${(Number(selectedEntryDetails.credit) || 0).toFixed(2)}</p>
                </div>
              </div>

              <div className="p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Status</p>
                <span className={`px-3 py-1.5 inline-flex text-sm font-bold rounded-full ${selectedEntryDetails.status === 'Posted' ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md' :
                  selectedEntryDetails.status === 'Pending' ? 'bg-gradient-to-r from-yellow-500 to-amber-500 text-white shadow-md' :
                    'bg-gradient-to-r from-gray-400 to-gray-500 text-white shadow-md'
                  }`}>
                  {selectedEntryDetails.status}
                </span>
              </div>

              {selectedEntryDetails.journalType && (
                <div className="p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Journal Type</p>
                  <p className="text-gray-700 dark:text-gray-300">{selectedEntryDetails.journalType}</p>
                </div>
              )}

              {selectedEntryDetails.source_module && (
                <div className="p-4 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-xl border border-indigo-200 dark:border-indigo-700">
                  <h4 className="text-sm font-bold text-indigo-900 dark:text-indigo-100 mb-3">Audit Trail</h4>
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs text-indigo-700 dark:text-indigo-300 mb-1">Source Module</p>
                      <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-100">{selectedEntryDetails.source_module}</p>
                    </div>
                    <div>
                      <p className="text-xs text-indigo-700 dark:text-indigo-300 mb-1">Source Ref ID</p>
                      <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-100">{selectedEntryDetails.source_ref_id}</p>
                    </div>
                  </div>
                </div>
              )}

              {selectedEntryDetails.postedBy && (
                <div className="p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Posted By</p>
                  <p className="text-gray-700 dark:text-gray-300">{selectedEntryDetails.postedBy}</p>
                </div>
              )}

              {selectedEntryDetails.attachment && (
                <div className="p-4 bg-white/50 dark:bg-gray-800/50 rounded-xl">
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Attachment</p>
                  <a
                    href={`/path/to/attachments/${selectedEntryDetails.attachment}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 hover:underline font-medium transition-colors duration-200"
                  >
                    📎 {selectedEntryDetails.attachment}
                  </a>
                </div>
              )}

              <div className="flex justify-end pt-4">
                <Button
                  onClick={closeModal}
                  variant="secondary"
                  className="hover:scale-105 transition-transform duration-200"
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </ModalWithForm>
      </div>
    </div>
  );
};
export default GeneralLedgerPage;