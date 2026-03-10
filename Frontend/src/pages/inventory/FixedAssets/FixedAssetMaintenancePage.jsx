import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Wrench, Calendar, Tag, DollarSign,
  FileText, PlusCircle, User, ListChecks, History, AlertCircle
} from 'lucide-react';

import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import { Textarea } from '../../../components/ui/Textarea';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Table from '../../../components/ui/Table';

import { useAsset } from '../hooks/useAssets';
import { useMaintenanceRecords, useCreateMaintenance } from '../hooks/useMaintenance';

// Maintenance types array
const maintenanceTypes = [
  { value: '', label: 'Select Type', disabled: true },
  { value: 'Preventive', label: 'Preventive Maintenance' },
  { value: 'Corrective', label: 'Corrective Maintenance' },
  { value: 'Inspection', label: 'Inspection' },
  { value: 'Calibration', label: 'Calibration' },
  { value: 'Repair', label: 'Repair' },
  { value: 'Upgrade', label: 'Upgrade' },
  { value: 'Other', label: 'Other' },
];

const FixedAssetMaintenancePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [asset, setAsset] = useState(null);
  const [maintenanceRecords, setMaintenanceRecords] = useState([]);
  const [newRecordFormData, setNewRecordFormData] = useState({
    date: '',
    type: '',
    description: '',
    cost: '',
    performedBy: '',
    notes: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [error, setError] = useState(null);

  const { data: assetResp, isLoading: loadingAssetApi, error: assetApiError } = useAsset(id);
  const { data: maintenanceResp, isLoading: loadingRecords, error: maintenanceError } = useMaintenanceRecords('fixed_asset', id, { enabled: !!id });
  const createMaintenance = useCreateMaintenance();

  // Map API response to the local `asset` shape
  useEffect(() => {
    setError(null);
    if (!loadingAssetApi) {
      if (assetApiError) {
        console.warn('API error fetching asset:', assetApiError);
        setError('Failed to load fixed asset details from API.');
      }

      const resp = assetResp && (assetResp.data || assetResp);
      if (resp) {
        const source = Array.isArray(resp) ? resp.find(a => (a.asset_id || a.id) === id) : resp;
        if (source) {
          const mapped = {
            id: source.asset_id || source.id,
            name: source.asset_name || source.name,
            category: source.category,
            status: source.status || 'In Use',
          };
          setAsset(mapped);
          return;
        }
      }
      setAsset(null);
      if (!assetApiError) setError('Fixed asset not found.');
    }
  }, [assetResp, loadingAssetApi, assetApiError, id]);

  // Synchronize hook data into local state
  useEffect(() => {
    if (!loadingRecords) {
      if (maintenanceError) {
        console.warn('Error loading maintenance records:', maintenanceError);
        setError('Failed to load maintenance records from API.');
      }
      const rows = maintenanceResp && (maintenanceResp.data || maintenanceResp);
      if (Array.isArray(rows)) setMaintenanceRecords(rows);
      else setMaintenanceRecords([]);
    }
  }, [maintenanceResp, loadingRecords, maintenanceError]);

  const handleNewRecordChange = (e) => {
    const { name, value } = e.target;
    setNewRecordFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name]) setFormErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validateNewRecordForm = useCallback(() => {
    const errors = {};
    if (!newRecordFormData.date) errors.date = 'Date is required.';
    if (!newRecordFormData.type) errors.type = 'Maintenance Type is required.';
    if (!newRecordFormData.description.trim()) errors.description = 'Description is required.';

    const recordDate = new Date(newRecordFormData.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (recordDate > today) errors.date = 'Date cannot be in the future.';
    if (newRecordFormData.cost && (isNaN(Number(newRecordFormData.cost)) || Number(newRecordFormData.cost) < 0)) {
      errors.cost = 'Cost must be a non-negative number.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [newRecordFormData]);

  const handleNewRecordSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!validateNewRecordForm()) return;

    try {
      await createMaintenance.mutateAsync({
        relatedType: 'fixed_asset',
        relatedId: id,
        type: newRecordFormData.type,
        date: newRecordFormData.date,
        description: newRecordFormData.description.trim(),
        cost: newRecordFormData.cost ? Number(newRecordFormData.cost) : 0,
        performedBy: newRecordFormData.performedBy.trim() || null,
        notes: newRecordFormData.notes.trim() || null,
      });

      setNewRecordFormData({ date: '', type: '', description: '', cost: '', performedBy: '', notes: '' });
    } catch (err) {
      setError(`Failed to add maintenance record. ${err.message || 'Please try again.'}`);
      console.error('Maintenance record submission error:', err);
    }
  };

  const isSubmitting = createMaintenance.isLoading;

  if (loadingAssetApi) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-slate-50 dark:bg-slate-900">
        <LoadingSpinner />
      </div>
    );
  }

  if (error && !asset) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-900 text-red-600 dark:text-red-400">
        <p className="mb-4 text-lg font-semibold">{error}</p>
        <Link to="/inventory/assets">
          <Button variant="secondary">Back to Assets List</Button>
        </Link>
      </div>
    );
  }

  if (!asset) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300 pb-20">
      {/* Decorative Background */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-blue-50 to-slate-50 dark:from-slate-800 dark:to-slate-900 pointer-events-none z-0"></div>
      <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-orange-100 dark:bg-orange-900/20 blur-3xl opacity-40 animate-pulse pointer-events-none z-0"></div>
      <div className="absolute top-[20%] -left-[10%] w-[40%] h-[40%] rounded-full bg-amber-100 dark:bg-amber-900/20 blur-3xl opacity-40 animate-pulse pointer-events-none z-0" style={{ animationDelay: '2s' }}></div>

      <main className="relative z-10 container mx-auto px-4 sm:px-6 py-8 max-w-6xl">
        <header className="mb-8 animate-fade-in-down">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Link to={`/inventory/assets/${id}`} className="text-slate-500 hover:text-blue-600 transition-colors flex items-center gap-1 text-sm font-medium">
                  <ArrowLeft size={16} /> Back to Asset Details
                </Link>
              </div>
              <motion.h1
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white"
              >
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-orange-600 to-amber-600 dark:from-orange-400 dark:to-amber-400">
                  Maintenance Log
                </span>
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-slate-500 dark:text-slate-400 mt-2 text-lg flex items-center gap-2"
              >
                For Asset: <span className="font-semibold text-slate-700 dark:text-slate-300 bg-white/50 dark:bg-slate-800/50 px-2 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700">{asset.name}</span>
              </motion.p>
            </div>
            {/* Can add actions here if needed */}
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Form */}
          <motion.div
            className="lg:col-span-1"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/40 dark:border-slate-700 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 rounded-3xl overflow-hidden p-6 sticky top-6">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-700">
                <div className="p-2 bg-gradient-to-br from-orange-100 to-amber-100 dark:from-orange-900/40 dark:to-amber-900/40 text-orange-600 dark:text-orange-400 rounded-xl">
                  <PlusCircle size={20} />
                </div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Add New Record</h2>
              </div>

              <form onSubmit={handleNewRecordSubmit} className="space-y-4">
                <Input
                  label="Date"
                  id="recordDate"
                  name="date"
                  type="date"
                  value={newRecordFormData.date}
                  onChange={handleNewRecordChange}
                  required
                  error={formErrors.date}
                  icon={<Calendar className="w-4 h-4 text-slate-400" />}
                  disabled={isSubmitting}
                />
                <Select
                  label="Type"
                  id="recordType"
                  name="type"
                  value={newRecordFormData.type}
                  onChange={handleNewRecordChange}
                  options={maintenanceTypes}
                  placeholder="Select Type"
                  required
                  error={formErrors.type}
                  icon={<Tag className="w-4 h-4 text-slate-400" />}
                  disabled={isSubmitting}
                />
                <Input
                  label="Cost ($)"
                  id="recordCost"
                  name="cost"
                  type="number"
                  value={newRecordFormData.cost}
                  onChange={handleNewRecordChange}
                  placeholder="0.00"
                  step="0.01"
                  error={formErrors.cost}
                  icon={<DollarSign className="w-4 h-4 text-slate-400" />}
                  disabled={isSubmitting}
                />
                <Input
                  label="Performed By"
                  id="performedBy"
                  name="performedBy"
                  type="text"
                  value={newRecordFormData.performedBy}
                  onChange={handleNewRecordChange}
                  placeholder="Tech Name or Vendor"
                  icon={<User className="w-4 h-4 text-slate-400" />}
                  disabled={isSubmitting}
                />
                <Textarea
                  label="Description"
                  id="recordDescription"
                  name="description"
                  value={newRecordFormData.description}
                  onChange={handleNewRecordChange}
                  placeholder="Details of work done..."
                  rows="3"
                  required
                  error={formErrors.description}
                  icon={ListChecks}
                  disabled={isSubmitting}
                />
                <Textarea
                  label="Notes"
                  id="recordNotes"
                  name="notes"
                  value={newRecordFormData.notes}
                  onChange={handleNewRecordChange}
                  placeholder="Any additional info..."
                  rows="2"
                  icon={FileText}
                  disabled={isSubmitting}
                />

                {error && (
                  <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-300 rounded-lg text-sm flex items-start gap-2">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <Button
                  type="submit"
                  variant="primary"
                  disabled={isSubmitting}
                  className="w-full justify-center bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 shadow-lg text-white rounded-xl py-2.5 font-semibold"
                >
                  {isSubmitting ? <LoadingSpinner size="sm" className="text-white" /> : <PlusCircle size={18} className="mr-2" />}
                  {isSubmitting ? 'Saving...' : 'Add Record'}
                </Button>
              </form>
            </div>
          </motion.div>

          {/* Right Column: History */}
          <motion.div
            className="lg:col-span-2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/40 dark:border-slate-700 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 rounded-3xl overflow-hidden p-6 min-h-[500px]">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/40 dark:to-indigo-900/40 text-blue-600 dark:text-blue-400 rounded-xl">
                    <History size={20} />
                  </div>
                  <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Maintenance History</h2>
                </div>
                <span className="bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 text-xs font-semibold px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700">
                  {maintenanceRecords.length} Records
                </span>
              </div>

              {loadingRecords ? (
                <div className="flex justify-center items-center h-64">
                  <LoadingSpinner />
                </div>
              ) : (
                <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                  <Table
                    columns={[
                      { header: 'Date', render: (r) => <span className="font-medium text-slate-700 dark:text-slate-300">{new Date(r.maintenance_date || r.date).toLocaleDateString()}</span>, sortable: true },
                      { header: 'Type', render: (r) => <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600">{r.maintenance_type || r.type}</span>, sortable: true },
                      { header: 'Description', accessor: 'description', className: 'max-w-xs truncate' },
                      { header: 'Cost', render: (r) => <span className="font-medium text-slate-700 dark:text-slate-300">${Number(r.cost || 0).toFixed(2)}</span>, sortable: true },
                      { header: 'Performed By', render: (r) => <span className="text-sm text-slate-500">{r.performed_by || r.performedBy || '-'}</span> },
                    ]}
                    data={maintenanceRecords}
                    noDataMessage={
                      <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                        <History size={48} className="mb-4 opacity-50" />
                        <p>No maintenance records found.</p>
                      </div>
                    }
                    className="w-full text-slate-600 dark:text-slate-400"
                  />
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default FixedAssetMaintenancePage;
