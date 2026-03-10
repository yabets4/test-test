import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { API_BASE, getAuthHeaders, fetcher } from "../../../baseApi";

const BASE_URL = `${API_BASE}/hr/employee`;



const fetchEmployees = async () => {
  return fetcher(BASE_URL, { headers: getAuthHeaders() });
};

const fetchEmployeeById = async (employeeId) => {
  const json = await fetcher(`${BASE_URL}/${employeeId}`, { headers: getAuthHeaders() });
  try { console.debug('[frontend] GET employee response:', json); } catch (e) { }
  return json;
};

const createEmployee = async (data) => {
  const isFormData = data instanceof FormData;
  const json = await fetcher(BASE_URL, {
    method: "POST",
    headers: getAuthHeaders(isFormData),
    body: isFormData ? data : JSON.stringify(data),
  });
  try { console.debug('[frontend] POST create employee response:', json); } catch (e) { }
  return json;
};

const updateEmployee = async ({ employeeId, data }) => {
  const isFormData = data instanceof FormData;
  const json = await fetcher(`${BASE_URL}/${employeeId}`, {
    method: "PUT",
    headers: getAuthHeaders(isFormData),
    body: isFormData ? data : JSON.stringify(data),
  });
  try { console.debug('[frontend] PUT update employee response:', json); } catch (e) { }
  return json;
};

const deleteEmployee = async (employeeId) => {
  return fetcher(`${BASE_URL}/${employeeId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
};

const setEmployeeStatus = async ({ employeeId, status }) => {
  return fetcher(`${BASE_URL}/${employeeId}/status`, {
    method: 'PATCH',
    headers: getAuthHeaders(false),
    body: JSON.stringify({ status }),
  });
};

// --------------------
// REACT QUERY HOOKS
// --------------------
export const useEmployees = () =>
  useQuery({
    queryKey: ["employees"],
    queryFn: fetchEmployees,
  });

export const useEmployee = (employeeId) =>
  useQuery({
    queryKey: ["employee", employeeId],
    queryFn: () => fetchEmployeeById(employeeId),
    enabled: !!employeeId,
  });

const fetchEmployeeInfo = async () => {
  return fetcher(`${BASE_URL}/info`, { headers: getAuthHeaders() });
};

export const useEmployeeInfo = () =>
  useQuery({
    queryKey: ["employees", "info"],
    queryFn: fetchEmployeeInfo,
  });

const fetchLeaveBalances = async (employeeId) => {
  if (!employeeId) return [];
  return fetcher(`${BASE_URL}/${employeeId}/leave-balances`, { headers: getAuthHeaders() });
};

const setLeaveBalances = async ({ employeeId, balances }) => {
  return fetcher(`${BASE_URL}/${employeeId}/leave-balances`, {
    method: 'POST',
    headers: getAuthHeaders(false),
    body: JSON.stringify(balances),
  });
};

export const useLeaveBalances = (employeeId) =>
  useQuery({
    queryKey: ['employee', employeeId, 'leaveBalances'],
    queryFn: () => fetchLeaveBalances(employeeId),
    enabled: !!employeeId,
  });

export const useSetLeaveBalances = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: setLeaveBalances,
    onSuccess: (_, { employeeId }) => {
      queryClient.invalidateQueries({ queryKey: ['employee', employeeId, 'leaveBalances'] });
      queryClient.invalidateQueries({ queryKey: ['employee', employeeId] });
    },
  });
};

export const useCreateEmployee = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createEmployee,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["employees"] }),
  });
};

export const useUpdateEmployee = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateEmployee,
    onSuccess: (_, { employeeId }) => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      queryClient.invalidateQueries({ queryKey: ["employee", employeeId] });
    },
  });
};

export const useDeleteEmployee = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteEmployee,
    onSuccess: (_, employeeId) => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      queryClient.removeQueries({ queryKey: ["employee", employeeId] });
    },
  });
};

export const useSetEmployeeStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: setEmployeeStatus,
    onSuccess: (_, { employeeId }) => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      queryClient.invalidateQueries({ queryKey: ["employee", employeeId] });
    },
  });
}

const promoteEmployee = async ({ employeeId }) => {
  return fetcher(`${BASE_URL}/${employeeId}/promote`, {
    method: 'POST',
    headers: getAuthHeaders(false),
  });
};

export const usePromoteEmployee = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: promoteEmployee,
    onSuccess: (_, { employeeId }) => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      queryClient.invalidateQueries({ queryKey: ["employee", employeeId] });
    },
  });
};


// --------------------
// HELPER: Build FormData fully compatible with backend
// --------------------
export const buildEmployeeFormData = (data) => {
  const formData = new FormData();

  // --- Combine skills and certifications for backend ---
  const skillsCertifications = [];
  if (Array.isArray(data.skills)) {
    for (const skill of data.skills) {
      skillsCertifications.push({ skill_name: skill });
    }
  }
  if (Array.isArray(data.certifications)) {
    for (let i = 0; i < data.certifications.length; i++) {
      const cert = data.certifications[i] || {};
      const entry = {
        certification_name: cert.name || '',
        issued_by: cert.issuedBy || '',
        expiry_date: cert.expiryDate || ''
      };
      // If attachment is a File, append it separately. If it's an existing
      // URL (string), include it in the JSON entry so backend will keep it.
      if (cert.attachment instanceof File) {
        formData.append(`certifications[${i}][attachment]`, cert.attachment);
      } else if (typeof cert.attachment === 'string' && cert.attachment.length) {
        entry.attachment = cert.attachment;
      }
      skillsCertifications.push(entry);
    }
  }
  // Attach combined array for backend
  if (skillsCertifications.length > 0) {
    formData.append('skills_certifications', JSON.stringify(skillsCertifications));
  }

  // --- Flatten payroll fields ---
  if (data.payroll && typeof data.payroll === 'object') {
    if (data.payroll.base_salary !== undefined) formData.append('base_salary', data.payroll.base_salary);
    if (data.payroll.pay_frequency !== undefined) formData.append('pay_frequency', data.payroll.pay_frequency);
    if (data.payroll.bank_name !== undefined) formData.append('bank_name', data.payroll.bank_name);
    if (data.payroll.bank_account !== undefined) formData.append('bank_account_number', data.payroll.bank_account);
  }

  // --- Part-time interval mapping ---
  const normalizeInterval = (v) => {
    if (!v && v !== '') return null;
    const s = String(v).toLowerCase();
    if (s === 'weekly' || s === 'weekly') return 'weekly';
    if (s === 'bi-monthly' || s === 'bi_monthly' || s === 'bimonthly') return 'bi_monthly';
    if (s === 'monthly') return 'monthly';
    return s.replace(/[-\s]/g, '_');
  };

  if (data.interval) {
    const mapped = normalizeInterval(data.interval);
    if (mapped) formData.append('part_time_interval', mapped);
  }

  const normalizeEmployeeType = (v) => {
    if (!v && v !== '') return null;
    const s = String(v).toLowerCase();
    if (s.includes('full')) return 'full_time';
    if (s.includes('part')) return 'part_time';
    if (s.includes('contract')) return 'contractor';
    if (s.includes('apparent')) return 'apparent';
    return s.replace(/[-\s]/g, '_');
  };

  Object.entries(data).forEach(([key, value]) => {
    if (value === null || value === undefined) return;

    // Files
    if (key === 'profile_photo_attachment' && value instanceof File) {
      formData.append('profile_photo_attachment', value);
      return;
    }
    if (key === 'national_id_attachment' && value instanceof File) {
      formData.append('national_id_attachment', value);
      return;
    }

    // Emergency contacts array with attachments
    if (key === 'emergency_contacts' && Array.isArray(value)) {
      value.forEach((contact, index) => {
        Object.entries(contact).forEach(([contactKey, contactValue]) => {
          if (contactKey === 'attachment' && contactValue instanceof File) {
            formData.append(`emergency_contacts[${index}][attachment]`, contactValue);
          } else if (contactValue !== undefined && contactValue !== null) {
            formData.append(`emergency_contacts[${index}][${contactKey}]`, contactValue);
          }
        });
      });
      return;
    }

    // Skip certifications and skills (handled above)
    if (key === 'certifications' || key === 'skills') return;

    // Payroll object (already flattened above)
    if (key === 'payroll') return;

    // part_time_schedule object
    if (key === 'part_time_schedule' && typeof value === 'object') {
      formData.append(key, JSON.stringify(value));
      return;
    }

    // Simple fields
    // Normalize employee_type before sending
    if (key === 'employee_type') {
      const normalized = normalizeEmployeeType(value);
      if (normalized) formData.append('employee_type', normalized);
      else formData.append('employee_type', value);
      return;
    }

    formData.append(key, value);
  });

  return formData;
};
