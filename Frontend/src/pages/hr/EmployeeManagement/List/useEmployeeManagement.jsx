import { useState, useEffect, useCallback, useMemo } from 'react';

import { fetcher } from "../../../baseApi";

const API_BASE = "http://127.0.0.1:5001/api/tenant/hr"; // adjust if needed

export const useEmployeeManagement = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('');
  const [filterStatus, setFilterStatus] = useState('active');

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [modalActionType, setModalActionType] = useState('');

  /** Get session headers */
  const getSessionHeaders = () => {
    const session = localStorage.getItem('session');
    if (!session) return null;
    const { token, company } = JSON.parse(session);
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      'X-Company': company,
    };
  };

  /** Load all employees (client-side filtering/pagination) */
  const loadEmployees = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const headers = getSessionHeaders();
      if (!headers) throw new Error("No session found");

      const json = await fetcher(`${API_BASE}/employee`, { headers });

      if (!json.success) throw new Error(json.message || "Failed to fetch employees");

      // Map backend response to frontend-friendly structure
      const allEmployees = (json.data || []).map(emp => ({
        id: emp.employee_id || 'N/A',                // EMP000001
        fullName: emp.name || 'N/A',        // Mikias Bekele
        jobTitle: emp.job_title || 'N/A',   // Software Engineer
        department: emp.department || 'General',
        status: emp.status || '',
        email: emp.email,
        phoneNumber: emp.phone_number,
        location: emp.work_location || emp.location || null,
      }));
      console.log(allEmployees);


      setEmployees(allEmployees);
      setTotalPages(Math.ceil(allEmployees.length / itemsPerPage));
    } catch (err) {
      setError(err.message || 'Failed to fetch employees.');
    } finally {
      setLoading(false);
    }
  }, [itemsPerPage]);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  /** Update employee status */
  const updateEmployeeStatus = async (employeeId, newStatus) => {
    try {
      const headers = getSessionHeaders();
      if (!headers) throw new Error("No session found");

      const json = await fetcher(`${API_BASE}/employee/${employeeId}/status`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ status: newStatus }),
      });

      if (!json.success) throw new Error(json.message || "Failed to update employee");

      return { success: true, newStatus };
    } catch (err) {
      throw new Error(err.message || "Update failed");
    }
  };

  /** Modal & Confirm Actions */
  const handlePageChange = (page) => setCurrentPage(page);

  const confirmAction = (employee, actionType) => {
    setSelectedEmployee(employee);
    setModalActionType(actionType);
    setShowConfirmModal(true);
  };

  const handleCloseConfirmModal = () => {
    setShowConfirmModal(false);
    setSelectedEmployee(null);
  };

  const handleConfirmModalAction = async () => {
    if (!selectedEmployee) return;
    setLoading(true);
    try {
      const newStatus = modalActionType === 'deactivate' ? 'inactive' : 'active';
      await updateEmployeeStatus(selectedEmployee.id, newStatus);

      // Optimistic UI update
      setEmployees(prev =>
        prev.map(emp =>
          emp.id === selectedEmployee.id ? { ...emp, status: newStatus } : emp
        )
      );
      handleCloseConfirmModal();
    } catch (err) {
      setError(`Failed to ${modalActionType} employee. ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  /** Clear filters */
  const clearFilters = () => {
    setSearchTerm('');
    setFilterDepartment('');
    setFilterStatus('active');
    setCurrentPage(1);
  };

  /** Client-side filtering */
  const filteredEmployees = useMemo(() => {
    return employees.filter(emp =>
      emp.fullName.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (filterDepartment ? emp.department === filterDepartment : true) &&
      (filterStatus ? emp.status === filterStatus : true)
    );
  }, [employees, searchTerm, filterDepartment, filterStatus]);

  /** Client-side pagination */
  const paginatedEmployees = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return filteredEmployees.slice(start, end);
  }, [filteredEmployees, currentPage, itemsPerPage]);

  useEffect(() => {
    setTotalPages(Math.ceil(filteredEmployees.length / itemsPerPage));
  }, [filteredEmployees, itemsPerPage]);

  return {
    employees: paginatedEmployees,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    filterDepartment,
    setFilterDepartment,
    filterStatus,
    setFilterStatus,
    currentPage,
    totalPages,
    handlePageChange,
    showConfirmModal,
    selectedEmployee,
    modalActionType,
    confirmAction,
    handleCloseConfirmModal,
    handleConfirmModalAction,
    clearFilters,
    reloadEmployees: loadEmployees, // optional manual reload
  };
};
