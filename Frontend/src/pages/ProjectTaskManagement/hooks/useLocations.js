import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";

const BASE_URL = `${API_BASE}/crm/locations`;



// --------------------
// API CALLS
// --------------------
const fetchCompanyLocations = async (companyId) => {
  return fetcher(`${BASE_URL}/company/${companyId}`, {
    headers: getAuthHeaders(),
  });
};

const fetchLocationById = async (locationId) => {
  return fetcher(`${BASE_URL}/${locationId}`, {
    headers: getAuthHeaders(),
  });
};

const createLocation = async ({ companyId, locationData }) => {
  return fetcher(`${BASE_URL}/${companyId}`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(locationData),
  });
};

// --------------------
// HOOKS
// --------------------

// Fetch all locations for a company
export const useCompanyLocations = (companyId) => {
  return useQuery({
    queryKey: ["locations", companyId],
    queryFn: () => fetchCompanyLocations(companyId),
    enabled: !!companyId, // only fetch if companyId exists
  });
};

// Fetch a single location
export const useLocation = (locationId) => {
  return useQuery({
    queryKey: ["location", locationId],
    queryFn: () => fetchLocationById(locationId),
    enabled: !!locationId,
  });
};

// Create a new location
export const useCreateLocation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createLocation,
    onSuccess: (data, { companyId }) => {
      // invalidate the company's location list to refetch
      queryClient.invalidateQueries(["locations", companyId]);
    },
  });
};
