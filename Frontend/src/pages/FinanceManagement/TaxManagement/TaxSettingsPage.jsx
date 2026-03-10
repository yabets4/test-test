import { useState, useCallback, useMemo } from 'react';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import ModalWithForm from '../../../components/ui/modal';
import Select from '../../../components/ui/Select';
import {
  Percent, PlusCircle, Edit, Trash2, ToggleRight, ToggleLeft, CheckCircle, XCircle
} from 'lucide-react';
import { format } from 'date-fns';
import useTax from '../hooks/useTax';

// --- INLINE MOCK DATA ---
const initialTaxRules = [
  {
    id: 'tax-1',
    name: 'Sales Tax - US (CA)',
    rate: 8.25,
    regions: 'United States - California',
    effectiveDate: '2025-01-01',
    status: 'Active',
  },
  {
    id: 'tax-2',
    name: 'VAT - Germany (Standard)',
    rate: 19.0,
    regions: 'Germany',
    effectiveDate: '2025-01-01',
    status: 'Active',
  },
  {
    id: 'tax-3',
    name: 'GST - Canada (ON)',
    rate: 13.0,
    regions: 'Canada - Ontario',
    effectiveDate: '2024-01-01',
    status: 'Inactive',
  },
];

const statusOptions = [
  { value: 'Active', label: 'Active' },
  { value: 'Inactive', label: 'Inactive' },
];
// --- END INLINE MOCK DATA ---

const TaxSettingsPage = () => {
  const { settingsQuery, upsertSettings } = useTax();
  const serverSettings = settingsQuery.data || { rates: [], exemptions: 0 };
  const [taxRules, setTaxRules] = useState(() => (serverSettings.rates || []).map((r, i) => ({ id: `r-${i}`, ...r })));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentRule, setCurrentRule] = useState(null);
  const [formData, setFormData] = useState({ name: '', rate: '', regions: '', effectiveDate: '', status: 'Active' });

  const handleOpenModal = (rule = null) => {
    setCurrentRule(rule);
    if (rule) {
      setFormData({
        name: rule.name,
        rate: rule.rate,
        regions: rule.regions,
        effectiveDate: rule.effectiveDate,
        status: rule.status,
      });
    } else {
      setFormData({
        name: '',
        rate: '',
        regions: '',
        effectiveDate: format(new Date(), 'yyyy-MM-dd'),
        status: 'Active',
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setCurrentRule(null);
    setFormData({
      name: '',
      rate: '',
      regions: '',
      effectiveDate: '',
      status: 'Active',
    });
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = useCallback((e) => {
    e.preventDefault();
    if (currentRule) {
      // Edit existing rule
      setTaxRules(prev => prev.map(rule => rule.id === currentRule.id ? { ...rule, ...formData, rate: parseFloat(formData.rate) } : rule));
    } else {
      // Add new rule
      const newRule = {
        id: `tax-${Date.now()}`,
        ...formData,
        rate: parseFloat(formData.rate),
      };
      setTaxRules(prev => [...prev, newRule]);
    }
    handleCloseModal();
  }, [currentRule, formData]);

  const toggleStatus = useCallback((id) => {
    setTaxRules(prev => prev.map(rule =>
      rule.id === id
        ? { ...rule, status: rule.status === 'Active' ? 'Inactive' : 'Active' }
        : rule
    ));
  }, []);

  const handleSaveSettings = useCallback(async () => {
    const payload = { rates: taxRules.map(r => ({ name: r.name, rate: r.rate, regions: r.regions })), exemptions: serverSettings.exemptions || 0 };
    upsertSettings.mutate(payload);
  }, [taxRules, serverSettings.exemptions, upsertSettings]);

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <Percent className="w-8 h-8 mr-2 text-yellow-600" />
          Tax Settings
        </h1>
        <Button onClick={() => handleOpenModal()}>
          <PlusCircle className="w-4 h-4 mr-2" />
          Add New Tax Rule
        </Button>
      </div>

      <Card className="p-6">
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">
          Configured Tax Rules
        </h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Tax Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Rate (%)
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Regions
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Effective Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {taxRules.map((rule) => (
                <tr key={rule.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                    {rule.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                    {rule.rate}%
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                    {rule.regions}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                    {format(new Date(rule.effectiveDate), 'MMM d, yyyy')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      rule.status === 'Active'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                        : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                    }`}>
                      {rule.status === 'Active' ? <CheckCircle className="w-3 h-3 mr-1" /> : <XCircle className="w-3 h-3 mr-1" />}
                      {rule.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <Button variant="secondary" size="sm" onClick={() => handleOpenModal(rule)}>
                        <Edit className="w-4 h-4 text-blue-500" />
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => toggleStatus(rule.id)}>
                        {rule.status === 'Active' ? (
                          <ToggleLeft className="w-4 h-4 text-red-500" />
                        ) : (
                          <ToggleRight className="w-4 h-4 text-green-500" />
                        )}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex justify-end">
          <Button onClick={handleSaveSettings} disabled={upsertSettings.isLoading}>
            {upsertSettings.isLoading ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </Card>

      {/* Add/Edit Modal */}
      <ModalWithForm isOpen={isModalOpen} onClose={handleCloseModal} title={currentRule ? "Edit Tax Rule" : "Add New Tax Rule"}>
        <form onSubmit={handleSave}>
          <div className="space-y-4">
            <Input
              label="Tax Name"
              name="name"
              value={formData.name}
              onChange={handleFormChange}
              placeholder="e.g., Sales Tax (NY)"
              required
            />
            <Input
              label="Tax Rate (%)"
              name="rate"
              type="number"
              value={formData.rate}
              onChange={handleFormChange}
              step="0.01"
              min="0"
              required
            />
            <Input
              label="Applicable Regions"
              name="regions"
              value={formData.regions}
              onChange={handleFormChange}
              placeholder="e.g., United States - New York"
              required
            />
            <Input
              label="Effective Date"
              name="effectiveDate"
              type="date"
              value={formData.effectiveDate}
              onChange={handleFormChange}
              required
            />
            <Select
              label="Status"
              name="status"
              value={formData.status}
              onChange={handleFormChange}
              options={statusOptions}
            />
          </div>
          <div className="mt-6 flex justify-end space-x-2">
            <Button type="button" variant="secondary" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button type="submit">
              {currentRule ? 'Save Changes' : 'Add Rule'}
            </Button>
          </div>
        </form>
      </ModalWithForm>
    </div>
  );
};

export default TaxSettingsPage;