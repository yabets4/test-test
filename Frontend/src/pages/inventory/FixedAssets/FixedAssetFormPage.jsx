import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Save, Building2, Calendar, Tag, DollarSign,
  Activity, Layers, FileText, Hash, Wallet
} from 'lucide-react';

import Card from '../../../components/ui/Card';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Button from '../../../components/ui/Button';

import {
  useAsset,
  useAssetLocations,
  useCreateAsset,
  useUpdateAsset,
} from '../hooks/useAssets';
import { useEmployees } from '../../hr/hooks/useEmployees';
import {
  fixedAssetCategories,
  fixedAssetStatuses,
  depreciationMethods,
} from './constants/fixedAssets';

import AssetGeneralFormSection from './Form/AssetGeneralFormSection';
import AssetFinancialFormSection from './Form/AssetFinancialFormSection';
import AssetNotesFormSection from './Form/AssetNotesFormSection';
import AssetFormActions from './Form/AssetFormActions';

const FixedAssetFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    acquisitionDate: '',
    acquisitionValue: '',
    currentValue: '',
    depreciationMethod: '',
    usefulLifeYears: '',
    location: '',
    status: '',
    serialNumber: '',
    assignedTo: '',
    notes: '',
  });

  const [formErrors, setFormErrors] = useState({});
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 🔹 React Query hooks
  const {
    data: locationsResponse,
    isLoading: locationsLoading,
    error: locationsError,
  } = useAssetLocations();

  const {
    data: assetResponse,
    isLoading: assetLoading,
    error: assetError,
  } = useAsset(id, { enabled: isEditMode });

  const createAssetMutation = useCreateAsset();
  const updateAssetMutation = useUpdateAsset();

  const locations = locationsResponse?.data || [];
  const assetData = assetResponse?.data;

  // Employees for "assignedTo" select
  const { data: employeesData, isLoading: employeesLoading } = useEmployees();
  const employees = employeesData?.data ?? employeesData ?? [];
  const employeeOptions = useMemo(() => (
    (employees || []).map(emp => ({
      value: String(emp.id ?? emp.employee_id ?? emp.employeeId ?? emp.name ?? emp.full_name ?? emp.employee_name ?? emp),
      label: emp.name ?? emp.full_name ?? emp.employee_name ?? String(emp)
    }))
  ), [employees]);

  // 🔹 populate form when assetData arrives
  useEffect(() => {
    if (isEditMode && assetData) {
      const mapAssignedToValue = (assigned) => {
        if (!assigned) return '';
        const found = employeeOptions.find(e => e.value === String(assigned) || e.label === String(assigned));
        return found ? found.value : assigned;
      };

      setFormData({
        name: assetData.asset_name ?? '',
        category: assetData.category ?? '',
        acquisitionDate: assetData.acquisition_date ?? '',
        acquisitionValue: assetData.acquisition_value?.toString() ?? '',
        currentValue: assetData.current_value?.toString() ?? '',
        depreciationMethod: assetData.depreciation_method ?? '',
        usefulLifeYears: assetData.useful_life_years?.toString() ?? '',
        location: assetData.location ?? '',
        status: assetData.status ?? '',
        serialNumber: assetData.serial_number ?? '',
        assignedTo: mapAssignedToValue(assetData.assigned_to ?? ''),
        notes: assetData.notes ?? '',
      });
    }
  }, [isEditMode, assetData, employeeOptions]);

  // 🔹 handlers
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) setFormErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validateForm = useCallback(() => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Asset Name is required.';
    if (!formData.category) errors.category = 'Category is required.';
    if (!formData.acquisitionDate) errors.acquisitionDate = 'Acquisition Date is required.';
    if (
      !formData.acquisitionValue ||
      isNaN(Number(formData.acquisitionValue)) ||
      Number(formData.acquisitionValue) <= 0
    ) {
      errors.acquisitionValue = 'Acquisition Value must be a positive number.';
    }
    if (!formData.depreciationMethod)
      errors.depreciationMethod = 'Depreciation Method is required.';
    if (
      !formData.usefulLifeYears ||
      isNaN(Number(formData.usefulLifeYears)) ||
      Number(formData.usefulLifeYears) <= 0
    ) {
      errors.usefulLifeYears = 'Useful Life must be a positive number of years.';
    }
    if (!formData.location) errors.location = 'Location is required.';
    if (!formData.status) errors.status = 'Status is required.';
    if (!formData.serialNumber.trim())
      errors.serialNumber = 'Serial Number is required.';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [formData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    if (!validateForm()) {
      setIsSubmitting(false);
      return;
    }

    const payload = {
      asset_name: formData.name,
      category: formData.category,
      serial_number: formData.serialNumber,
      location: formData.location,
      status: formData.status,
      assigned_to: (() => {
        if (!formData.assignedTo) return '';
        const found = employeeOptions.find(e => String(e.value) === String(formData.assignedTo));
        return found ? found.label : formData.assignedTo;
      })(),
      acquisition_date: formData.acquisitionDate,
      acquisition_value: Number(formData.acquisitionValue),
      current_value:
        Number(formData.currentValue) || Number(formData.acquisitionValue),
      depreciation_method: formData.depreciationMethod,
      useful_life_years: Number(formData.usefulLifeYears),
      notes: formData.notes,
    };

    try {
      if (isEditMode) {
        await updateAssetMutation.mutateAsync({ id, data: payload });
      } else {
        await createAssetMutation.mutateAsync(payload);
      }
      navigate('/inventory/assets');
    } catch (err) {
      setError(err.message || 'Failed to save asset.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => navigate('/inventory/assets');

  if ((isEditMode && assetLoading) || locationsLoading) return (
    <div className="min-h-screen flex justify-center items-center bg-slate-50 dark:bg-slate-900">
      <LoadingSpinner />
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300 pb-20">
      {/* Decorative Background */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-blue-50 to-slate-50 dark:from-slate-800 dark:to-slate-900 pointer-events-none z-0"></div>
      <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-blue-100 dark:bg-blue-900/20 blur-3xl opacity-40 animate-pulse pointer-events-none z-0"></div>
      <div className="absolute top-[20%] -left-[10%] w-[40%] h-[40%] rounded-full bg-indigo-100 dark:bg-indigo-900/20 blur-3xl opacity-40 animate-pulse pointer-events-none z-0" style={{ animationDelay: '2s' }}></div>

      <main className="relative z-10 container mx-auto px-4 sm:px-6 py-8 max-w-5xl">
        <header className="mb-8 animate-fade-in-down">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <motion.h1
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white"
              >
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
                  {isEditMode ? 'Edit Asset' : 'Register New Asset'}
                </span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="text-slate-500 dark:text-slate-400 mt-2 text-lg"
              >
                {isEditMode ? `Updating details for: ${assetData?.asset_name || formData.name}` : 'Enter details to track a new fixed asset.'}
              </motion.p>
            </div>
            <Link to="/inventory/assets">
              <Button variant="secondary" className="bg-white/80 dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-800 backdrop-blur border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow text-slate-700 dark:text-slate-300 rounded-xl px-5 py-2.5 transition-all">
                <div className="flex items-center gap-2">
                  <ArrowLeft size={18} />
                  <span>Cancel</span>
                </div>
              </Button>
            </Link>
          </div>
        </header>

        {(assetError || locationsError) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 px-6 py-4 rounded-2xl mb-8 shadow-sm"
          >
            <p className="font-semibold">Error loading data:</p>
            <p>{assetError?.message || locationsError?.message || 'Unknown error occured.'}</p>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/40 dark:border-slate-700 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 rounded-3xl overflow-hidden p-6 sm:p-10"
        >
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* General Info */}
            <section>
              <div className="flex items-center gap-2 mb-6 pb-2 border-b border-slate-200 dark:border-slate-700">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
                  <Layers size={20} />
                </div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">General Information</h2>
              </div>
              <AssetGeneralFormSection
                formData={formData}
                formErrors={formErrors}
                handleChange={handleChange}
                isSubmitting={isSubmitting}
                fixedAssetCategories={fixedAssetCategories}
                fixedAssetStatuses={fixedAssetStatuses}
                locations={locations}
                employeeOptions={employeeOptions}
              />
            </section>

            {/* Financial Info */}
            <section>
              <div className="flex items-center gap-2 mb-6 pb-2 border-b border-slate-200 dark:border-slate-700">
                <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg">
                  <Wallet size={20} />
                </div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">Financial Details</h2>
              </div>
              <AssetFinancialFormSection
                formData={formData}
                formErrors={formErrors}
                handleChange={handleChange}
                isSubmitting={isSubmitting}
                depreciationMethods={depreciationMethods}
              />
            </section>

            {/* Notes */}
            <section>
              <div className="flex items-center gap-2 mb-6 pb-2 border-b border-slate-200 dark:border-slate-700">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg">
                  <FileText size={20} />
                </div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">Additional Notes</h2>
              </div>
              <AssetNotesFormSection
                formData={formData}
                handleChange={handleChange}
                isSubmitting={isSubmitting}
              />
            </section>

            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-xl text-center font-medium border border-red-100 dark:border-red-800"
              >
                {error}
              </motion.div>
            )}

            <div className="pt-6 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-4">
              <Button
                type="button"
                variant="secondary"
                onClick={handleCancel}
                className="px-6 py-2.5 rounded-xl border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={isSubmitting}
                className="px-8 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-blue-500/25 transition-all"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <LoadingSpinner size="sm" className="text-white" />
                    Saving...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Save size={18} />
                    {isEditMode ? 'Update Asset' : 'Create Asset'}
                  </span>
                )}
              </Button>
            </div>
          </form>
        </motion.div>
      </main>
    </div>
  );
};

export default FixedAssetFormPage;