import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, getAuthHeaders, fetcher } from '../../../baseApi';

const ASSETS_BASE = `${API_BASE}/finance/assets`;

async function fetchDisposals() {
  const url = `${ASSETS_BASE}/disposal-report`;
  return await fetcher(url, { headers: getAuthHeaders() });
}

async function fetchDepreciation() {
  const url = `${ASSETS_BASE}/depreciation`;
  return await fetcher(url, { headers: getAuthHeaders() });
}

async function fetchAssets() {
  const url = `${ASSETS_BASE}/`;
  return await fetcher(url, { headers: getAuthHeaders() });
}

export function useFixedAssets({ enabled = true } = {}) {
  const disposalsQuery = useQuery({
    queryKey: ['fixedAssets', 'disposals'],
    queryFn: fetchDisposals,
    enabled,
    retry: 1,
  });

  const depreciationQuery = useQuery({
    queryKey: ['fixedAssets', 'depreciation'],
    queryFn: fetchDepreciation,
    enabled,
    retry: 1,
  });

  const assetsQuery = useQuery({
    queryKey: ['fixedAssets', 'list'],
    queryFn: fetchAssets,
    enabled,
    retry: 1,
  });

  const queryClient = useQueryClient();

  // Mutation to update an asset
  const updateAssetMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const url = `${ASSETS_BASE}/${id}`;
      return await fetcher(url, {
        method: 'PUT',
        headers: getAuthHeaders(false),
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fixedAssets'] });
    }
  });

  // Mutation to mark asset as disposed (convenience wrapper)
  const disposeAssetMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const url = `${ASSETS_BASE}/${id}`;
      return await fetcher(url, {
        method: 'PUT',
        headers: getAuthHeaders(false),
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fixedAssets'] });
      queryClient.invalidateQueries({ queryKey: ['fixedAssets', 'disposals'] });
    }
  });

  // Include the assets list query in loading/error state so consumers can react
  const isLoading = disposalsQuery.isLoading || depreciationQuery.isLoading || assetsQuery.isLoading;
  const isError = disposalsQuery.isError || depreciationQuery.isError || assetsQuery.isError;

  // Normalize API response: some endpoints return { success, message, data }
  const rawDisposals = disposalsQuery.data && Array.isArray(disposalsQuery.data.data)
    ? disposalsQuery.data.data
    : Array.isArray(disposalsQuery.data)
      ? disposalsQuery.data
      : [];

  const rawDep = depreciationQuery.data && Array.isArray(depreciationQuery.data.data)
    ? depreciationQuery.data.data
    : Array.isArray(depreciationQuery.data)
      ? depreciationQuery.data
      : [];

  const rawAssets = assetsQuery.data && Array.isArray(assetsQuery.data.data)
    ? assetsQuery.data.data
    : Array.isArray(assetsQuery.data)
      ? assetsQuery.data
      : [];

  // Merge disposal assets with depreciation info when available
  const disposals = rawDisposals.map((d) => {
    // find depreciation entry (asset_id match)
    const dep = rawDep.find((x) => x.asset_id === d.asset_id || x.asset_id === d.assetId || x.asset_id === d.id);

  const acquisitionValue = Number(d.acquisition_value || d.acquisitionValue || d.acquisitionValue || 0);
  const accumulated = dep?.accumulated_depreciation ?? Number(d.accumulated_depreciation_at_disposal || 0);
  const netBook = dep?.net_book_value ?? Number(d.current_value || 0);

    return {
      id: d.asset_id || d.assetId || d.id,
      name: d.asset_name || d.assetName || d.name,
      description: d.notes || d.description || '',
      disposalDate: d.disposal_date || d.disposalDate || d.created_at || d.createdAt || null,
      acquisitionCost: acquisitionValue,
      accumulatedDepreciationAtDisposal: Number(accumulated || 0),
      salePrice: Number(d.disposal_value || d.sale_price || 0),
      disposalMethod: d.status || d.disposal_method || 'Disposed',
      notes: d.notes || '',
      raw: d,
      depreciation: dep || null,
      bookValueAtDisposal: Number(netBook || (acquisitionValue - (accumulated || 0))),
      gainOrLoss: Number((Number(d.disposal_value || 0) - (netBook || (acquisitionValue - (accumulated || 0)))) || 0),
    };
  });

  return {
    disposals,
    isLoading,
    isError,
    disposalsQuery,
    depreciationQuery,
    assetsQuery,
    assets: rawAssets,
    updateAssetMutation,
    disposeAssetMutation,
  };
}

export default useFixedAssets;
