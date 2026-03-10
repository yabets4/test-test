import { useState, useEffect, useMemo } from 'react';
import { Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/input';
import Select from '../../components/ui/Select';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import {
    ClipboardList, ArrowLeft, Save, AlertCircle, User, Calendar, Tag, Clock,
    TrendingUp, CheckCircle, XCircle, Wrench, Package, Link as LinkIcon, Plus, MinusCircle,
    Scale, BookOpen, ShieldCheck, AlertTriangle
} from 'lucide-react';
import { useTask, useCreateTask, useUpdateTask, useTaskFormInfo } from './hooks/useTask';

const TaskFormPage = () => {
    const { projectId, taskId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const searchParams = new URLSearchParams(location.search);
    const projectIdFromQuery = searchParams.get('projectId') || '';
    const effectiveProjectId = projectId || projectIdFromQuery || undefined;

    // -------------------------------------------
    // Data Fetching
    // -------------------------------------------
    const { data: infoResponse } = useTaskFormInfo(effectiveProjectId);
    const infoData = infoResponse?.data || infoResponse || {};

    // Extract merged data
    const project = infoData.project;
    const mergedBomRules = infoData.bomRules || [];

    // -------------------------------------------
    // Derived State
    // -------------------------------------------

    // Team Members (Deduplicated)
    const projectEmployees = useMemo(() => {
        if (!project?.projectTeamMembers) return [];
        const unique = new Map();
        project.projectTeamMembers.forEach(m => {
            if (!unique.has(m.employee_id)) {
                unique.set(m.employee_id, {
                    value: m.employee_id,
                    label: m.name || m.employee_id
                });
            }
        });
        return Array.from(unique.values());
    }, [project]);

    // Tasks for Dependencies (Filter self)
    const availableDependencies = useMemo(() => {
        if (!Array.isArray(project?.tasks)) return [];
        return project.tasks
            .filter(t => t.id !== Number(taskId) && t.task_id !== taskId)
            .map(t => ({ value: t.task_id || t.id, label: t.name || t.task_id || t.id }));
    }, [project, taskId]);

    // -------------------------------------------
    // Form State Management
    // -------------------------------------------
    const taskQuery = useTask(effectiveProjectId, taskId);
    const createTaskMutation = useCreateTask();
    const updateTaskMutation = useUpdateTask();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [isEditing, setIsEditing] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        projectId: '',
        assignedTo: '',
        startDate: '',
        endDate: '',
        status: 'Not Started',
        priority: 'Medium',
        progress: 0,
        description: '',
        // Effort & Quality
        laborHours: 0,
        difficultyMultiplier: 1.0,
        weight: 0,
        isWeightAuto: true,
        qcRequired: false,
        qcResult: '',
        reworkReason: '',
        reworkOfTaskId: '',
        // Resources & Rules
        toolsUsed: [], // [{ name, duration }] - mapped from assignments
        materialsUsed: [], // [{ name, qty }]
        dependencies: [],
        linkedBomRuleId: '',
    });

    // Valid Tools for Selected Assignee (Assignments)
    const assigneeToolAssignments = useMemo(() => {
        if (!project?.toolAssignments || !formData.assignedTo) return [];
        return project.toolAssignments
            .filter(t => String(t.assigned_employee_id) === String(formData.assignedTo))
            .map(t => ({
                value: t.id,
                label: `${t.tool_name} (S/N: ${t.serial_number}) - ${t.start_date ? t.start_date.slice(0, 10) : 'No Date'}`,
                toolName: t.tool_name,
                duration: t.start_date && t.end_date ? `${t.start_date.slice(0, 10)} to ${t.end_date.slice(0, 10)}` : 'Indefinite'
            }));
    }, [project, formData.assignedTo]);

    // -------------------------------------------
    // Initialization
    // -------------------------------------------
    useEffect(() => {
        const preselectedProjectId = searchParams.get('projectId');
        const preselectedReworkOfTaskId = searchParams.get('reworkOfTaskId');

        if (taskId) {
            setIsEditing(true);
            setLoading(true);
            if (effectiveProjectId && taskQuery.data) {
                const apiData = taskQuery.data.data || taskQuery.data;
                if (!apiData) {
                    setError('Task not found.');
                    setLoading(false);
                    return;
                }

                // Map API data to Form
                setFormData({
                    name: apiData.name || '',
                    projectId: apiData.project_id || effectiveProjectId || '',
                    assignedTo: apiData.assignee_id || '',
                    startDate: apiData.start_date ? apiData.start_date.slice(0, 10) : '',
                    endDate: apiData.due_date ? apiData.due_date.slice(0, 10) : '',
                    status: apiData.status || 'Not Started',
                    priority: apiData.priority || 'Medium',
                    progress: apiData.progress || 0,
                    description: apiData.description || '',
                    laborHours: apiData.labor_hours || 0,
                    difficultyMultiplier: apiData.difficulty_multiplier || 1.0,
                    weight: apiData.weight ?? 0,
                    isWeightAuto: apiData.is_weight_auto ?? true,
                    qcRequired: !!apiData.qc_required,
                    qcResult: apiData.qc_result || '',
                    reworkReason: apiData.rework_reason || '',
                    reworkOfTaskId: apiData.rework_of_task_id || '',
                    toolsUsed: parseJson(apiData.tools_used),
                    materialsUsed: parseJson(apiData.materials_used),
                    dependencies: parseJson(apiData.dependencies),
                    linkedBomRuleId: apiData.linked_bom_rule_id || '',
                });
                setLoading(false);
            } else if (taskQuery.isError) {
                setError('Failed to load task.');
                setLoading(false);
            }
        } else {
            // New Task Defaults
            setIsEditing(false);
            setLoading(false);
            setFormData(prev => ({
                ...prev,
                projectId: effectiveProjectId || preselectedProjectId || '',
                startDate: new Date().toISOString().slice(0, 10),
                reworkOfTaskId: preselectedReworkOfTaskId || '',
                qcRequired: !!preselectedReworkOfTaskId,
                status: preselectedReworkOfTaskId ? 'To Do' : 'Not Started',
            }));
        }
    }, [taskId, effectiveProjectId, taskQuery.data, taskQuery.isError]);

    // Helper: Safe JSON Parse
    const parseJson = (val) => {
        if (!val) return [];
        try { return typeof val === 'string' ? JSON.parse(val) : val; } catch { return []; }
    };

    // -------------------------------------------
    // Handlers
    // -------------------------------------------
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : (type === 'number' ? parseFloat(value) || 0 : value)
        }));
    };

    const handleArrayChange = (arrayName, index, field, value) => {
        setFormData(prev => {
            const newArray = [...prev[arrayName]];
            if (field) {
                newArray[index] = { ...newArray[index], [field]: value };
            } else {
                newArray[index] = value;
            }
            return { ...prev, [arrayName]: newArray };
        });
    };

    const handleAddArrayItem = (arrayName, newItem) => {
        setFormData(prev => ({ ...prev, [arrayName]: [...prev[arrayName], newItem] }));
    };

    const handleRemoveArrayItem = (arrayName, index) => {
        setFormData(prev => ({ ...prev, [arrayName]: prev[arrayName].filter((_, i) => i !== index) }));
    };

    const handleToolChange = (index, assignmentId) => {
        const assignment = assigneeToolAssignments.find(a => a.value == assignmentId);
        if (assignment) {
            handleArrayChange('toolsUsed', index, null, {
                assignment_id: assignment.value,
                name: assignment.toolName,
                duration: assignment.duration
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        if (!formData.name || !formData.projectId || !formData.assignedTo) {
            setError('Please fill required fields (Name, Project, Assignee).');
            setLoading(false);
            return;
        }

        const payload = {
            ...formData,
            // Ensure numbers
            progress: Number(formData.progress),
            labor_hours: Number(formData.laborHours),
            difficulty_multiplier: Number(formData.difficultyMultiplier),
            weight: formData.isWeightAuto ? null : Number(formData.weight),
            // Map camelCase to snake_case expected by backend
            assignee_id: formData.assignedTo,
            start_date: formData.startDate,
            due_date: formData.endDate,
            qc_required: formData.qcRequired,
            qc_result: formData.qcResult,
            rework_reason: formData.reworkReason,
            rework_of_task_id: formData.reworkOfTaskId || null,
            linked_bom_rule_id: formData.linkedBomRuleId || null,
            materials_used: formData.materialsUsed,
            tools_used: formData.toolsUsed,
            // Removed manual financial fields (incentive, penalty, costs) -> handled by backend logic
            incentive: 0,
            penalty: 0,
            material_costs: 0
        };

        try {
            if (isEditing) {
                const res = await updateTaskMutation.mutateAsync({ projectId: effectiveProjectId, taskId, data: payload });
                const warnings = res?.warnings || res?.data?.warnings || [];
                if (warnings.length > 0) {
                    alert(`Task updated with warnings:\n- ${warnings.join('\n- ')}`);
                    setMessage({ type: 'success', text: 'Task updated successfully (with warnings).' });
                } else {
                    setMessage({ type: 'success', text: 'Task updated successfully!' });
                }
                setTimeout(() => navigate(`/projects/${effectiveProjectId}/tasks/${taskId}/details`), 2000);
            } else {
                const res = await createTaskMutation.mutateAsync({ projectId: formData.projectId, data: payload });
                const warnings = res?.warnings || res?.data?.warnings || [];
                if (warnings.length > 0) {
                    alert(`Task created with warnings:\n- ${warnings.join('\n- ')}`);
                    setMessage({ type: 'success', text: 'Task created successfully (with warnings).' });
                } else {
                    setMessage({ type: 'success', text: 'Task created successfully!' });
                }
                setTimeout(() => navigate(`/projects/${formData.projectId}/tasks`), 2000);
            }
        } catch (err) {
            setError(err.message || 'Operation failed.');
        } finally {
            setLoading(false);
        }
    };

    // -------------------------------------------
    // UI Components
    // -------------------------------------------
    if (loading && isEditing) return <div className="p-10 flex justify-center"><LoadingSpinner /></div>;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 font-sans text-gray-900 dark:text-gray-100 p-4 md:p-8">
            {/* Header */}
            <div className="max-w-6xl mx-auto mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl md:text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600">
                        {isEditing ? 'Edit Task' : 'New Task'}
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        {isEditing ? `Refining details for ${formData.name}` : 'Define scope, assign resources, and set timelines.'}
                    </p>
                </div>
                <Link to={effectiveProjectId ? `/projects/${effectiveProjectId}/tasks` : '/projects'}>
                    <Button variant="secondary" className="backdrop-blur-md bg-white/50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700">
                        <ArrowLeft size={18} className="mr-2" /> Back to List
                    </Button>
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Column: Scope & Assignment */}
                <div className="lg:col-span-2 space-y-8">

                    {/* General Info Card */}
                    <section className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 border border-gray-100 dark:border-gray-700 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-purple-500 to-pink-500" />
                        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                            <ClipboardList className="text-purple-500" /> Core Details
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <Input label="Task Name" name="name" value={formData.name} onChange={handleChange} required placeholder="e.g. Assemble Frame" />
                            </div>

                            <Select
                                label="Project"
                                name="projectId"
                                value={formData.projectId}
                                options={[{ value: formData.projectId, label: project?.name || 'Current Project' }]}
                                disabled
                            />

                            <Select
                                label="Assigned To"
                                name="assignedTo"
                                value={formData.assignedTo}
                                onChange={handleChange}
                                options={[{ value: '', label: 'Select Team Member' }, ...projectEmployees]}
                                required
                                icon={<User size={16} />}
                            />

                            <div className="md:col-span-2">
                                <Input label="Description" name="description" type="textarea" rows="3" value={formData.description} onChange={handleChange} placeholder="Detailed instructions..." />
                            </div>

                            {/* BOM Rule (Conditional) */}
                            {mergedBomRules.length > 0 && (
                                <div className="md:col-span-2 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800">
                                    <Select
                                        label="Linked BOM Rule"
                                        name="linkedBomRuleId"
                                        value={formData.linkedBomRuleId}
                                        onChange={handleChange}
                                        options={[{ value: '', label: 'None / Standard' }, ...mergedBomRules.map(r => ({ value: r.id, label: r.name }))]}
                                        icon={<BookOpen size={16} className="text-blue-500" />}
                                    />
                                    <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                                        Linking a rule provides specific fabrication or assembly instructions from the Technical Dept.
                                    </p>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Resources & Rules Card */}
                    <section className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 border border-gray-100 dark:border-gray-700 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-blue-500 to-cyan-500" />
                        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                            <Package className="text-blue-500" /> Resources
                        </h2>

                        {/* Tools */}
                        <div className="mb-8">
                            <div className="flex justify-between items-center mb-4">
                                <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                    <Wrench size={16} /> Tools Required
                                </label>
                                <Button type="button" size="sm" variant="ghost" onClick={() => handleAddArrayItem('toolsUsed', { name: '', duration: '' })}>
                                    <Plus size={16} className="mr-1" /> Add
                                </Button>
                            </div>

                            {formData.toolsUsed.length === 0 ? (
                                <div className="text-center py-6 bg-gray-50 dark:bg-gray-900 rounded-lg border border-dashed border-gray-300 dark:border-gray-700">
                                    <p className="text-sm text-gray-500">No tools assigned yet.</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {formData.toolsUsed.map((tool, idx) => (
                                        <div key={idx} className="flex gap-4 items-center bg-gray-50 dark:bg-gray-900 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                                            <div className="flex-grow">
                                                <Select
                                                    options={[{ value: '', label: 'Select Assignment' }, ...assigneeToolAssignments]}
                                                    value={tool.assignment_id}
                                                    onChange={(e) => handleToolChange(idx, e.target.value)}
                                                    className="mb-0"
                                                />
                                            </div>
                                            {tool.duration && (
                                                <div className="text-xs text-gray-500 whitespace-nowrap px-2">
                                                    {tool.duration}
                                                </div>
                                            )}
                                            <button type="button" onClick={() => handleRemoveArrayItem('toolsUsed', idx)} className="text-red-500 hover:text-red-700 p-2">
                                                <XCircle size={20} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                            {!formData.assignedTo && (
                                <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                                    <AlertTriangle size={12} /> Select an Assignee to see their available tools.
                                </p>
                            )}
                        </div>

                        {/* Materials */}
                        <div>
                            <div className="flex justify-between items-center mb-4">
                                <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                    <Package size={16} /> Materials Consumed
                                </label>
                                <Button type="button" size="sm" variant="ghost" onClick={() => handleAddArrayItem('materialsUsed', { name: '', qty: 0 })}>
                                    <Plus size={16} className="mr-1" /> Add
                                </Button>
                            </div>
                            {formData.materialsUsed.map((mat, idx) => (
                                <div key={idx} className="flex gap-4 items-center mb-3">
                                    <Input placeholder="Material Name" value={mat.name} onChange={(e) => handleArrayChange('materialsUsed', idx, 'name', e.target.value)} className="flex-grow mb-0" />
                                    <Input type="number" placeholder="Qty" value={mat.qty} onChange={(e) => handleArrayChange('materialsUsed', idx, 'qty', e.target.value)} className="w-24 mb-0" />
                                    <button type="button" onClick={() => handleRemoveArrayItem('materialsUsed', idx)} className="text-red-500 hover:text-red-700 p-2">
                                        <MinusCircle size={20} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                {/* Right Column: Execution & Settings */}
                <div className="space-y-8">

                    {/* Status & Schedule */}
                    <section className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 border border-gray-100 dark:border-gray-700 relative">
                        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <Calendar className="text-green-500" /> Schedule
                        </h2>
                        <div className="space-y-4">
                            <Select
                                label="Status"
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                options={['Not Started', 'To Do', 'In Progress', 'Completed', 'Blocked'].map(s => ({ value: s, label: s }))}
                            />
                            <Select
                                label="Priority"
                                name="priority"
                                value={formData.priority}
                                onChange={handleChange}
                                options={['Low', 'Medium', 'High', 'Urgent'].map(p => ({ value: p, label: p }))}
                            />
                            <Input type="date" label="Start Date" name="startDate" value={formData.startDate} onChange={handleChange} required />
                            <Input type="date" label="Due Date" name="endDate" value={formData.endDate} onChange={handleChange} required />

                            <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                                <label className="text-sm font-medium mb-1 block">Progress</label>
                                <div className="flex items-center gap-3">
                                    <input type="range" name="progress" min="0" max="100" value={formData.progress} onChange={handleChange} className="w-full accent-green-500 cursor-pointer" />
                                    <span className="text-sm font-bold w-12 text-right">{formData.progress}%</span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Effort & Quality */}
                    <section className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 border border-gray-100 dark:border-gray-700">
                        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <TrendingUp className="text-orange-500" /> Effort & Quality
                        </h2>

                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <Input label="Labor Hours" type="number" name="laborHours" value={formData.laborHours} onChange={handleChange} icon={<Clock size={14} />} />
                            <Input label="Difficulty (x)" type="number" step="0.1" name="difficultyMultiplier" value={formData.difficultyMultiplier} onChange={handleChange} icon={<Scale size={14} />} />
                        </div>

                        {/* Validations */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 p-3 border rounded-lg border-gray-200 dark:border-gray-600">
                                <input type="checkbox" id="qcRequired" name="qcRequired" checked={formData.qcRequired} onChange={handleChange} className="w-5 h-5 accent-purple-600" />
                                <div>
                                    <label htmlFor="qcRequired" className="font-semibold text-sm cursor-pointer">Quality Control Required</label>
                                    <p className="text-xs text-gray-500">Must pass QC before completion.</p>
                                </div>
                            </div>

                            {formData.qcRequired && (
                                <div className="animate-in fade-in slide-in-from-top-2">
                                    <Select
                                        label="QC Result"
                                        name="qcResult"
                                        value={formData.qcResult}
                                        onChange={handleChange}
                                        options={[{ value: '', label: 'Pending' }, { value: 'Pass', label: 'Pass' }, { value: 'Fail', label: 'Fail' }]}
                                    />
                                    {formData.qcResult === 'Fail' && (
                                        <Input label="Rework Reason" name="reworkReason" value={formData.reworkReason} onChange={handleChange} placeholder="Why did it fail?" className="mt-3" />
                                    )}
                                </div>
                            )}

                            {/* Dependencies */}
                            <div className="mt-6">
                                <label className="text-sm font-bold flex items-center gap-2 mb-2"><LinkIcon size={14} /> Dependencies</label>
                                {formData.dependencies.map((dep, idx) => (
                                    <div key={idx} className="flex gap-2 mb-2">
                                        <Select
                                            value={dep}
                                            onChange={(e) => handleArrayChange('dependencies', idx, null, e.target.value)}
                                            options={[{ value: '', label: 'Select Task' }, ...availableDependencies]}
                                            className="mb-0 flex-grow"
                                        />
                                        <button type="button" onClick={() => handleRemoveArrayItem('dependencies', idx)} className="text-red-500"><XCircle size={18} /></button>
                                    </div>
                                ))}
                                <Button type="button" size="sm" variant="ghost" onClick={() => handleAddArrayItem('dependencies', '')} className="text-xs w-full text-center border border-dashed border-gray-300 dark:border-gray-600">
                                    + Add Dependency
                                </Button>
                            </div>
                        </div>
                    </section>
                </div>



                {/* Footer Actions */}
                <div className="lg:col-span-3 flex justify-end gap-4 mt-4 pt-6 border-t border-gray-200 dark:border-gray-700">
                    <Button type="button" variant="secondary" onClick={() => navigate(-1)} className="px-6">Cancel</Button>
                    <Button type="submit" variant="primary" disabled={loading} className="px-8 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg transform active:scale-95 transition-all">
                        {loading ? <LoadingSpinner size={20} /> : <Save size={20} className="mr-2" />}
                        {isEditing ? 'Save Changes' : 'Create Task'}
                    </Button>
                </div>

                {error && (
                    <div className="lg:col-span-3 bg-red-50 text-red-600 p-4 rounded-xl border border-red-200 flex items-center gap-3">
                        <AlertCircle size={24} />
                        <span className="font-semibold">{error}</span>
                    </div>
                )}
            </form>
        </div>
    );
};

export default TaskFormPage;