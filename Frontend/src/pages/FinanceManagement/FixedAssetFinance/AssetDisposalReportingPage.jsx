import { useState, useMemo, useCallback, useEffect  } from 'react';
import Card from '../../../components/ui/Card';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import useFixedAssets from '../hooks/useFixedAssets';
import Button from '../../../components/ui/Button';
import { FileText, Search, Filter, ChevronLeft, ChevronRight, PieChart } from 'lucide-react';
import { format, parseISO } from 'date-fns';

// Disposed assets come from the API via `useFixedAssets`.

const disposalMethodOptions = [
  { value: 'All', label: 'All Methods' },
  { value: 'Sold', label: 'Sold' },
  { value: 'Scrapped', label: 'Scrapped' },
  { value: 'Donated', label: 'Donated' },
  { value: 'Retired', label: 'Retired' },
];

const AssetDisposalReportingPage = () => {
  const [disposedAssets, setDisposedAssets] = useState([]);
  // use react-query hook
  const { disposals, isLoading, isError } = useFixedAssets({ enabled: true });
  const [searchTerm, setSearchTerm] = useState('');
  const [disposalMethodFilter, setDisposalMethodFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [assetsPerPage] = useState(10); // Items per page

  // populate from API when query data arrives
  useEffect(() => {
    if (!isLoading && disposals) {
      setDisposedAssets(disposals);
    }
  }, [isLoading, disposals]);

  // Memoized filtered and paginated assets with defensive checks
  const filteredAssets = useMemo(() => {
    const term = (searchTerm || '').toLowerCase();

    let filtered = disposedAssets.filter((asset) => {
      const name = (asset?.name || '').toLowerCase();
      const id = (asset?.id || '').toLowerCase();
      const desc = (asset?.description || '').toLowerCase();
      return name.includes(term) || id.includes(term) || desc.includes(term);
    });

    if (disposalMethodFilter !== 'All') {
      filtered = filtered.filter(asset => (asset?.disposalMethod || 'Disposed') === disposalMethodFilter);
    }

    // Sort by disposal date, newest first (safe parse)
    filtered.sort((a, b) => {
      const aDate = a?.disposalDate ? parseISO(String(a.disposalDate)) : new Date(0);
      const bDate = b?.disposalDate ? parseISO(String(b.disposalDate)) : new Date(0);
      return bDate.getTime() - aDate.getTime();
    });

    return filtered;
  }, [disposedAssets, searchTerm, disposalMethodFilter]);

  // Pagination logic
  const indexOfLastAsset = currentPage * assetsPerPage;
  const indexOfFirstAsset = indexOfLastAsset - assetsPerPage;
  const currentAssets = filteredAssets.slice(indexOfFirstAsset, indexOfLastAsset);
  const totalPages = Math.ceil(filteredAssets.length / assetsPerPage);

  const paginate = useCallback((pageNumber) => setCurrentPage(pageNumber), []);

  // Calculate summary statistics from the filtered data
  const summary = useMemo(() => {
    const totalProceeds = filteredAssets.reduce((sum, asset) => sum + Number(asset?.salePrice || 0), 0);
    const totalBookValue = filteredAssets.reduce((sum, asset) => sum + Number(asset?.bookValueAtDisposal || 0), 0);
    const totalGainOrLoss = filteredAssets.reduce((sum, asset) => sum + Number(asset?.gainOrLoss || 0), 0);

    return {
      totalProceeds,
      totalBookValue,
      totalGainOrLoss,
    };
  }, [filteredAssets]);

  const getGainLossClasses = (gainOrLoss) => {
    if (gainOrLoss > 0) return "text-green-600 dark:text-green-400 font-bold";
    if (gainOrLoss < 0) return "text-red-600 dark:text-red-400 font-bold";
    return "text-gray-600 dark:text-gray-400";
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-red-600">Failed to load disposed assets.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <FileText className="w-8 h-8 mr-2 text-blue-600" />
          Asset Disposal Report
        </h1>
        <Button variant="secondary" onClick={() => alert('Exporting data... (This is a placeholder)')}>
          <FileText className="w-4 h-4 mr-2" /> Export Report
        </Button>
      </div>

      <Card className="p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center">
            <PieChart className="w-5 h-5 mr-2" /> Disposal Summary
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <div className="flex flex-col items-start p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="text-gray-500 dark:text-gray-300">Total Proceeds</div>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(summary.totalProceeds)}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">from all disposed assets</div>
          </div>
          <div className="flex flex-col items-start p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="text-gray-500 dark:text-gray-300">Total Book Value</div>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(summary.totalBookValue)}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">of all disposed assets</div>
          </div>
          <div className="flex flex-col items-start p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="text-gray-500 dark:text-gray-300">Net Gain/Loss</div>
            <div className={`text-2xl font-bold ${getGainLossClasses(summary.totalGainOrLoss)}`}>
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', signDisplay: 'always' }).format(summary.totalGainOrLoss)}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">on all disposals</div>
          </div>
        </div>
      </Card>

      <Card className="p-6 mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-4">
          <Input
            type="text"
            placeholder="Search by asset name or ID..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="flex-grow max-w-sm"
            icon={<Search className="h-4 w-4" />}
            hideLabel
          />
          <Select
            label="Filter by Disposal Method"
            name="disposalMethodFilter"
            value={disposalMethodFilter}
            onChange={(e) => {
              setDisposalMethodFilter(e.target.value);
              setCurrentPage(1);
            }}
            options={disposalMethodOptions}
            className="w-full sm:w-auto"
            icon={<Filter className="h-4 w-4" />}
          />
        </div>

        {filteredAssets.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <p className="text-lg">No disposed assets found matching your criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Asset ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Asset Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Disposal Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Book Value
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Sale Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Gain / (Loss)
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Method
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {currentAssets.map((asset) => (
                  <tr key={asset.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                      {asset.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                      {asset.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {asset?.disposalDate ? format(parseISO(String(asset.disposalDate)), 'MMM d, yyyy') : '—'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(asset?.bookValueAtDisposal || 0))}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(asset?.salePrice || 0))}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={getGainLossClasses(Number(asset?.gainOrLoss || 0))}>
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', signDisplay: 'always' }).format(Number(asset?.gainOrLoss || 0))}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 dark:text-gray-300">
                      {asset.disposalMethod}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {filteredAssets.length > assetsPerPage && (
          <div className="flex justify-end items-center mt-6 space-x-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </Button>
            <span className="text-sm text-gray-700 dark:text-gray-300">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => paginate(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              Next <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
};

export default AssetDisposalReportingPage;