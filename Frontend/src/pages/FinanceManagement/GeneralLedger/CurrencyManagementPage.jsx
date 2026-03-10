import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  Landmark, Plus, Search, Edit, Trash2, DollarSign, Info, CheckCircle, Currency, XCircle, X
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import useCurrency from '../hooks/useCurrency';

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
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Container */}
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
        {/* Header */}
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

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {children}
        </div>
      </div>
    </div>
  );
};

const CurrencyManagementPage = () => {
  const { listQuery, currencies: apiCurrencies, createMutation, updateMutation, deleteMutation, fetchById, addRateMutation, deleteRateMutation } = useCurrency();
  const [loading, setLoading] = useState(false);
  const [currencies, setCurrencies] = useState([]);
  const [filters, setFilters] = useState({ searchTerm: '' });
  const [showAddEditModal, setShowAddEditModal] = useState(false);
  const [editingCurrency, setEditingCurrency] = useState(null); // Null for add, object for edit
  const [showExchangeRateModal, setShowExchangeRateModal] = useState(false);
  const [selectedCurrencyForRates, setSelectedCurrencyForRates] = useState(null);
  const [newExchangeRate, setNewExchangeRate] = useState({ date: format(new Date(), 'yyyy-MM-dd'), rate: '', toCurrency: 'USD' });
  const [exchangeRateError, setExchangeRateError] = useState('');

  // Form state for Add/Edit Currency
  const [currencyForm, setCurrencyForm] = useState({
    code: '',
    name: '',
    symbol: '',
    isBaseCurrency: false,
    decimalPlaces: 2,
  });
  const [formErrors, setFormErrors] = useState({});

  // Sync currencies from API
  useEffect(() => {
    setLoading(!!listQuery.isLoading);
    const data = Array.isArray(apiCurrencies) ? apiCurrencies : [];
    // Normalize server (snake_case) fields to camelCase expected by the UI
    const normalized = data.map((c) => {
      const exchangeRatesRaw = c.exchangeRates || c.exchange_rates || [];
      const exchangeRates = Array.isArray(exchangeRatesRaw)
        ? exchangeRatesRaw.map(r => ({
          id: r.id,
          date: r.rate_date || r.date,
          rate: (r.rate !== undefined && r.rate !== null) ? Number(r.rate) : null,
          toCurrency: r.to_currency || r.toCurrency,
          createdAt: r.created_at || r.createdAt,
        }))
        : [];

      return {
        id: c.id,
        code: c.code,
        name: c.name,
        symbol: c.symbol,
        isBaseCurrency: c.is_base_currency ?? c.isBaseCurrency ?? false,
        decimalPlaces: (c.decimal_places ?? c.decimalPlaces) != null ? Number(c.decimal_places ?? c.decimalPlaces) : 2,
        lastUpdated: c.last_updated || c.lastUpdated || null,
        updatedBy: c.updated_by || c.updatedBy || null,
        exchangeRates,
        // keep raw for debugging if needed
        __raw: c,
      };
    });
    setCurrencies(normalized);
  }, [listQuery.isLoading, apiCurrencies]);

  const handleFilterChange = useCallback((e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  }, []);

  const filteredCurrencies = useMemo(() => {
    const searchTermLower = filters.searchTerm.toLowerCase();
    return currencies.filter(currency =>
      currency.code.toLowerCase().includes(searchTermLower) ||
      currency.name.toLowerCase().includes(searchTermLower) ||
      currency.symbol.toLowerCase().includes(searchTermLower)
    );
  }, [currencies, filters.searchTerm]);

  // --- Add/Edit Currency Logic ---
  const handleAddCurrencyClick = useCallback(() => {
    setEditingCurrency(null);
    setCurrencyForm({ code: '', name: '', symbol: '', isBaseCurrency: false, decimalPlaces: 2 });
    setFormErrors({});
    setShowAddEditModal(true);
  }, []);

  const handleEditCurrencyClick = useCallback((currency) => {
    setEditingCurrency(currency);
    setCurrencyForm({ ...currency }); // Populate form with existing data
    setFormErrors({});
    setShowAddEditModal(true);
  }, []);

  const handleCurrencyFormChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setCurrencyForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (name === 'decimalPlaces' ? parseInt(value, 10) : value),
    }));
  }, []);

  const validateCurrencyForm = useCallback(() => {
    const errors = {};
    if (!currencyForm.code) errors.code = 'Currency Code is required.';
    if (!currencyForm.name) errors.name = 'Currency Name is required.';
    if (!currencyForm.symbol) errors.symbol = 'Currency Symbol is required.';
    if (currencyForm.decimalPlaces === '' || isNaN(currencyForm.decimalPlaces) || currencyForm.decimalPlaces < 0) {
      errors.decimalPlaces = 'Decimal Places must be a non-negative number.';
    }

    // Check for duplicate code if adding new currency
    if (!editingCurrency && currencies.some(c => c.code.toLowerCase() === currencyForm.code.toLowerCase())) {
      errors.code = 'Currency code already exists.';
    }
    // Check for duplicate code if editing and changed to existing code
    if (editingCurrency && currencyForm.code.toLowerCase() !== editingCurrency.code.toLowerCase() &&
      currencies.some(c => c.code.toLowerCase() === currencyForm.code.toLowerCase())) {
      errors.code = 'Currency code already exists.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [currencyForm, currencies, editingCurrency]);


  const handleSaveCurrency = useCallback(async () => {
    if (!validateCurrencyForm()) return;

    const payload = {
      code: (currencyForm.code || '').toUpperCase(),
      name: currencyForm.name || null,
      symbol: currencyForm.symbol || null,
      is_base_currency: !!currencyForm.isBaseCurrency,
      decimal_places: Number(currencyForm.decimalPlaces) || 2,
    };

    try {
      // If we're setting this currency as the base, ensure any existing base is unset first
      if (payload.isBaseCurrency) {
        const currentBase = currencies.find(c => c.isBaseCurrency);
        if (currentBase && currentBase.id !== (editingCurrency && editingCurrency.id)) {
          try {
            await updateMutation.mutateAsync({
              id: currentBase.id,
              payload: {
                code: currentBase.code,
                name: currentBase.name,
                symbol: currentBase.symbol,
                is_base_currency: false,
                decimal_places: Number(currentBase.decimalPlaces) || 2,
              }
            });
          } catch (err) {
            console.warn('[CurrencyManagement] failed to unset existing base currency', err);
          }
        }
      }

      if (editingCurrency) {
        await updateMutation.mutateAsync({ id: editingCurrency.id, payload });
        alert(`Currency ${payload.code} updated successfully.`);
      } else {
        await createMutation.mutateAsync(payload);
        alert(`Currency ${payload.code} added successfully.`);
      }
      setShowAddEditModal(false);
    } catch (err) {
      console.error('[CurrencyManagement] save error', err);
      alert('Error saving currency. See console for details.');
    }
  }, [currencyForm, editingCurrency, validateCurrencyForm, createMutation, updateMutation, currencies]);

  // --- Delete Currency Logic ---
  const handleDeleteCurrency = useCallback(async (currencyId) => {
    if (!window.confirm('Are you sure you want to delete this currency? This action cannot be undone.')) return;
    try {
      await deleteMutation.mutateAsync(currencyId);
      alert(`Currency ${currencyId} deleted.`);
    } catch (err) {
      console.error('[CurrencyManagement] delete error', err);
      alert('Error deleting currency. See console for details.');
    }
  }, [deleteMutation]);

  // --- Exchange Rate Management Logic ---
  const handleManageRatesClick = useCallback(async (currency) => {
    setExchangeRateError('');
    setNewExchangeRate({ date: format(new Date(), 'yyyy-MM-dd'), rate: '', toCurrency: 'USD' });
    if (!currency || !currency.id) {
      setSelectedCurrencyForRates(null);
      setShowExchangeRateModal(true);
      return;
    }

    try {
      // Fetch the single currency with exchange rates from API
      const fresh = await fetchById(currency.id);
      if (fresh) {
        const exchangeRatesRaw = fresh.exchangeRates || fresh.exchange_rates || [];
        const exchangeRates = Array.isArray(exchangeRatesRaw)
          ? exchangeRatesRaw.map(r => ({ id: r.id, date: r.rate_date || r.date, rate: (r.rate !== undefined && r.rate !== null) ? Number(r.rate) : null, toCurrency: r.to_currency || r.toCurrency, createdAt: r.created_at || r.createdAt }))
          : [];

        const normalized = {
          id: fresh.id,
          code: fresh.code,
          name: fresh.name,
          symbol: fresh.symbol,
          isBaseCurrency: fresh.is_base_currency ?? fresh.isBaseCurrency ?? false,
          decimalPlaces: (fresh.decimal_places ?? fresh.decimalPlaces) != null ? Number(fresh.decimal_places ?? fresh.decimalPlaces) : 2,
          lastUpdated: fresh.last_updated || fresh.lastUpdated || null,
          updatedBy: fresh.updated_by || fresh.updatedBy || null,
          exchangeRates,
          __raw: fresh,
        };

        setSelectedCurrencyForRates(normalized);
        setCurrencies(prev => prev.map(c => c.id === normalized.id ? normalized : c));
      } else {
        // fallback to provided currency object
        setSelectedCurrencyForRates(currency);
      }
    } catch (err) {
      console.error('[CurrencyManagement] fetch currency for rates error', err);
      setSelectedCurrencyForRates(currency);
    }
    setShowExchangeRateModal(true);
  }, [fetchById]);

  const handleNewRateChange = useCallback((e) => {
    const { name, value } = e.target;
    setNewExchangeRate(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleAddExchangeRate = useCallback(async () => {
    if (!selectedCurrencyForRates) return;

    const rateValue = parseFloat(newExchangeRate.rate);
    if (isNaN(rateValue) || rateValue <= 0) {
      setExchangeRateError('Exchange Rate must be a positive number.');
      return;
    }

    const payload = {
      date: newExchangeRate.date,
      rate: rateValue,
      toCurrency: newExchangeRate.toCurrency,
    };

    try {
      await addRateMutation.mutateAsync({ id: selectedCurrencyForRates.id, payload });
      // Refresh the single currency from API so UI shows the saved rate
      const fresh = await fetchById(selectedCurrencyForRates.id);
      if (fresh) {
        // Normalize server response similar to list normalization
        const exchangeRatesRaw = fresh.exchangeRates || fresh.exchange_rates || [];
        const exchangeRates = Array.isArray(exchangeRatesRaw)
          ? exchangeRatesRaw.map(r => ({ id: r.id, date: r.rate_date || r.date, rate: (r.rate !== undefined && r.rate !== null) ? Number(r.rate) : null, toCurrency: r.to_currency || r.toCurrency, createdAt: r.created_at || r.createdAt }))
          : [];

        const normalized = {
          id: fresh.id,
          code: fresh.code,
          name: fresh.name,
          symbol: fresh.symbol,
          isBaseCurrency: fresh.is_base_currency ?? fresh.isBaseCurrency ?? false,
          decimalPlaces: (fresh.decimal_places ?? fresh.decimalPlaces) != null ? Number(fresh.decimal_places ?? fresh.decimalPlaces) : 2,
          lastUpdated: fresh.last_updated || fresh.lastUpdated || null,
          updatedBy: fresh.updated_by || fresh.updatedBy || null,
          exchangeRates,
          __raw: fresh,
        };

        setSelectedCurrencyForRates(normalized);
        setCurrencies(prev => prev.map(c => c.id === normalized.id ? normalized : c));
      }

      setNewExchangeRate({ date: format(new Date(), 'yyyy-MM-dd'), rate: '', toCurrency: 'USD' });
      setExchangeRateError('');
      alert(`Exchange rate for ${selectedCurrencyForRates.code} added.`);
    } catch (err) {
      console.error('[CurrencyManagement] add rate error', err);
      alert('Error adding exchange rate. See console for details.');
    }
  }, [selectedCurrencyForRates, newExchangeRate, addRateMutation, fetchById]);

  const handleDeleteExchangeRate = useCallback(async (rateId) => {
    if (!selectedCurrencyForRates) return;
    if (!window.confirm('Are you sure you want to delete this exchange rate?')) return;
    try {
      await deleteRateMutation.mutateAsync({ id: selectedCurrencyForRates.id, rateId });
      // Refresh currency
      const fresh = await fetchById(selectedCurrencyForRates.id);
      if (fresh) {
        const exchangeRatesRaw = fresh.exchangeRates || fresh.exchange_rates || [];
        const exchangeRates = Array.isArray(exchangeRatesRaw)
          ? exchangeRatesRaw.map(r => ({ id: r.id, date: r.rate_date || r.date, rate: (r.rate !== undefined && r.rate !== null) ? Number(r.rate) : null, toCurrency: r.to_currency || r.toCurrency, createdAt: r.created_at || r.createdAt }))
          : [];

        const normalized = {
          id: fresh.id,
          code: fresh.code,
          name: fresh.name,
          symbol: fresh.symbol,
          isBaseCurrency: fresh.is_base_currency ?? fresh.isBaseCurrency ?? false,
          decimalPlaces: (fresh.decimal_places ?? fresh.decimalPlaces) != null ? Number(fresh.decimal_places ?? fresh.decimalPlaces) : 2,
          lastUpdated: fresh.last_updated || fresh.lastUpdated || null,
          updatedBy: fresh.updated_by || fresh.updatedBy || null,
          exchangeRates,
          __raw: fresh,
        };

        setSelectedCurrencyForRates(normalized);
        setCurrencies(prev => prev.map(c => c.id === normalized.id ? normalized : c));
      }
      alert('Exchange rate deleted.');
    } catch (err) {
      console.error('[CurrencyManagement] delete rate error', err);
      alert('Error deleting exchange rate. See console for details.');
    }
  }, [selectedCurrencyForRates, deleteRateMutation, fetchById]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-slate-900 dark:to-indigo-950">
        <LoadingSpinner />
      </div>
    );
  }

  const baseCurrency = currencies.find(c => c.isBaseCurrency);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-slate-900 dark:to-indigo-950">
      <div className="container mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg">
                <Landmark className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
                  Currency Management
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Manage currencies and exchange rates</p>
              </div>
            </div>
            <Button
              onClick={handleAddCurrencyClick}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              <Plus className="w-4 h-4 mr-2" /> Add New Currency
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="mb-8">
          <Input
            label="Search Currencies"
            name="searchTerm"
            type="text"
            value={filters.searchTerm}
            onChange={handleFilterChange}
            placeholder="Search by code, name, or symbol"
            icon={<Search className="w-4 h-4" />}
            className="max-w-md"
          />
        </div>

        {/* Currency Overview */}
        <div className="mb-8 backdrop-blur-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 dark:from-indigo-500/20 dark:to-purple-500/20 rounded-2xl shadow-xl border border-indigo-200/50 dark:border-indigo-700/50 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl">
                <Info className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Base Currency</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {baseCurrency ? `${baseCurrency.name} (${baseCurrency.code})` : 'None Set'}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Currencies</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">{currencies.length}</p>
            </div>
          </div>
        </div>

        {/* Currencies Table */}
        <div className="backdrop-blur-xl bg-white/70 dark:bg-gray-800/70 rounded-2xl shadow-xl border border-white/20 dark:border-gray-700/50 overflow-hidden">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg mr-3">
                <Currency className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Defined Currencies</h2>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Code
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Symbol
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Base Currency
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Decimals
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Last Updated
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white/50 dark:bg-gray-800/50 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredCurrencies.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <Currency className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
                        <p className="text-lg font-medium text-gray-500 dark:text-gray-400">No currencies found</p>
                        <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Try adjusting your search</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredCurrencies.map((currency) => (
                    <tr key={currency.id} className="hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20 transition-colors duration-200">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 dark:text-gray-100">
                        {currency.code}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-700 dark:text-gray-300">
                        {currency.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                        {currency.symbol}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        {currency.isBaseCurrency ? (
                          <CheckCircle className="w-5 h-5 text-emerald-500 mx-auto" />
                        ) : (
                          <XCircle className="w-5 h-5 text-gray-400 mx-auto" />
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300 text-center">
                        {currency.decimalPlaces}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                        {(currency && currency.lastUpdated)
                          ? `${format(parseISO(String(currency.lastUpdated)), 'MMM dd, yyyy HH:mm')} by ${currency.updatedBy || 'System'}`
                          : 'Not available'
                        }
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex justify-center space-x-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleManageRatesClick(currency)}
                            title={`Manage Exchange Rates for ${currency.code}`}
                            className="hover:scale-110 transition-transform duration-200"
                          >
                            <DollarSign className="w-4 h-4 mr-1" /> Rates
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleEditCurrencyClick(currency)}
                            title={`Edit ${currency.code}`}
                            className="hover:scale-110 transition-transform duration-200"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteCurrency(currency.id)}
                            disabled={currency.isBaseCurrency}
                            title={currency.isBaseCurrency ? "Cannot delete base currency" : `Delete ${currency.code}`}
                            className="hover:scale-110 transition-transform duration-200"
                          >
                            <Trash2 className="w-4 h-4" />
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

        {/* --- Add/Edit Currency Modal --- */}
        <Modal
          isOpen={showAddEditModal}
          onClose={() => setShowAddEditModal(false)}
          title={editingCurrency ? `Edit Currency: ${editingCurrency.code}` : 'Add New Currency'}
        >
          <div className="space-y-4">
            <Input
              label="Currency Code (e.g., USD, EUR)"
              name="code"
              value={currencyForm.code}
              onChange={handleCurrencyFormChange}
              placeholder="e.g., USD"
              error={formErrors.code}
              disabled={!!editingCurrency} // Disable code edit for existing currencies
            />
            <Input
              label="Currency Name"
              name="name"
              value={currencyForm.name}
              onChange={handleCurrencyFormChange}
              placeholder="e.g., United States Dollar"
              error={formErrors.name}
            />
            <Input
              label="Currency Symbol"
              name="symbol"
              value={currencyForm.symbol}
              onChange={handleCurrencyFormChange}
              placeholder="e.g., $, €, £"
              error={formErrors.symbol}
            />
            <Input
              label="Decimal Places"
              name="decimalPlaces"
              type="number"
              value={currencyForm.decimalPlaces}
              onChange={handleCurrencyFormChange}
              min="0"
              max="4"
              error={formErrors.decimalPlaces}
            />
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isBaseCurrency"
                name="isBaseCurrency"
                checked={currencyForm.isBaseCurrency}
                onChange={handleCurrencyFormChange}
                className="form-checkbox h-5 w-5 text-indigo-600 rounded"
                disabled={!!editingCurrency && editingCurrency.isBaseCurrency} // Disable if already base currency
              />
              <label htmlFor="isBaseCurrency" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Set as Base Currency
              </label>
              {currencyForm.isBaseCurrency && (
                <span className="text-xs text-indigo-500">(Only one currency can be the base currency)</span>
              )}
              {!!editingCurrency && editingCurrency.isBaseCurrency && (
                <span className="text-xs text-gray-500">(Base currency cannot be unchecked from here. Set another as base instead.)</span>
              )}
            </div>
          </div>
          <div className="mt-6 flex justify-end space-x-3">
            <Button variant="secondary" onClick={() => setShowAddEditModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveCurrency}>
              Save Currency
            </Button>
          </div>
        </Modal>

        {/* --- Exchange Rate Management Modal --- */}
        <Modal
          isOpen={showExchangeRateModal}
          onClose={() => setShowExchangeRateModal(false)}
          title={`Manage Exchange Rates for ${selectedCurrencyForRates?.name} (${selectedCurrencyForRates?.code})`}
        >
          <div className="space-y-6">
            {/* Add New Rate Form */}
            <Card className="p-4 bg-gray-50 dark:bg-gray-700">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3 flex items-center">
                <Plus className="w-5 h-5 mr-2" /> Add New Exchange Rate (to {baseCurrency?.code || 'Base'})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input
                  label="Rate Date"
                  name="date"
                  type="date"
                  value={newExchangeRate.date}
                  onChange={handleNewRateChange}
                />
                <Input
                  label={`Rate (1 ${selectedCurrencyForRates?.code} = X ${baseCurrency?.code || 'Base'})`}
                  name="rate"
                  type="number"
                  step="0.0001"
                  value={newExchangeRate.rate}
                  onChange={handleNewRateChange}
                  error={exchangeRateError}
                />
                <Button onClick={handleAddExchangeRate} className="self-end mt-2 md:mt-0">
                  Add Rate
                </Button>
              </div>
            </Card>

            {/* Existing Rates List */}
            <div className="max-h-60 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-md">
              {selectedCurrencyForRates?.exchangeRates.length === 0 ? (
                <p className="p-4 text-center text-gray-500 dark:text-gray-400">
                  No exchange rates defined for this currency.
                </p>
              ) : (
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700 sticky top-0">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Rate (to {baseCurrency?.code || 'Base'})
                      </th>
                      <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {selectedCurrencyForRates?.exchangeRates
                      .map((rate) => (
                        <tr key={rate.id}>
                          <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                            {format(parseISO(rate.date), 'MMM dd, yyyy')}
                          </td>
                          <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                            1 {selectedCurrencyForRates.code} = {(() => {
                              const rn = Number(rate.rate);
                              return Number.isFinite(rn) ? rn.toFixed(4) : (rate.rate != null ? String(rate.rate) : '-')
                            })()} {baseCurrency?.code || 'Base'}
                          </td>
                          <td className="px-4 py-2 whitespace-nowrap text-center text-sm font-medium">
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeleteExchangeRate(rate.id)}
                              title="Delete Rate"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <Button variant="secondary" onClick={() => setShowExchangeRateModal(false)}>
              Close
            </Button>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default CurrencyManagementPage;