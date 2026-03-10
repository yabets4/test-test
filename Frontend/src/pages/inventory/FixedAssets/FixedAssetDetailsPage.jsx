import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Edit, Trash2, Tag, MapPin, Calendar, DollarSign,
  Activity, Layers, FileText, Hash, Wallet, Wrench, BarChart2
} from 'lucide-react';

import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { useAsset } from '../hooks/useAssets';

import AssetGeneralInfo from './Details/AssetGeneralInfo';
import AssetFinancialInfo from './Details/AssetFinancialInfo';
import AssetNotes from './Details/AssetNotes';

const FixedAssetDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [asset, setAsset] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentFixedAssets, setCurrentFixedAssets] = useState([]);

  // Use API hook for single asset
  const { data: assetResp, isLoading: apiLoading, error: apiError } = useAsset(id);

  // When API data changes, normalize and set asset; fallback to mock
  useEffect(() => {
    setLoading(apiLoading);
    setError(null);

    if (!apiLoading) {
      if (apiError) {
        console.warn('API error fetching asset:', apiError);
        setError('Failed to load fixed asset details from API. Using mock data.');
      }

      // Normalize API response shape
      const resp = assetResp && (assetResp.data || assetResp);

      if (resp) {
        const source = Array.isArray(resp) ? resp.find(a => (a.asset_id || a.id) === id) : resp;
        if (source) {
          const rawAcq = source.acquisition_date ?? source.acquisitionDate ?? null;
          const formattedAcq = rawAcq ? new Date(rawAcq).toLocaleDateString() : null;

          const mapped = {
            id: source.asset_id || source.id,
            name: source.asset_name || source.name,
            category: source.category,
            acquisitionDate: formattedAcq,
            acquisitionValue: Number(source.acquisition_value || source.acquisitionValue || 0),
            currentValue: Number(source.current_value || source.currentValue || 0),
            depreciationMethod: source.depreciation_method || source.depreciationMethod,
            usefulLifeYears: Number(source.useful_life_years || source.usefulLifeYears || 0),
            location: source.location,
            status: source.status || 'In Use',
            serialNumber: source.serial_number || source.serialNumber,
            assignedTo: source.assigned_to || source.assignedTo,
            notes: source.notes || source.description || '',
          };
          setAsset(mapped);
          setLoading(false);
          return;
        }
      }

      // Fallback to mock (simulated)
      const foundFromMock = currentFixedAssets.find(a => a.id === id);
      if (foundFromMock) {
        setAsset(foundFromMock);
      } else {
        setAsset(null);
        if (!apiError) setError('Fixed asset not found.');
      }
      setLoading(false);
    }
  }, [assetResp, apiLoading, apiError, id, currentFixedAssets]);

  const handleDelete = useCallback(async () => {
    if (!asset) return;
    const confirmed = window.confirm(`Are you sure you want to delete asset ${asset.name || asset.id}? This action cannot be undone.`);
    if (!confirmed) return;

    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call
      // In a real app, call delete mutation here
      console.log(`Fixed Asset ${asset.id} deleted successfully (mock).`);
      navigate('/inventory/assets');
    } catch (err) {
      setError('Failed to delete fixed asset. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [asset, navigate]);

  const getStatusClass = useCallback((status) => {
    switch (status) {
      case 'In Use': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300';
      case 'In Repair': return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300';
      case 'Disposed': return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300';
      case 'Idle': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
      case 'Under Maintenance': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300';
      default: return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300';
    }
  }, []);

  if (loading) {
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
      <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-blue-100 dark:bg-blue-900/20 blur-3xl opacity-40 animate-pulse pointer-events-none z-0"></div>
      <div className="absolute top-[20%] -left-[10%] w-[40%] h-[40%] rounded-full bg-teal-100 dark:bg-teal-900/20 blur-3xl opacity-40 animate-pulse pointer-events-none z-0" style={{ animationDelay: '2s' }}></div>

      <main className="relative z-10 container mx-auto px-4 sm:px-6 py-8 max-w-7xl">
        {/* Header */}
        <header className="mb-8 animate-fade-in-down">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Link to="/inventory/assets" className="text-slate-500 hover:text-blue-600 transition-colors flex items-center gap-1 text-sm font-medium">
                  <ArrowLeft size={16} /> Back to Assets
                </Link>
              </div>
              <motion.h1
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-2"
              >
                {asset.name}
              </motion.h1>
              <div className="flex flex-wrap items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border border-transparent ${getStatusClass(asset.status)}`}>
                  {asset.status}
                </span>
                <span className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400 bg-white/50 dark:bg-slate-800/50 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700">
                  <Hash size={14} /> {asset.serialNumber || 'No Serial'}
                </span>
                <span className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400 bg-white/50 dark:bg-slate-800/50 px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700">
                  <Tag size={14} /> {asset.category}
                </span>
              </div>
            </div>

            <div className="flex gap-3 w-full md:w-auto">
              <Link to={`/inventory/assets/${id}/maintenance`} className="flex-1 md:flex-none">
                <Button variant="secondary" className="w-full bg-white/80 dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-800 backdrop-blur border border-slate-200 dark:border-slate-700 shadow-sm text-slate-700 dark:text-slate-300 rounded-xl px-4 py-2.5">
                  <Wrench size={18} className="mr-2 text-orange-500" />
                  Maintenance
                </Button>
              </Link>
              <Link to={`/inventory/assets/edit/${id}`} className="flex-1 md:flex-none">
                <Button variant="secondary" className="w-full bg-white/80 dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-800 backdrop-blur border border-slate-200 dark:border-slate-700 shadow-sm text-slate-700 dark:text-slate-300 rounded-xl px-4 py-2.5">
                  <Edit size={18} className="mr-2 text-blue-500" />
                  Edit
                </Button>
              </Link>
              <Button
                variant="danger"
                onClick={handleDelete}
                className="flex-none bg-white/80 dark:bg-slate-800/80 hover:bg-red-50 dark:hover:bg-red-900/20 border border-slate-200 dark:border-slate-700 shadow-sm text-red-600 dark:text-red-400 rounded-xl px-3 py-2.5"
                title="Delete Asset"
              >
                <Trash2 size={18} />
              </Button>
            </div>
          </div>
        </header>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          <StatsCard label="Current Value" value={`$${asset.currentValue?.toLocaleString()}`} icon={Wallet} color="bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" />
          <StatsCard label="Acquisition Cost" value={`$${asset.acquisitionValue?.toLocaleString()}`} icon={DollarSign} color="bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" />
          <StatsCard label="Useful Life" value={`${asset.usefulLifeYears} Years`} icon={Activity} color="bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400" />
          <StatsCard label="Location" value={asset.location || 'N/A'} icon={MapPin} color="bg-orange-50 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400" />
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: General & Financial */}
          <motion.div
            className="lg:col-span-2 space-y-8"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <SectionContainer title="General Information" icon={Layers} color="blue">
              <AssetGeneralInfo asset={asset} getStatusClass={getStatusClass} />
            </SectionContainer>

            <SectionContainer title="Financial Details" icon={BarChart2} color="emerald">
              <AssetFinancialInfo asset={asset} />
            </SectionContainer>
          </motion.div>

          {/* Right Column: Notes & Other */}
          <motion.div
            className="space-y-8"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <SectionContainer title="Notes & Description" icon={FileText} color="purple">
              <AssetNotes notes={asset.notes} />
            </SectionContainer>

            {/* Mini Maintenance Summary or similar could go here */}
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl p-6 text-white shadow-lg shadow-indigo-500/30">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                  <Calendar size={20} className="text-white" />
                </div>
                <h3 className="font-bold text-lg">Acquisition Date</h3>
              </div>
              <p className="text-3xl font-bold mb-2">{asset.acquisitionDate || 'N/A'}</p>
              <p className="text-indigo-100 text-sm opacity-90">Asset entered service on this date.</p>
            </div>
          </motion.div>
        </div>

      </main>
    </div>
  );
};

const StatsCard = ({ label, value, icon: Icon, color }) => (
  <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur rounded-2xl p-5 border border-slate-100 dark:border-slate-700 shadow-lg shadow-slate-100/50 dark:shadow-slate-900/30 flex items-center gap-4 hover:scale-[1.02] transition-transform duration-300">
    <div className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 ${color} bg-opacity-20`}>
      <Icon size={24} className="opacity-100" />
    </div>
    <div>
      <p className="text-slate-400 dark:text-slate-500 text-sm font-medium uppercase tracking-wider">{label}</p>
      <p className="text-xl sm:text-2xl font-extrabold text-slate-800 dark:text-white truncate max-w-[150px]" title={value}>{value}</p>
    </div>
  </div>
);

const SectionContainer = ({ title, icon: Icon, color, children }) => {
  const colorMap = {
    blue: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
    emerald: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
    purple: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
  };
  const iconClass = colorMap[color] || colorMap.blue;

  return (
    <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/40 dark:border-slate-700 shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 rounded-3xl overflow-hidden p-6">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-700">
        <div className={`p-2 rounded-xl ${iconClass}`}>
          <Icon size={20} />
        </div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">{title}</h2>
      </div>
      {children}
    </div>
  );
}

export default FixedAssetDetailsPage;
