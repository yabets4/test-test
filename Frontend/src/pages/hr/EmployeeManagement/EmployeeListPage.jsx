// pages/hr/EmployeeManagement/EmployeeListPage.jsx

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { PlusCircle, Users, Search, Filter, Briefcase, Zap, Sparkles } from 'lucide-react';
import Button from '../../../components/ui/Button';

// React Query hooks
import { useEmployees, useDeleteEmployee, useSetEmployeeStatus, usePromoteEmployee } from '../hooks/useEmployees.js';

import EmployeeFilters from './List/EmployeeFilters.jsx';
import EmployeeTableWithPagination from './List/EmployeeTableWithPagination.jsx';
import StatusInfoSection from './List/StatusInfoSection.jsx';
import ConfirmationModal from './List/ConfirmationModal.jsx';
import Alert from '../../../components/ui/Alert.jsx';

const EmployeeListPage = () => {
  const navigate = useNavigate();

  // UI state
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  // React Query
  const { data: employeesResponse, isFetching, error } = useEmployees();

  const { mutateAsync: deleteEmployee, isLoading: isDeleting } = useDeleteEmployee();
  const { mutateAsync: setEmployeeStatus, isLoading: isChangingStatus } = useSetEmployeeStatus();
  const { mutateAsync: promoteEmployee, isLoading: isPromoting } = usePromoteEmployee();

  const [alertState, setAlertState] = useState(null);
  const [modalActionType, setModalActionType] = useState('');

  const employees = employeesResponse?.data || [];
  const loading = isFetching || isDeleting || isChangingStatus || isPromoting;

  // Pagination
  const employeesPerPage = 10;
  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = filterDepartment ? emp.department === filterDepartment : true;
    const matchesStatus = filterStatus ? emp.status === filterStatus : true;
    return matchesSearch && matchesDepartment && matchesStatus;
  });

  const totalPages = Math.ceil(filteredEmployees.length / employeesPerPage);
  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * employeesPerPage,
    currentPage * employeesPerPage
  );

  // Handlers
  const handlePageChange = (page) => setCurrentPage(page);

  const handleCloseConfirmModal = () => {
    setShowConfirmModal(false);
    setSelectedEmployee(null);
    setModalActionType('');
  };

  const confirmAction = (employee) => {
    const action = employee.status === 'active' ? 'deactivate' : 'activate';
    setSelectedEmployee(employee);
    setModalActionType(action);
    setShowConfirmModal(true);
  };

  const handlePromote = (employee) => {
    setSelectedEmployee(employee);
    setModalActionType('promote');
    setShowConfirmModal(true);
  };

  const handleConfirmModalAction = async () => {
    if (!selectedEmployee) return;
    try {
      if (modalActionType === 'deactivate' || modalActionType === 'activate') {
        const newStatus = modalActionType === 'deactivate' ? 'inactive' : 'active';
        const employeeId = selectedEmployee.employee_id || selectedEmployee.id || selectedEmployee;
        await setEmployeeStatus({ employeeId, status: newStatus });
      } else if (modalActionType === 'promote') {
        const employeeId = selectedEmployee.employee_id || selectedEmployee.id || selectedEmployee;
        const res = await promoteEmployee({ employeeId });
        if (res.success) {
          setAlertState({ type: 'success', title: 'Success', message: res.message });
        }
      } else {
        const employeeId = selectedEmployee.employee_id || selectedEmployee.id || selectedEmployee;
        await deleteEmployee(employeeId);
        setAlertState({ type: 'success', title: 'Success', message: 'Employee deleted successfully' });
      }
      handleCloseConfirmModal();
    } catch (err) {
      let msg = err.message || "Action failed";
      try {
        const parsed = JSON.parse(msg);
        if (parsed && parsed.message) msg = parsed.message;
      } catch (e) { }
      setAlertState({ type: 'error', title: 'Action Failed', message: msg });
      handleCloseConfirmModal();
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilterDepartment('');
    setFilterStatus('');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 p-4 sm:p-8 lg:p-12 relative overflow-hidden transition-colors duration-500">
      {/* Background Orbs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-blue-500/10 blur-[120px] rounded-full"
        />
        <motion.div
          animate={{ scale: [1, 1.3, 1], rotate: [0, -120, 0], opacity: [0.2, 0.4, 0.2] }}
          transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
          className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-indigo-500/10 blur-[120px] rounded-full"
        />
      </div>

      <div className="relative z-10 max-w-[1600px] mx-auto">
        <AnimatePresence>
          {alertState && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] w-full max-w-xl px-4"
            >
              <Alert {...alertState} onClose={() => setAlertState(null)} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header Section */}
        <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-12 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl rounded-2xl border border-white dark:border-slate-700 shadow-xl">
                <Users className="w-8 h-8 text-blue-600 dark:text-blue-400" />
              </div>
              <h1 className="text-4xl lg:text-5xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter leading-none">
                Identity <span className="text-blue-600 dark:text-blue-400">Registry</span>
              </h1>
            </div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-[0.2em] italic flex items-center gap-2 pl-1">
              <Sparkles size={14} className="text-blue-500" /> Central Intelligence Node / Personnel Management
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-full lg:w-auto"
          >
            <Link to="/hr/new-employees">
              <motion.button
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="w-full lg:w-auto px-8 py-4 bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-xs tracking-widest italic rounded-2xl shadow-2xl flex items-center justify-center gap-3 group transition-all"
              >
                <PlusCircle className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                Enroll New Personnel
              </motion.button>
            </Link>
          </motion.div>
        </header>

        {/* Action Center (Filters) */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <EmployeeFilters
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            filterDepartment={filterDepartment}
            setFilterDepartment={setFilterDepartment}
            filterStatus={filterStatus}
            setFilterStatus={setFilterStatus}
            clearFilters={clearFilters}
          />
        </motion.div>

        {/* Data Matrix (Table) */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-12"
        >
          <EmployeeTableWithPagination
            employees={paginatedEmployees}
            loading={loading}
            error={error}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            confirmAction={confirmAction}
            onPromote={handlePromote}
          />
        </motion.div>

        {/* Logistics Information */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <StatusInfoSection />
        </motion.div>

        {/* Verification Gateway (Modal) */}
        <ConfirmationModal
          isOpen={showConfirmModal}
          onClose={handleCloseConfirmModal}
          selectedEmployee={
            selectedEmployee
              ? { ...selectedEmployee, fullName: selectedEmployee.fullName || selectedEmployee.name || selectedEmployee?.full_name }
              : null
          }
          modalActionType={modalActionType}
          onConfirm={handleConfirmModalAction}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default EmployeeListPage;
