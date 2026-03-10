import { useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE, fetcher, getAuthHeaders } from '../../../baseApi';

const BASE = `${API_BASE}/hr`;
const ASSET_BASE = `${API_BASE}/inventory/fixed-assets`;

async function fetchEmployees() {
  const res = await fetcher(`${BASE}/employee`, { headers: getAuthHeaders() });
  return res.data ?? res;
}

async function fetchAssignments() {
  const res = await fetcher(`${BASE}/assigned-tools`, { headers: getAuthHeaders() });
  return res.data ?? res;
}

async function fetchAssets() {
  const res = await fetcher(ASSET_BASE, { headers: getAuthHeaders() });
  return res.data ?? res;
}

async function postAssignment(body) {
  return fetcher(`${BASE}/assigned-tools`, {
    method: 'POST',
    headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {}),
  });
}

async function putAssignment({ id, data }) {
  return fetcher(`${BASE}/assigned-tools/${id}`, {
    method: 'PUT',
    headers: { ...getAuthHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify(data || {}),
  });
}

async function deleteAssignment(id) {
  return fetcher(`${BASE}/assigned-tools/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
}

export default function useAssetAssignments() {
  const qc = useQueryClient();

  const employeesQuery = useQuery({ queryKey: ['hr', 'asset', 'employees'], queryFn: fetchEmployees });
  const assignmentsQuery = useQuery({ queryKey: ['hr', 'asset', 'assignments'], queryFn: fetchAssignments });
  const assetsQuery = useQuery({ queryKey: ['hr', 'asset', 'library'], queryFn: fetchAssets });

  const createMutation = useMutation({
    mutationFn: postAssignment,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['hr', 'asset', 'assignments'] });
      qc.invalidateQueries({ queryKey: ['hr', 'asset', 'library'] });
    }
  });

  const updateMutation = useMutation({
    mutationFn: putAssignment,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['hr', 'asset', 'assignments'] });
      qc.invalidateQueries({ queryKey: ['hr', 'asset', 'library'] });
    }
  });

  const statusMap = {
    'available': 'Available',
    'assigned': 'Assigned',
    'maintenance': 'Maintenance',
    'disposed': 'Disposed'
  };

  const employees = employeesQuery?.data && Array.isArray(employeesQuery.data) ? employeesQuery.data.map(emp => ({ id: emp.employee_id, name: `${emp.first_name} ${emp.last_name}` })) : [];

  const assignments = (assignmentsQuery?.data && Array.isArray(assignmentsQuery.data)) ? assignmentsQuery.data.map(tool => {
    return {
      id: tool.id,
      asset: {
        id: tool.asset_id,
        name: tool.asset_name,
        type: tool.asset_type || 'General',
        serialNumber: tool.serial_number || 'N/A'
      },
      employee: { id: tool.employee_id, name: tool.employee_name || 'Individual' },
      assignmentDate: tool.assignment_date ? String(tool.assignment_date).slice(0, 10) : null,
      returnDate: tool.return_date ? String(tool.return_date).slice(0, 10) : null,
      status: statusMap[tool.status] || tool.status,
      notes: tool.notes,
      raw: tool,
    };
  }) : [];

  const assets = (assetsQuery?.data && Array.isArray(assetsQuery.data)) ? assetsQuery.data.map(a => ({
    id: a.asset_id,
    name: a.asset_name,
    status: a.status,
    type: a.category,
    serialNumber: a.serial_number
  })) : [];

  const loading = employeesQuery.isLoading || assignmentsQuery.isLoading || assetsQuery.isLoading;
  const error = employeesQuery.error || assignmentsQuery.error || assetsQuery.error;

  const createAssignment = async (formData) => {
    const payload = {
      employee_id: formData.employeeId,
      asset_id: formData.assetId,
      assignment_date: formData.assignmentDate,
      return_date: formData.returnDate || null,
      status: String(formData.status).toLowerCase() === 'assigned' ? 'assigned' : String(formData.status).toLowerCase(),
      notes: formData.notes || '',
    };
    if (payload.status === 'Available') payload.status = 'available'; // Safety normalization
    return createMutation.mutateAsync(payload);
  };

  const updateAssignment = async (id, formData) => {
    const payload = {
      employee_id: formData.employeeId,
      assignment_date: formData.assignmentDate,
      return_date: formData.returnDate,
      status: String(formData.status).toLowerCase(),
      notes: formData.notes,
    };
    return updateMutation.mutateAsync({ id, data: payload });
  };

  return {
    loading,
    error,
    assignments,
    employees,
    assets,
    refresh: () => qc.invalidateQueries({ queryKey: ['hr', 'asset'] }),
    createAssignment,
    updateAssignment,
    createMutation,
    updateMutation
  };
}
