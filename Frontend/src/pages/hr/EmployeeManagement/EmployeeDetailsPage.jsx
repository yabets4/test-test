// pages/hr/EmployeeManagement/EmployeeDetailsPage.jsx

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { API_HOST } from '../../../baseApi';
import Button from '../../../components/ui/Button';
import Card from '../../../components/ui/Card';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import {
  User, ArrowLeft, AlertCircle, UserCog, Briefcase, Star, DollarSign,
  Sparkles, ShieldCheck, Activity, Award, Heart, Shield, Fingerprint, MapPin
} from 'lucide-react';

// Sub-components
import EmployeeDetailsHeader from './Details/EmployeeDetailsHeader';
import PersonalInformation from './Details/PersonalInformation';
import EmploymentDetails from './Details/EmploymentDetails';
import EmergencyContacts from './Details/EmergencyContacts';
import SkillsAndCertifications from './Details/SkillsAndCertifications';
import Documents from './Details/Documents';
import PayrollSummary from './Details/PayrollSummary';
import AttendanceSummary from './Details/AttendanceSummary';
import LeaveBalances from './Details/LeaveBalances';
import PerformanceSnapshot from './Details/PerformanceSnapshot';
import AssignedAssets from './Details/AssignedAssets';

// React Query hook
import { useEmployee } from '../hooks/useEmployees';

const EmployeeDetailsPage = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('Overview');

  // Fetch employee using your hook
  const { data: employeeResponse, isLoading, error } = useEmployee(id);

  // Tab definitions
  const tabs = [
    { id: 'Overview', label: 'Identity Brief', icon: Fingerprint, color: 'blue' },
    { id: 'Career', label: 'Mission & Assets', icon: Briefcase, color: 'indigo' },
    { id: 'HR', label: 'Operational Growth', icon: Star, color: 'amber' },
    { id: 'Financials', label: 'Fiscal Specs', icon: DollarSign, color: 'emerald' },
  ];

  const d = employeeResponse?.data || null;
  const formatISO = (val) => {
    if (!val) return null;
    if (typeof val !== 'string') return val;
    const isoLike = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/;
    try {
      if (!isoLike.test(val)) return val;
      const dt = new Date(val);
      if (Number.isNaN(dt.getTime())) return val;
      return dt.toLocaleDateString();
    } catch (e) {
      return val;
    }
  };
  const toAbs = (p) => {
    if (!p) return null;
    if (typeof p === 'string' && p.startsWith('/uploads')) return `${API_HOST}${p}`;
    return p;
  };

  const mappedEmployee = d ? {
    fullName: d.name || '',
    employeeId: d.employee_id || d.employeeId || '',
    email: d.email || '',
    phoneNumber: d.phone_number || d.phone || '',
    gender: d.gender || '',
    maritalStatus: d.marital_status || '',
    nationality: d.nationality || '',
    profilePhoto: toAbs(d.profile_photo_url || null),
    dateOfBirth: formatISO(d.date_of_birth) || null,
    address: d.address || '',
    department: d.department || '',
    jobTitle: d.job_title || '',
    jobLevelId: d.job_level_id || '',
    jobLevelName: d.job_level_name || '',
    workLocation: d.work_location || '',
    hireDate: formatISO(d.hire_date) || null,
    employeeType: d.employee_type || '',
    contractType: d.contract_type || '',
    status: d.status || '',
    reportsTo: d.reports_to || d.deputy_manager || null,
    payroll: {
      base_salary: d.payroll?.base_salary || d.base_salary || null,
      pay_frequency: d.payroll?.pay_frequency || d.pay_frequency || null,
      bank_name: d.payroll?.bank_name || d.bank_name || null,
      bank_account: d.payroll?.bank_account || d.payroll?.bank_account_number || d.bank_account || null,
    },
    skills: Array.isArray(d.skills) ? d.skills : [],
    certifications: Array.isArray(d.certifications) ? d.certifications.map(c => ({
      name: c.certification_name || c.name || '',
      issuedBy: c.issued_by || c.issuedBy || '',
      expiryDate: formatISO(c.expiry_date || c.expiryDate) || null,
      attachment: toAbs(c.attachment || null),
    })) : [],
    emergencyContacts: Array.isArray(d.emergency_contacts) ? d.emergency_contacts.map(ec => ({
      name: ec.contact_name || ec.name || '',
      relationship: ec.relationship || '',
      phone: ec.phone || ec.phone_number || '',
      national_id: ec.national_id_number || ec.national_id || null,
      attachment: toAbs(ec.attachment || ec.national_id_attachment || null),
    })) : [],
    documents: Array.isArray(d.documents) ? d.documents.map(doc => ({ ...doc, url: toAbs(doc.url || doc.path || doc.attachment || null) })) : (d.documents || []),
    attendanceSummary: d.attendance_summary || d.attendanceSummary || {},
    leaveBalances: d.leave_balances || d.leaveBalances || [],
    performance: d.performance || {},
    assignedAssets: d.assigned_assets || d.assignedAssets || [],
  } : null;

  const payrollForUI = mappedEmployee ? {
    baseSalary: mappedEmployee.payroll?.base_salary ? Number(mappedEmployee.payroll.base_salary) : null,
    payFrequency: mappedEmployee.payroll?.pay_frequency || null,
    bankName: mappedEmployee.payroll?.bank_name || null,
    bankAccount: mappedEmployee.payroll?.bank_account || null,
  } : {};

  const attendanceForUI = mappedEmployee ? {
    presentDays: mappedEmployee.attendanceSummary?.present_days || mappedEmployee.attendanceSummary?.presentDays || 0,
    lateOccasions: mappedEmployee.attendanceSummary?.late_occasions || mappedEmployee.attendanceSummary?.lateOccasions || 0,
    absentDays: mappedEmployee.attendanceSummary?.absent_days || mappedEmployee.attendanceSummary?.absentDays || 0,
  } : {};

  const leaveBalancesForUI = mappedEmployee ? (Array.isArray(mappedEmployee.leaveBalances) ? mappedEmployee.leaveBalances : []).map((lb) => ({
    type: lb.leave_type || lb.type || lb.leaveType || 'Unknown',
    totalDays: lb.total_days ?? lb.totalDays ?? lb.total ?? 0,
    remainingDays: lb.remaining_days ?? lb.remainingDays ?? lb.remaining ?? 0,
  })) : [];

  if (isLoading) return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center p-8">
      <LoadingSpinner size="lg" className="text-blue-500" />
      <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-slate-400 italic">Accessing Identity Grid...</p>
    </div>
  );

  if (error || !mappedEmployee) return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-8">
      <div className="max-w-md w-full bg-white/40 dark:bg-slate-800/40 backdrop-blur-xl border border-white dark:border-slate-700 p-10 rounded-[3rem] shadow-2xl text-center">
        <div className="w-20 h-20 bg-rose-500/10 rounded-3xl flex items-center justify-center mx-auto mb-6 text-rose-500 border border-rose-500/20">
          <AlertCircle size={40} />
        </div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter mb-4">Grid Error</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-8 uppercase tracking-widest">
          {error ? error.message : "Employee credentials not found in high-security grid."}
        </p>
        <Link to="/hr/employees">
          <button className="w-full py-4 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-black uppercase text-xs tracking-widest italic">
            Return to Directory
          </button>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300 pb-32 overflow-hidden">
      {/* Background Dynamics */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-blue-100/30 via-transparent to-transparent dark:from-blue-900/10 pointer-events-none z-0"></div>
      <div className="absolute top-[-10%] right-[-5%] w-[45%] h-[45%] rounded-full bg-blue-400/5 blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-5%] left-[-5%] w-[40%] h-[40%] rounded-full bg-indigo-400/5 blur-[100px] pointer-events-none z-0"></div>

      <main className="relative z-10 container mx-auto px-4 sm:px-6 py-12 max-w-7xl">

        {/* Header Actions */}
        <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div className="flex items-center gap-6">
            <Link to="/hr/employees">
              <motion.button
                whileHover={{ scale: 1.1, x: -5 }}
                whileTap={{ scale: 0.9 }}
                className="p-4 bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl border border-white dark:border-slate-700 rounded-2xl text-slate-400 hover:text-blue-500 transition-colors shadow-lg"
              >
                <ArrowLeft size={20} />
              </motion.button>
            </Link>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="px-2 py-0.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[9px] font-black uppercase tracking-widest border border-blue-500/20 italic font-mono">
                  Identity Profile
                </span>
                <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-widest border italic ${mappedEmployee.status === 'Active' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' : 'bg-rose-500/10 text-rose-600 border-rose-500/20'}`}>
                  {mappedEmployee.status}
                </span>
              </div>
              <h1 className="text-3xl font-black text-slate-900 dark:text-white uppercase italic tracking-tighter">
                Target <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500">Intelligence</span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto">
            <Link to={`/hr/employees/edit/${mappedEmployee.employeeId}`} className="flex-1 md:flex-none">
              <motion.button
                whileHover={{ scale: 1.05, translateY: -2 }}
                whileTap={{ scale: 0.95 }}
                className="w-full px-8 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black uppercase text-[10px] tracking-widest italic flex items-center justify-center gap-3 transition-all shadow-xl shadow-blue-500/20"
              >
                <UserCog size={18} /> Update Records
              </motion.button>
            </Link>
          </div>
        </header>

        {/* Hero Profile Block */}
        <EmployeeDetailsHeader employee={mappedEmployee} />

        {/* Navigation Hub */}
        <nav className="mb-12 flex flex-wrap items-center gap-3 p-2 bg-white/30 dark:bg-slate-800/30 backdrop-blur-3xl border border-white dark:border-slate-700/50 rounded-[2.5rem] w-fit shadow-xl">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <motion.button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                whileHover={{ y: -2 }}
                className={`
                                    flex items-center gap-3 px-6 py-3.5 rounded-[1.8rem] text-[10px] font-black uppercase tracking-widest transition-all italic
                                    ${isActive
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-xl scale-105 z-10'
                    : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                  }
                                `}
              >
                <Icon size={16} strokeWidth={isActive ? 2.5 : 2} />
                {tab.label}
              </motion.button>
            );
          })}
        </nav>

        {/* Dynamic Content Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
            className="space-y-12"
          >
            {activeTab === 'Overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-10">
                  <PersonalInformation employee={mappedEmployee} />
                </div>
                <div className="space-y-10">
                  <EmploymentDetails employee={mappedEmployee} />
                  <EmergencyContacts contacts={mappedEmployee.emergencyContacts} />
                </div>
              </div>
            )}

            {activeTab === 'Career' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-10">
                  <SkillsAndCertifications skills={mappedEmployee.skills} certifications={mappedEmployee.certifications} />
                </div>
                <div className="space-y-10">
                  <AssignedAssets assets={mappedEmployee.assignedAssets} employeeId={mappedEmployee.employeeId} />
                  <Documents documents={mappedEmployee.documents} />
                </div>
              </div>
            )}

            {activeTab === 'HR' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                <AttendanceSummary attendance={attendanceForUI} employeeId={mappedEmployee.employeeId} />
                <LeaveBalances leaveBalances={leaveBalancesForUI} employeeId={mappedEmployee.employeeId} />
                <PerformanceSnapshot performance={mappedEmployee.performance} employeeId={mappedEmployee.employeeId} />
              </div>
            )}

            {activeTab === 'Financials' && (
              <div className="max-w-4xl mx-auto">
                <PayrollSummary payroll={payrollForUI} employeeId={mappedEmployee.employeeId} />
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Legend Grid */}
        <footer className="mt-24 flex flex-col md:flex-row justify-between items-center border-t border-slate-200 dark:border-slate-800 pt-10 gap-6">
          <div className="flex items-center gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest italic">
            <Shield size={14} className="text-blue-500" /> Identity Logic Verified via Grid Protocols
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-[9px] font-bold text-slate-300 dark:text-slate-600 uppercase tracking-widest italic">
              <Fingerprint size={12} /> Biometric Sync
            </div>
            <div className="flex items-center gap-2 text-[9px] font-bold text-slate-300 dark:text-slate-600 uppercase tracking-widest italic">
              <Activity size={12} /> Pulse Monitoring
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default EmployeeDetailsPage;
