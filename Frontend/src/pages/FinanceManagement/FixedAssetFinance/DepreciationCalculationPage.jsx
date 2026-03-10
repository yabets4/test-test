import React, { useState, useCallback, useMemo } from 'react';
import useFixedAssets from '../hooks/useFixedAssets';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  Calculator, Building2, TrendingDown, Clock
} from 'lucide-react';
import { format, differenceInMonths, parseISO } from 'date-fns';

// --- DEPRECIATION CALCULATION HELPERS ---
const calculateStraightLine = (cost, salvage, lifeYears, acquisitionDate, periodEndDate) => {
  const depreciableBase = cost - salvage;
  const annualDepreciation = depreciableBase / lifeYears;
  const monthsInService = differenceInMonths(parseISO(periodEndDate), parseISO(acquisitionDate)) + 1;
  const proRataAmount = (monthsInService / 12) * annualDepreciation;

  return { annual: annualDepreciation, proRata: proRataAmount };
};

const calculateDoubleDecliningBalance = (cost, lifeYears, accumulatedDepreciation, period, periodEndDate) => {
  const bookValue = cost - accumulatedDepreciation;
  const straightLineRate = 1 / lifeYears;
  const ddbRate = 2 * straightLineRate;
  const depreciationForPeriod = bookValue * ddbRate;

  // Note: DDB is more complex and usually switches to straight-line when it becomes more efficient.
  // This is a simplified calculation for demonstration.
  return { amount: depreciationForPeriod };
};

// --- COMPONENT START ---
const DepreciationCalculationPage = () => {
  const [calculating, setCalculating] = useState(false);
  const [selectedAssetId, setSelectedAssetId] = useState('');
  const [depreciationMethod, setDepreciationMethod] = useState('Straight-Line');
  const [calculationResults, setCalculationResults] = useState(null);

  // use hook to fetch assets and depreciation info
  const { assets: apiAssets, depreciationQuery, assetsQuery } = useFixedAssets();

  const loading = assetsQuery?.isLoading;

  // Populate assets from API when available using useMemo to prevent re-render loops
  const assets = useMemo(() => {
    if (!Array.isArray(apiAssets) || apiAssets.length === 0) {
      return [];
    }
    return apiAssets.map(a => ({
      id: a.asset_id || a.assetId || a.id,
      name: a.asset_name || a.assetName || a.name,
      acquisitionDate: a.acquisition_date || a.acquisitionDate || a.created_at || a.createdAt,
      acquisitionCost: Number(a.acquisition_value || a.acquisitionValue || a.current_value || 0),
      usefulLifeYears: Number(a.useful_life_years || a.usefulLifeYears || 0),
      salvageValue: Number(a.salvage_value || a.salvageValue || 0),
      depreciationHistory: [], // This is derived later
    }));
  }, [apiAssets]);

  // Memoized asset options for the dropdown
  const assetOptions = useMemo(() => {
    return assets.map(asset => ({ value: asset.id, label: `${asset.name} (${asset.id})` }));
  }, [assets]);

  // Handle calculation submission
  const handleCalculate = useCallback(async () => {
    if (!selectedAssetId) {
      alert('Please select an asset to calculate depreciation.');
      return;
    }

    setCalculating(true);
    setCalculationResults(null);
    await new Promise(resolve => setTimeout(resolve, 1000));

    const asset = assets.find(a => a.id === selectedAssetId);
    if (!asset) {
      alert('Asset not found.');
      setCalculating(false);
      return;
    }

    let results = {};
    const today = format(new Date(), 'yyyy-MM-dd');

    switch (depreciationMethod) {
      case 'Straight-Line':
        results = calculateStraightLine(asset.acquisitionCost, asset.salvageValue, asset.usefulLifeYears, asset.acquisitionDate, today);
        break;
      case 'Declining Balance':
        // Sum up existing accumulated depreciation if depreciationQuery provides it
        let accumulatedDepreciation = 0;
        try {
          const rawDep = depreciationQuery?.data?.data ?? depreciationQuery?.data ?? [];
          const depEntry = rawDep.find(d => (d.asset_id || d.assetId || d.id) === selectedAssetId);
          if (depEntry) accumulatedDepreciation = Number(depEntry.accumulated_depreciation || depEntry.accumulated_depreciation_at_disposal || 0);
        } catch (e) {
          accumulatedDepreciation = 0;
        }
        results = calculateDoubleDecliningBalance(asset.acquisitionCost, asset.usefulLifeYears, accumulatedDepreciation, today, today);
        break;
      default:
        results = { message: `Depreciation method "${depreciationMethod}" not yet implemented.` };
    }

    setCalculationResults({
      assetName: asset.name,
      ...results,
      method: depreciationMethod,
      calculationDate: today,
    });
    setCalculating(false);
  }, [selectedAssetId, depreciationMethod, assets]);

  // Find the selected asset to display its history
  const selectedAsset = useMemo(() => assets.find(a => a.id === selectedAssetId), [assets, selectedAssetId]);

  // Build depreciation history summary from depreciationQuery (if available)
  const depreciationHistory = useMemo(() => {
    const rawDep = depreciationQuery?.data?.data ?? depreciationQuery?.data ?? [];
    if (!Array.isArray(rawDep)) return [];
    // Map rawDep entry into history-like entries if present
    const entry = rawDep.find(d => (d.asset_id || d.assetId || d.id) === selectedAssetId);
    if (!entry) return [];
    // Use accumulated/annual to synthesize a single latest entry
    return [
      { date: new Date().toISOString().slice(0,10), amount: entry.annual_depreciation || entry.accumulated_depreciation || entry.accumulated_depreciation_at_disposal || 0, method: entry.depreciation_method || 'Calculated' }
    ];
  }, [depreciationQuery, selectedAssetId]);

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
          <Calculator className="w-8 h-8 mr-2 text-purple-600" />
          Depreciation Calculator
        </h1>
      </div>

      <Card className="p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
            <Building2 className="w-5 h-5 mr-2" /> Asset & Method Selection
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="Select Asset"
            name="asset"
            value={selectedAssetId}
            onChange={(e) => setSelectedAssetId(e.target.value)}
            options={[{ value: '', label: 'Choose an asset...', disabled: true }, ...assetOptions]}
            required
          />
          <Select
            label="Depreciation Method"
            name="depreciationMethod"
            value={depreciationMethod}
            onChange={(e) => setDepreciationMethod(e.target.value)}
            options={[
              { value: 'Straight-Line', label: 'Straight-Line' },
              { value: 'Declining Balance', label: 'Declining Balance' },
              { value: 'Sum-of-Years-Digits', label: 'Sum-of-Years-Digits (Not Implemented)' },
            ]}
            required
          />
        </div>
        <div className="mt-6 flex justify-end">
          <Button onClick={handleCalculate} disabled={!selectedAssetId || calculating}>
            {calculating ? (
              <LoadingSpinner size="sm" className="mr-2" />
            ) : (
              <Calculator className="w-4 h-4 mr-2" />
            )}
            Calculate Depreciation
          </Button>
        </div>
      </Card>

      {calculationResults && (
        <Card className="p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
            <TrendingDown className="w-5 h-5 mr-2" /> Calculation Results
          </h2>
          {calculationResults.message ? (
            <p className="text-red-500">{calculationResults.message}</p>
          ) : (
            <div className="space-y-2 text-gray-700 dark:text-gray-300">
              <p>
                <span className="font-semibold">Asset:</span> {calculationResults.assetName}
              </p>
              <p>
                <span className="font-semibold">Method:</span> {calculationResults.method}
              </p>
              <p>
                <span className="font-semibold">Calculation Date:</span> {format(parseISO(calculationResults.calculationDate), 'MMMM d, yyyy')}
              </p>
              {calculationResults.annual && (
                <p>
                  <span className="font-semibold">Annual Depreciation:</span> {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(calculationResults.annual)}
                </p>
              )}
              {calculationResults.proRata && (
                <p>
                  <span className="font-semibold">Pro-rata Amount (to date):</span> {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(calculationResults.proRata)}
                </p>
              )}
              {calculationResults.amount && (
                <p>
                  <span className="font-semibold">Depreciation for Period:</span> {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(calculationResults.amount)}
                </p>
              )}
              <p className="mt-4 text-sm text-yellow-600 dark:text-yellow-400">
                <span className="font-semibold">Note:</span> This is a simulated calculation. The results are not saved or applied to the asset data.
              </p>
            </div>
          )}
        </Card>
      )}

      {selectedAsset && (
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
            <Clock className="w-5 h-5 mr-2" /> Depreciation History
          </h2>
          {depreciationHistory.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                      Method
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {depreciationHistory.map((entry, index) => (
                    <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                        {format(parseISO(entry.date), 'MMMM d, yyyy')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(entry.amount)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                        {entry.method}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400">No depreciation history for this asset.</p>
          )}
        </Card>
      )}
    </div>
  );
};

export default DepreciationCalculationPage;