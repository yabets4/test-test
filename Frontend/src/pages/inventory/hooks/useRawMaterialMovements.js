// src/pages/inventory/hooks/useRawMaterialMovements.js
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";

const BASE_URL = `${API_BASE}/inventory/raw-material-movements`;


// GET all movements
export const useRawMaterialMovements = () => {
  return useQuery({
    queryKey: ["rawMaterialMovements"],
    queryFn: () => fetcher(BASE_URL, { headers: getAuthHeaders() }),
  });
};

// GET all movements for a specific raw material
export const useMovementsForMaterial = (rawMaterialId) => {
  return useQuery({
    queryKey: ["rawMaterialMovements", rawMaterialId],
    queryFn: () => fetcher(`${BASE_URL}/material/${rawMaterialId}`, { headers: getAuthHeaders() }),
    enabled: !!rawMaterialId,
  });
};

// GET a single movement by ID
export const useRawMaterialMovement = (id) => {
  return useQuery({
    queryKey: ["rawMaterialMovement", id],
    queryFn: () => fetcher(`${BASE_URL}/${id}`, { headers: getAuthHeaders() }),
    enabled: !!id,
  });
};

// CREATE a new movement
export const useRecordMovement = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data) => {
      return fetcher(BASE_URL, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
    },
    onSuccess: (data) => {
      // Invalidate movements list and the specific material's stock
      queryClient.invalidateQueries(["rawMaterialMovements"]);
      queryClient.invalidateQueries(["rawMaterials"]);
      queryClient.invalidateQueries(["rawMaterial", data.raw_material_id]);
      // Also refresh lookup data in case locations/suppliers/raw materials changed
      queryClient.invalidateQueries(["rawMaterialLookups"]);
    },
  });
};

// UPDATE an existing movement
export const useUpdateMovement = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }) => {
      return fetcher(`${BASE_URL}/${id}`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
    },
    onSuccess: (res, variables) => {
      // variables contains { id, data }
      queryClient.invalidateQueries(["rawMaterialMovements"]);
      queryClient.invalidateQueries(["rawMaterials"]);
      queryClient.invalidateQueries(["rawMaterial", variables.data.raw_material_id]);
      queryClient.invalidateQueries(["rawMaterialLookups"]);
      queryClient.invalidateQueries(["rawMaterialMovement", variables.id]);
    },
  });
};

// DELETE a movement
export const useDeleteMovement = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id) =>
      fetcher(`${BASE_URL}/${id}`, { method: "DELETE", headers: getAuthHeaders() }),
    onSuccess: () => {
        queryClient.invalidateQueries(["rawMaterialMovements"]);
        queryClient.invalidateQueries(["rawMaterials"]);
        queryClient.invalidateQueries(["rawMaterialLookups"]);
    },
  });
};

// GET lookup data (raw materials, suppliers, locations)
export const useRawMaterialLookups = () => {
  return useQuery({
    queryKey: ["rawMaterialLookups"],
    queryFn: () => fetcher(`${BASE_URL}/lookups`, { headers: getAuthHeaders() }),
  });
};
