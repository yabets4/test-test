// pages/OnboardingManagement/OnboardingTemplatePage.jsx

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/input';
import Select from '../../../components/ui/Select';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import { FileText, ArrowLeft, Plus, Trash2, Save, X, ListTodo, Info, AlertTriangle, Briefcase, UserCheck, CheckSquare, Calendar, Users } from 'lucide-react';
import { useOnboardingTemplates, useCreateOnboardingTemplate, useUpdateOnboardingTemplate, useDeleteOnboardingTemplate } from '../hooks/useOnboarding';

const OnboardingTemplatePage = () => {
  const { id } = useParams();
  const isNew = id === 'new' || !id;
  const navigate = useNavigate();
  const BASE_ROUTE = '/hr/onboarding';

  const { data: templatesRes, isLoading: loadingTemplates, refetch: refetchTemplates } = useOnboardingTemplates();
  const createTemplateMut = useCreateOnboardingTemplate();
  const updateTemplateMut = useUpdateOnboardingTemplate();
  const deleteTemplateMut = useDeleteOnboardingTemplate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', department_id: 'General', employee_type: 'all' });
  const [templateTasks, setTemplateTasks] = useState([]);
  const [newTask, setNewTask] = useState({
    task_name: '',
    assigned_department_id: 'HR',
    due_in_days: 1,
    priority_level: 'medium',
    requires_blocking: true
  });

  useEffect(() => {
    if (!isNew && templatesRes) {
      const templates = Array.isArray(templatesRes.data) ? templatesRes.data : (Array.isArray(templatesRes) ? templatesRes : []);
      const tpl = templates.find(t => (t.id && t.id.toString() === id.toString()) || (t.template_id && t.template_id.toString() === id.toString()));
      if (tpl) {
        setFormData({
          name: tpl.name || '',
          description: tpl.description || '',
          department_id: tpl.department_id || 'General',
          employee_type: tpl.employee_type || 'all'
        });
        setTemplateTasks(Array.isArray(tpl.tasks) ? tpl.tasks.map(t => ({
          id: t.id || `task-${Date.now()}-${Math.random()}`,
          task_name: t.task_name || t.name,
          assigned_department_id: t.assigned_department_id || t.assignedTo || 'HR',
          due_in_days: t.due_in_days || t.dueDateOffsetDays || 1,
          priority_level: t.priority_level || 'medium',
          requires_blocking: t.requires_blocking !== undefined ? t.requires_blocking : true,
          status: t.status || 'pending'
        })) : []);
      }
    }
  }, [id, templatesRes, isNew]);

  const addTask = () => {
    if (!newTask.task_name || newTask.task_name.trim() === '') {
      setError('Task name is required.');
      return;
    }
    setError(null);
    const task = {
      id: `task-${Date.now()}-${Math.random()}`,
      task_name: newTask.task_name.trim(),
      assigned_department_id: newTask.assigned_department_id,
      due_in_days: Number(newTask.due_in_days) || 1,
      priority_level: newTask.priority_level,
      requires_blocking: newTask.requires_blocking,
      status: 'pending'
    };
    setTemplateTasks(prev => [...prev, task]);
    setNewTask({
      task_name: '',
      assigned_department_id: 'HR',
      due_in_days: 1,
      priority_level: 'medium',
      requires_blocking: true
    });
  };

  const removeTask = (taskId) => setTemplateTasks(prev => prev.filter(t => t.id !== taskId));

  const handleSave = async () => {
    setLoading(true);
    setError(null);
    if (!formData.name.trim()) {
      setError('Template Name is required.');
      setLoading(false);
      return;
    }
    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description || '',
        department_id: formData.department_id,
        employee_type: formData.employee_type,
        tasks: templateTasks.map(({ id, ...rest }) => ({ ...rest }))
      };

      if (isNew) {
        await createTemplateMut.mutateAsync(payload);
      } else {
        await updateTemplateMut.mutateAsync({ id, data: payload });
      }
      refetchTemplates && refetchTemplates();
      navigate(BASE_ROUTE);
    } catch (err) {
      setError(err.message || 'Failed to save template. Please try again.');
    } finally { setLoading(false); }
  };

  const handleDelete = async () => {
    if (isNew) return;
    if (!window.confirm('Are you sure you want to delete this template? This will not affect existing onboarding processes.')) return;
    setLoading(true);
    setError(null);
    try {
      await deleteTemplateMut.mutateAsync(id);
      refetchTemplates && refetchTemplates();
      navigate(BASE_ROUTE);
    } catch (err) {
      setError(err.message || 'Failed to delete the template.');
    } finally { setLoading(false); }
  };

  if (loadingTemplates) return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
      <LoadingSpinner />
    </div>
  );

  const assignedToOptions = [
    { value: 'HR', label: 'HR Department' },
    { value: 'IT', label: 'IT Department' },
    { value: 'Manager', label: 'Line Manager' },
    { value: 'Employee', label: 'New Hire' },
    { value: 'Finance', label: 'Finance' },
    { value: 'Operations', label: 'Operations' }
  ];

  const priorityOptions = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'critical', label: 'Critical' }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 relative font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300">
      <div className="relative z-10 container mx-auto px-4 max-w-5xl py-10">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <Button
              variant="ghost"
              onClick={() => navigate(BASE_ROUTE)}
              className="mb-2 pl-0 hover:text-blue-600 dark:hover:text-blue-400 text-slate-500 flex items-center gap-2"
            >
              <ArrowLeft size={16} /> Back to Dashboard
            </Button>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl text-white">
                {isNew ? <Plus size={24} /> : <FileText size={24} />}
              </div>
              {isNew ? 'Create Template' : 'Edit Template'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {!isNew && (
              <Button variant="danger" onClick={handleDelete} disabled={loading}>
                <Trash2 className="w-4 h-4 mr-2" /> Delete
              </Button>
            )}
            <Button variant="primary" onClick={handleSave} disabled={loading}>
              <Save className="w-4 h-4 mr-2" />
              {loading ? 'Saving...' : 'Save Template'}
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Details */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-xl border border-slate-100 dark:border-slate-700">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-800 dark:text-white">
                <Info className="text-blue-500" size={20} />
                Template Configuration
              </h3>

              <div className="space-y-4">
                <Input
                  label="Template Name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                />

                <Select
                  label="Target Department"
                  value={formData.department_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, department_id: e.target.value }))}
                  options={[
                    { value: 'General', label: 'All Departments' },
                    { value: 'HR', label: 'HR' },
                    { value: 'IT', label: 'IT' },
                    { value: 'Finance', label: 'Finance' },
                    { value: 'Operations', label: 'Operations' },
                    { value: 'Engineering', label: 'Engineering' }
                  ]}
                />

                <Select
                  label="Employee Type"
                  value={formData.employee_type}
                  onChange={(e) => setFormData(prev => ({ ...prev, employee_type: e.target.value }))}
                  options={[
                    { value: 'all', label: 'All Employees' },
                    { value: 'full_time', label: 'Full-Time' },
                    { value: 'contractor', label: 'Contractor' },
                    { value: 'intern', label: 'Intern' }
                  ]}
                />

                <div>
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea
                    className="w-full border dark:border-slate-600 rounded-xl p-3 bg-slate-50 dark:bg-slate-700/50"
                    rows={4}
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Tasks */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 overflow-hidden">
              <div className="p-6 border-b dark:border-slate-700 bg-slate-50/50 dark:bg-slate-700/30 flex justify-between items-center">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <CheckSquare className="text-emerald-500" size={20} />
                  SLA & Workflow Steps
                </h3>
              </div>

              <div className="p-6">
                {/* New Task Form */}
                <div className="bg-slate-50 dark:bg-slate-700/30 border dark:border-slate-700 rounded-xl p-4 mb-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <Input
                      label="Task Name"
                      placeholder="e.g. Identity Card Issuance"
                      value={newTask.task_name}
                      onChange={(e) => setNewTask(prev => ({ ...prev, task_name: e.target.value }))}
                    />
                    <Select
                      label="Owner Department"
                      value={newTask.assigned_department_id}
                      onChange={(e) => setNewTask(prev => ({ ...prev, assigned_department_id: e.target.value }))}
                      options={assignedToOptions}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                    <Input
                      label="Due in Days"
                      type="number"
                      value={newTask.due_in_days}
                      onChange={(e) => setNewTask(prev => ({ ...prev, due_in_days: e.target.value }))}
                    />
                    <Select
                      label="Priority"
                      value={newTask.priority_level}
                      onChange={(e) => setNewTask(prev => ({ ...prev, priority_level: e.target.value }))}
                      options={priorityOptions}
                    />
                    <div className="flex items-center gap-2 mt-8">
                      <input
                        type="checkbox"
                        checked={newTask.requires_blocking}
                        onChange={(e) => setNewTask(prev => ({ ...prev, requires_blocking: e.target.checked }))}
                        className="w-4 h-4"
                      />
                      <label className="text-sm font-medium">Blocking Task</label>
                    </div>
                  </div>
                  <Button variant="primary" onClick={addTask} className="w-full">
                    <Plus size={16} className="mr-2" /> Add Step to Pipeline
                  </Button>
                </div>

                {/* Task List */}
                <div className="space-y-3">
                  {templateTasks.length > 0 ? (
                    templateTasks.map((t, index) => (
                      <div key={t.id} className="group flex items-center justify-between p-4 bg-white dark:bg-slate-700 border dark:border-slate-600 rounded-xl hover:border-blue-500 transition-all">
                        <div className="flex items-start gap-4">
                          <div className="bg-slate-100 dark:bg-slate-600 w-8 h-8 flex items-center justify-center rounded-lg font-bold text-sm">
                            {index + 1}
                          </div>
                          <div>
                            <h5 className="font-semibold">{t.task_name}</h5>
                            <div className="flex gap-3 mt-1">
                              <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${t.priority_level === 'critical' ? 'bg-red-100 text-red-700' :
                                  t.priority_level === 'high' ? 'bg-orange-100 text-orange-700' :
                                    'bg-slate-100 text-slate-600'
                                }`}>
                                {t.priority_level}
                              </span>
                              <span className="text-xs text-slate-500">Owner: {t.assigned_department_id}</span>
                              <span className="text-xs text-slate-500">SLA: {t.due_in_days} days</span>
                              {t.requires_blocking && (
                                <span className="text-xs text-blue-600 font-medium flex items-center gap-1">
                                  <AlertTriangle size={12} /> Blocking
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeTask(t.id)}
                          className="text-slate-400 hover:text-red-600"
                        >
                          <Trash2 size={18} />
                        </Button>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-10 border-2 border-dashed dark:border-slate-700 rounded-xl">
                      <p className="text-slate-500 font-medium">No steps defined yet</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingTemplatePage;