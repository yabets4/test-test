import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../../baseApi";

const BASE = `${API_BASE}/inventory/categories`;

// --- API calls: Categories ---
const fetchCategories = async () => {
  return fetcher(BASE, { headers: getAuthHeaders() });
};

const createCategory = async (data) => {
  return fetcher(BASE, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
};

const updateCategory = async ({ categoryId, data }) => {
  return fetcher(`${BASE}/${categoryId}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
};

const deleteCategory = async (categoryId) => {
  return fetcher(`${BASE}/${categoryId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
};

// --- API calls: UOMs ---
const UOM_BASE = `${BASE}/uoms`;

const fetchUOMs = async () => {
  return fetcher(UOM_BASE, { headers: getAuthHeaders() });
};

const createUOM = async (data) => {
  return fetcher(UOM_BASE, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
};

const updateUOM = async ({ uomId, data }) => {
  return fetcher(`${UOM_BASE}/${uomId}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
};

const deleteUOM = async (uomId) => {
  return fetcher(`${UOM_BASE}/${uomId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
};

// --- Hooks ---
export const useCategories = () => useQuery({ queryKey: ["categories"], queryFn: fetchCategories });

export const useCreateCategory = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: createCategory, onSuccess: () => qc.invalidateQueries(["categories"]) });
};

export const useUpdateCategory = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateCategory, onSuccess: (_, { categoryId }) => {
      qc.invalidateQueries(["categories"]);
      qc.invalidateQueries(["categories", categoryId]);
    }
  });
};

export const useDeleteCategory = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: deleteCategory, onSuccess: () => qc.invalidateQueries(["categories"]) });
};

// UOM hooks
export const useUOMs = () => useQuery({ queryKey: ["uoms"], queryFn: fetchUOMs });

export const useCreateUOM = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: createUOM, onSuccess: () => qc.invalidateQueries(["uoms"]) });
};

export const useUpdateUOM = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateUOM, onSuccess: (_, { uomId }) => {
      qc.invalidateQueries(["uoms"]);
      qc.invalidateQueries(["uoms", uomId]);
    }
  });
};

export const useDeleteUOM = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: deleteUOM, onSuccess: () => qc.invalidateQueries(["uoms"]) });
};
