import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import ModalWithForm from '../../../components/ui/modal';
import {
  Banknote, Plus, Search, Filter, CalendarCheck, TrendingUp, ChevronLeft, ChevronRight, BarChart3, Wallet
} from 'lucide-react';
import useBudget from '../hooks/useBudget';
import useFinancialPeriod from '../hooks/useFinancialPeriod';

const periodOptions = [
  { value: 'All', label: 'All Periods' },
  { value: 'Q3 2025', label: 'Q3 2025' },
  { value: 'October 2025', label: 'October 2025' },
  { value: 'FY 2025', label: 'FY 2025' },
];

// Simple ID generator to replace UUID
let nextId = 11;
const getNextId = () => `c-${nextId++}`;

const calculateTotalSpent = (categories = []) => {
  return categories.reduce((total, category) => total + Number(category?.spentAmount ?? 0), 0);
};

const BudgetingPage = () => {
  const { budgets: apiBudgets = [], listQuery, createMutation } = useBudget();
  const budgets = apiBudgets;
  const loading = listQuery.isLoading;
  const [showNewBudgetModal, setShowNewBudgetModal] = useState(false);
  const [newBudgetForm, setNewBudgetForm] = useState({
    name: '',
    period: '',
    totalBudgetedAmount: 0,
    categories: [{ id: getNextId(), name: '', budgetedAmount: 0, spentAmount: 0 }],
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [periodFilter, setPeriodFilter] = useState('All');
  const { periods: availablePeriods = [], isLoading: periodsLoading } = useFinancialPeriod();

  // When creating a new budget use the mutation (persisted via API)

  // Normalize incoming budgets: ensure numeric totals and categories array
  const normalizedBudgets = useMemo(() => {
    return budgets.map(budget => {
      const lines = budget.lines || [];
      const categories = lines.map(l => ({
        id: l.budget_line_id || l.budgetLineId || getNextId(),
        name: l.description || '',
        budgetedAmount: Number(l.amount || 0),
        spentAmount: Number(l.spentAmount ?? 0),
      }));
      const totalBudgetedAmount = Number(budget.totalBudgetedAmount ?? budget.total_amount ?? 0);
      const totalSpentAmount = Number(budget.totalSpentAmount ?? budget.total_spent ?? calculateTotalSpent(categories));
      return { ...budget, categories, totalBudgetedAmount, totalSpentAmount };
    });
  }, [budgets]);

  // Memoized filtered and sorted budgets (using normalized values)
  const filteredBudgets = useMemo(() => {
    let filtered = normalizedBudgets.filter(budget =>
      String(budget.name || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (periodFilter !== 'All') {
      filtered = filtered.filter(budget => budget.period === periodFilter);
    }

    // Sort by total budgeted amount, highest first
    return filtered.sort((a, b) => b.totalBudgetedAmount - a.totalBudgetedAmount);
  }, [normalizedBudgets, searchTerm, periodFilter]);

  // Calculate overall financial summary
  const summary = useMemo(() => {
    const totalBudgets = filteredBudgets.reduce((sum, budget) => sum + budget.totalBudgetedAmount, 0);
    const totalSpent = filteredBudgets.reduce((sum, budget) => sum + budget.totalSpentAmount, 0);
    const totalRemaining = totalBudgets - totalSpent;
    return { totalBudgets, totalSpent, totalRemaining };
  }, [filteredBudgets]);

  // Handlers for the new budget form
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setNewBudgetForm(prev => ({ ...prev, [name]: value }));
  };

  const handleCategoryChange = (id, field, value) => {
    setNewBudgetForm(prev => ({
      ...prev,
      categories: prev.categories.map(cat =>
        cat.id === id ? { ...cat, [field]: value } : cat
      ),
    }));
  };

  const addCategory = () => {
    setNewBudgetForm(prev => ({
      ...prev,
      categories: [...prev.categories, { id: getNextId(), name: '', budgetedAmount: 0, spentAmount: 0 }],
    }));
  };

  const handleSaveBudget = async (e) => {
    e?.preventDefault();
    // Compute totals and map UI categories to backend `lines` shape
    const categories = newBudgetForm.categories || [];
    const totalBudgeted = categories.reduce((s, c) => s + Number(c.budgetedAmount || 0), 0);
    const totalSpent = calculateTotalSpent(categories);
    const lines = categories.map(c => ({
      account_id: null,
      description: c.name || null,
      amount: Number(c.budgetedAmount || 0),
    }));

    const newBudget = {
      name: newBudgetForm.name,
      period: newBudgetForm.period,
      start_date: newBudgetForm.start_date || null,
      end_date: newBudgetForm.end_date || null,
      total_amount: totalBudgeted,
      totalSpentAmount: totalSpent,
      lines,
    };

    // call API to create and await result so we can reliably close modal on success
    try {
      await createMutation.mutateAsync(newBudget);
      setShowNewBudgetModal(false);
      setNewBudgetForm({
        name: '',
        period: '',
        totalBudgetedAmount: 0,
        categories: [{ id: getNextId(), name: '', budgetedAmount: 0, spentAmount: 0 }],
      });
    } catch (err) {
      alert('Failed to create budget: ' + (err?.message || 'Unknown'));
    }
    // A local optimistic notice is not necessary because react-query refreshes list
  };

  // Progress bar component
  const ProgressBar = ({ spent, budgeted }) => {
    const percentage = budgeted > 0 ? (spent / budgeted) * 100 : 0;
    const color = percentage > 100 ? 'bg-red-500' : 'bg-green-500';
    return (
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
        <div
          className={`h-2.5 rounded-full ${color} transition-all duration-500`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        ></div>
        {percentage > 100 && (
            <div className="mt-1 text-xs text-red-500 font-semibold">
                Budget exceeded!
            </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <Banknote className="w-8 h-8 mr-2 text-indigo-600" />
          Budget Management
        </h1>
        <Button onClick={() => setShowNewBudgetModal(true)}>
          <Plus className="w-4 h-4 mr-2" /> Add New Budget
        </Button>
      </div>

      <Card className="p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
          <BarChart3 className="w-5 h-5 mr-2" /> Financial Snapshot
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex flex-col p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <span className="text-sm text-gray-500 dark:text-gray-300">Total Budgeted</span>
            <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(summary.totalBudgets)}
            </span>
          </div>
          <div className="flex flex-col p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <span className="text-sm text-gray-500 dark:text-gray-300">Total Spent</span>
            <span className="text-2xl font-bold text-red-600 dark:text-red-400">
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(summary.totalSpent)}
            </span>
          </div>
          <div className="flex flex-col p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <span className="text-sm text-gray-500 dark:text-gray-300">Remaining</span>
            <span className="text-2xl font-bold text-green-600 dark:text-green-400">
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(summary.totalRemaining)}
            </span>
          </div>
        </div>
      </Card>

      <Card className="p-6 mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-4">
          <Input
            type="text"
            placeholder="Search budgets..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-grow max-w-sm"
            icon={<Search className="h-4 w-4" />}
          />
          <Select
            label="Filter by Period"
            name="periodFilter"
            value={periodFilter}
            onChange={(e) => setPeriodFilter(e.target.value)}
            options={periodOptions}
            className="w-full sm:w-auto"
            icon={<CalendarCheck className="h-4 w-4" />}
          />
        </div>

        {filteredBudgets.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <p className="text-lg">No budgets found matching your criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBudgets.map(budget => (
              <Card key={budget.id} className="p-6 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center mb-2">
                    <Wallet className="w-5 h-5 mr-2 text-indigo-500" />
                    {budget.name}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{budget.period}</p>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Total Budget:
                    </span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(budget.totalBudgetedAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Total Spent:
                    </span>
                    <span className="font-semibold text-red-600 dark:text-red-400">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(budget.totalSpentAmount)}
                    </span>
                  </div>
                  <div className="mb-4">
                    <ProgressBar spent={budget.totalSpentAmount} budgeted={budget.totalBudgetedAmount} />
                  </div>
                </div>
                <div>
                  <details className="text-sm text-gray-600 dark:text-gray-400 cursor-pointer">
                    <summary className="font-medium text-gray-700 dark:text-gray-300 list-none flex items-center">
                      <ChevronRight className="w-4 h-4 mr-2" />
                      View Category Breakdown
                    </summary>
                    <ul className="mt-2 pl-4 space-y-2">
                      {(budget.categories || []).map(category => (
                        <li key={category.id}>
                          <div className="text-sm font-medium">{category.name}</div>
                          <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400">
                            <span>
                              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(category.spentAmount)} spent
                            </span>
                            <span>
                              of {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(category.budgetedAmount)}
                            </span>
                          </div>
                          <ProgressBar spent={category.spentAmount} budgeted={category.budgetedAmount} />
                        </li>
                      ))}
                    </ul>
                  </details>
                </div>
              </Card>
            ))}
          </div>
        )}
      </Card>

      {/* New Budget Modal */}
      <ModalWithForm
        isOpen={showNewBudgetModal}
        onClose={() => setShowNewBudgetModal(false)}
        title="Create New Budget"
        description="Fill in the details to create a new financial budget."
        footer={
          <div className="flex justify-end space-x-2">
            <Button variant="secondary" onClick={() => setShowNewBudgetModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveBudget} disabled={!newBudgetForm.name || !newBudgetForm.period}>
              <Plus className="w-4 h-4 mr-2" /> Save Budget
            </Button>
          </div>
        }
      >
        <form onSubmit={handleSaveBudget} className="space-y-4">
          <Input
            label="Budget Name"
            name="name"
            value={newBudgetForm.name}
            onChange={handleFormChange}
            placeholder="e.g., Annual IT Budget"
            required
          />
          <Select
            label="Period"
            name="period"
            value={newBudgetForm.period}
            onChange={(e) => setNewBudgetForm(prev => ({ ...prev, period: e.target.value }))}
            options={
              [{ value: '', label: 'Select period' }].concat(
                (availablePeriods || []).map(p => ({ value: p.periodName || p.id, label: p.periodName || p.id }))
              )
            }
            className="w-full"
            disabled={periodsLoading}
            required
          />
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mt-6">Budget Categories</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Define spending categories and their allocated amounts.
          </p>
          {newBudgetForm.categories.map((category, index) => (
            <div key={category.id} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4 border rounded-md">
              <Input
                label={`Category Name ${index + 1}`}
                name="name"
                value={category.name}
                onChange={(e) => handleCategoryChange(category.id, 'name', e.target.value)}
                placeholder="e.g., Software"
                required
              />
              <Input
                label="Budgeted Amount"
                name="budgetedAmount"
                type="number"
                value={category.budgetedAmount}
                onChange={(e) => handleCategoryChange(category.id, 'budgetedAmount', Number(e.target.value))}
                min="0"
                step="0.01"
                icon={<Banknote className="w-4 h-4 text-gray-400" />}
                required
              />
              <Input
                label="Spent Amount"
                name="spentAmount"
                type="number"
                value={category.spentAmount}
                onChange={(e) => handleCategoryChange(category.id, 'spentAmount', Number(e.target.value))}
                min="0"
                step="0.01"
                icon={<TrendingUp className="w-4 h-4 text-gray-400" />}
                required
              />
            </div>
          ))}
          <Button type="button" variant="secondary" onClick={addCategory} className="w-full">
            <Plus className="w-4 h-4 mr-2" /> Add Another Category
          </Button>
        </form>
      </ModalWithForm>
    </div>
  );
};

export default BudgetingPage;