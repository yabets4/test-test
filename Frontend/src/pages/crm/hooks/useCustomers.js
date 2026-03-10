// src/hooks/useCustomers.js
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";

const BASE_URL = `${API_BASE}/crm/customers`;



// --------------------
// API CALLS
// --------------------
const fetchCustomers = async () => {
  return fetcher(BASE_URL, { headers: getAuthHeaders() });
};

const fetchCustomer = async (customerId) => {
  const json = await fetcher(`${BASE_URL}/${customerId}`, { headers: getAuthHeaders() });

  const resolveFullImageUrl = (path) => {
    if (!path) return null;
    try {
      const url = new URL(path);
      return url.toString();
    } catch (e) {
      try {
        return new URL(path, API_BASE).toString();
      } catch (err) {
        return path;
      }
    }
  };

  if (json && json.data && typeof json.data === "object") {
    return {
      ...json,
      data: {
        ...json.data,
        photo_url: resolveFullImageUrl(
          json.data.photo || json.data.photo_url || json.data.image || json.data.image_url
        ),
      },
    };
  }

  if (json && typeof json === "object") {
    return {
      ...json,
      photo_url: resolveFullImageUrl(json.photo || json.photo_url || json.image || json.image_url),
    };
  }

  return json;
};

// Use FormData for creation (to handle photo uploads)
const createCustomer = async (data) => {
  const formData = new FormData();

  for (const key in data) {
    if (data[key] !== undefined && data[key] !== null) {
      // Nested objects: flatten for FormData
      if (typeof data[key] === "object" && !(data[key] instanceof File)) {
        for (const subKey in data[key]) {
          if (data[key][subKey] !== undefined && data[key][subKey] !== null) {
            formData.append(subKey, data[key][subKey]);
          }
        }
      } else {
        formData.append(key, data[key]);
      }
    }
  }

  return fetcher(BASE_URL, {
    method: "POST",
    headers: getAuthHeaders(true), // don't set Content-Type; browser handles it
    body: formData,
  });
};

// Update with FormData if photo exists
const updateCustomer = async ({ customerId, data }) => {
  console.log("[hook] Incoming data:", data);

  const hasFile = data.photo instanceof File;
  console.log("[hook] hasFile:", hasFile);

  const flatData = {
    customer_type: data.customer_type,
    name: data.name,
    email: data.email,
    phone: data.phone,
    tin_number: data.tin_number,
    billing_address: data.billing_address ?? data.addresses?.billing ?? "No billing address provided",
    shipping_address: data.shipping_address ?? data.addresses?.shipping ?? "",
    gender: data.gender ?? data.individualDetails?.gender ?? null,
    birthday: data.birthday ?? data.individualDetails?.birthday ?? null,
    latitude: data.latitude ?? null,
    longitude: data.longitude ?? null,
    // only send photo_url if it's a real server URL, not a blob
    photo_url:
      !hasFile && data.photo && !data.photo.startsWith("blob:")
        ? data.photo
        : undefined,
  };

  if (data.customer_type === "Company") {
    flatData.contact_name = data.companyContact?.contactName || null;
    flatData.contact_phone = data.companyContact?.contactNumber || null;
    flatData.job_title = data.companyContact?.contactJobTitle || null;
  }

  console.log("[hook] Flattened payload before sending:", flatData);

  let body;
  let headers = getAuthHeaders();

  if (hasFile) {
    const formData = new FormData();
    for (const key in flatData) {
      if (flatData[key] !== undefined && flatData[key] !== null) {
        formData.append(key, flatData[key]);
      }
    }
    formData.append("photo", data.photo);
    body = formData;
    headers = getAuthHeaders(true); // skip Content-Type
    console.log("[hook] Sending FormData with file...");
  } else {
    body = JSON.stringify(flatData);
    console.log("[hook] Sending JSON body:", body);
  }

  const json = await fetcher(`${BASE_URL}/${customerId}`, {
    method: "PUT",
    headers,
    body,
  });
  console.log("[hook] Response from backend:", json);

  return json.data;
};











const deleteCustomer = async (customerId) => {
  return fetcher(`${BASE_URL}/${customerId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
};

// --- Leads (for conversion) ---
const LEADS_URL = `${API_BASE}/crm/leads`;

const fetchLeads = async () => {
  return fetcher(LEADS_URL, { headers: getAuthHeaders() });
};

const convertLead = async (leadId) => {
  return fetcher(`${BASE_URL}/convert/${leadId}`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
};

// --------------------
// HOOKS
// --------------------
export const useCustomers = () =>
  useQuery({ queryKey: ["customers"], queryFn: fetchCustomers });

export const useCustomer = (customerId) =>
  useQuery({
    queryKey: ["customers", customerId],
    queryFn: () => fetchCustomer(customerId),
    enabled: !!customerId,
  });

export const useCreateCustomer = () => {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: createCustomer, onSuccess: () => queryClient.invalidateQueries(["customers"]) });
};

export const useUpdateCustomer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateCustomer, // already returns raw customer
    onSuccess: (_, { customerId }) => {
      queryClient.invalidateQueries(["customers"]);
      queryClient.invalidateQueries(["customers", customerId]);
    },
  });
};


export const useDeleteCustomer = () => {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: deleteCustomer, onSuccess: () => queryClient.invalidateQueries(["customers"]) });
};

// Leads hooks
export const useLeads = () => useQuery({ queryKey: ["leads"], queryFn: fetchLeads });

export const useConvertLead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: convertLead, onSuccess: () => {
      queryClient.invalidateQueries(["customers"]);
      queryClient.invalidateQueries(["leads"]);
    }
  });
};
