import React from 'react';
import Card from '../../../../components/ui/Card';
import Input from '../../../../components/ui/input';
import Select from '../../../../components/ui/Select';
import { Briefcase, Building2, Award, Calendar, MapPin, FileText, User, Clock } from 'lucide-react';

const weekdaysOptions = [
    { value: 'Monday', label: 'Monday' },
    { value: 'Tuesday', label: 'Tuesday' },
    { value: 'Wednesday', label: 'Wednesday' },
    { value: 'Thursday', label: 'Thursday' },
    { value: 'Friday', label: 'Friday' },
    { value: 'Saturday', label: 'Saturday' },
    { value: 'Sunday', label: 'Sunday' },
];

const partTimeIntervalsOptions = [
    { value: 'weekly', label: 'Weekly' },
    { value: 'bi-monthly', label: 'Bi-Monthly' },
    { value: 'monthly', label: 'Monthly' },
];

const EmploymentDetailsForm = ({
    formData,
    handleChange,
    formValidationErrors,
    mockDepartments,
    getFilteredJobTitles,
    mockWorkLocations,
    mockEmployeeTypes,
    mockContractTypes,
    mockManagers,
    jobLevels,
}) => {
    const employeeType = formData.employee_type?.toLowerCase();
    const isContractor = employeeType === 'contractor';
    const isPartTime = employeeType === 'part-time';

    const today = new Date().toISOString().split('T')[0];

    if (!formData.part_time_schedule) {
        formData.part_time_schedule = { weekly: {}, biMonthly: {}, monthly: {} };
    }

    const toggleDay = (interval, week, day) => {
        const schedule = { ...formData.part_time_schedule };
        const days = schedule[interval][week]?.days || [];
        const updatedDays = days.includes(day) ? days.filter(d => d !== day) : [...days, day];
        schedule[interval][week] = { ...(schedule[interval][week] || {}), days: updatedDays };
        handleChange({ target: { name: 'part_time_schedule', value: schedule } });
    };

    const handleDayTimeChange = (interval, week, day, type, value) => {
        const schedule = { ...formData.part_time_schedule };
        schedule[interval][week] = {
            ...(schedule[interval][week] || {}),
            [day]: { ...(schedule[interval][week]?.[day] || {}), [type]: value },
        };
        handleChange({ target: { name: 'part_time_schedule', value: schedule } });
    };

    const renderSchedule = (interval, weeks) =>
        weeks.map((weekLabel, idx) => {
            const weekKey = `week${idx + 1}`;
            const currentWeek = formData.part_time_schedule[interval]?.[weekKey] || {};
            const selectedDays = currentWeek.days || [];
            return (
                <div key={weekKey} className="bg-zinc-50 dark:bg-zinc-900/50 rounded-[2rem] p-8 border border-zinc-200 dark:border-zinc-800 mb-8 border-dashed shadow-inner">
                    <h5 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-400 mb-6 flex items-center gap-3">
                        <span className="w-8 h-px bg-zinc-200 dark:bg-zinc-800"></span>
                        {weekLabel}
                        <span className="flex-grow h-px bg-zinc-200 dark:bg-zinc-800"></span>
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {weekdaysOptions.map((day) => {
                            const isSelected = selectedDays.includes(day.value);
                            const dayTime = currentWeek[day.value] || { start: '', end: '' };
                            return (
                                <div
                                    key={day.value}
                                    className={`relative p-5 rounded-2xl border transition-all duration-300 ${isSelected ? 'border-blue-500/50 bg-white dark:bg-zinc-900 shadow-xl shadow-blue-500/5 ring-1 ring-blue-500/20' : 'border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-950 hover:border-zinc-300 dark:hover:border-zinc-700'}`}
                                >
                                    <label className="flex items-center gap-3 cursor-pointer select-none">
                                        <div className="relative flex items-center justify-center">
                                            <input
                                                type="checkbox"
                                                checked={isSelected}
                                                onChange={() => toggleDay(interval, weekKey, day.value)}
                                                className="peer h-5 w-5 opacity-0 absolute cursor-pointer"
                                            />
                                            <div className={`h-5 w-5 rounded-md border-2 transition-all duration-200 ${isSelected ? 'bg-blue-600 border-blue-600' : 'border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800'}`}>
                                                {isSelected && (
                                                    <svg className="h-3 w-3 text-white m-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                    </svg>
                                                )}
                                            </div>
                                        </div>
                                        <span className={`text-sm font-black tracking-tight ${isSelected ? 'text-zinc-900 dark:text-zinc-50' : 'text-zinc-500'}`}>
                                            {day.label}
                                        </span>
                                    </label>
                                    {isSelected && (
                                        <div className="flex flex-col gap-4 mt-6 animate-in fade-in slide-in-from-top-2 duration-300">
                                            <Input
                                                label="In"
                                                type="time"
                                                name="start"
                                                value={dayTime.start}
                                                onChange={(e) =>
                                                    handleDayTimeChange(interval, weekKey, day.value, 'start', e.target.value)
                                                }
                                                className="bg-transparent border-zinc-200 dark:border-zinc-800 text-xs px-2 py-1.5"
                                            />
                                            <Input
                                                label="Out"
                                                type="time"
                                                name="end"
                                                value={dayTime.end}
                                                onChange={(e) =>
                                                    handleDayTimeChange(interval, weekKey, day.value, 'end', e.target.value)
                                                }
                                                className="bg-transparent border-zinc-200 dark:border-zinc-800 text-xs px-2 py-1.5"
                                            />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            );
        });

    return (
        <Card className="p-10 rounded-[2.5rem] shadow-sm border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
            <h2 className="text-2xl font-black mb-10 text-zinc-900 dark:text-zinc-50 flex items-center gap-4 tracking-tight">
                <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 shadow-sm">
                    <Briefcase size={24} className="text-indigo-600 dark:text-indigo-400" />
                </div>
                Professional Placement
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
                <Select
                    label="Assigned Location"
                    name="work_location"
                    options={mockWorkLocations}
                    value={formData.work_location}
                    onChange={handleChange}
                    required
                    icon={<MapPin size={18} className="text-zinc-400" />}
                    className="rounded-xl border-zinc-200 dark:border-zinc-800 focus:ring-blue-500 text-sm font-semibold"
                />
                <div className="flex flex-col gap-2">
                    <Select
                        label="Department"
                        name="department"
                        options={mockDepartments}
                        value={formData.department}
                        onChange={handleChange}
                        required
                        error={formValidationErrors.department}
                        icon={<Building2 size={18} className="text-zinc-400" />}
                        className="rounded-xl border-zinc-200 dark:border-zinc-800 focus:ring-blue-500 text-sm font-semibold"
                    />
                    {formData.department && (() => {
                        const dept = mockDepartments.find(d => d.value === formData.department);
                        if (dept && dept.budget_limit) return (
                            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-widest px-1 italic">
                                Enterprise Budget: {parseFloat(dept.budget_limit).toLocaleString()} ETB / Month
                            </span>
                        );
                        return null;
                    })()}
                </div>
                <Select
                    label="Core Job Title"
                    name="job_title"
                    options={getFilteredJobTitles()}
                    value={formData.job_title}
                    onChange={handleChange}
                    required
                    error={formValidationErrors.job_title}
                    icon={<Award size={18} className="text-zinc-400" />}
                    className="rounded-xl border-zinc-200 dark:border-zinc-800 focus:ring-blue-500 text-sm font-semibold"
                />
                <div className="flex flex-col gap-2">
                    <Select
                        label="Job Level"
                        name="job_level_id"
                        options={jobLevels?.map(l => ({ value: l.level_id, label: l.level_name })) || []}
                        value={formData.job_level_id}
                        onChange={handleChange}
                        placeholder={formData.job_title ? "Select Level" : "Select Job First"}
                        disabled={!formData.job_title}
                        icon={<Award size={18} className="text-zinc-400" />}
                        className="rounded-xl border-zinc-200 dark:border-zinc-800 focus:ring-blue-500 text-sm font-semibold"
                    />
                    {formData.job_level_id && (() => {
                        const lvl = jobLevels?.find(l => l.level_id === formData.job_level_id);
                        if (lvl) return (
                            <span className="text-xs text-zinc-500 font-medium px-1">
                                Salary Range: {lvl.min_salary} - {lvl.max_salary} ETB
                            </span>
                        );
                        return null;
                    })()}
                </div>
                <Input
                    label="Joining Date"
                    name="hire_date"
                    type="date"
                    value={formData.hire_date}
                    onChange={handleChange}
                    max={today}
                    required
                    error={formValidationErrors.hire_date}
                    icon={<Calendar size={18} className="text-zinc-400" />}
                    className="rounded-xl border-zinc-200 dark:border-zinc-800 focus:ring-blue-500 text-sm font-semibold"
                />
                <Select
                    label="Employment Category"
                    name="employee_type"
                    options={mockEmployeeTypes}
                    value={formData.employee_type}
                    onChange={handleChange}
                    required
                    error={formValidationErrors.employee_type}
                    icon={<Briefcase size={18} className="text-zinc-400" />}
                    className="rounded-xl border-zinc-200 dark:border-zinc-800 focus:ring-blue-500 text-sm font-semibold"
                />
                {isPartTime && (
                    <Select
                        label="Part-Time Rhythm"
                        name="interval"
                        options={partTimeIntervalsOptions}
                        value={formData.interval}
                        onChange={handleChange}
                        required
                        icon={<Clock size={18} className="text-zinc-400" />}
                        className="rounded-xl border-zinc-200 dark:border-zinc-800 focus:ring-blue-500 text-sm font-semibold"
                    />
                )}
                {!isContractor && !isPartTime && (
                    <Select
                        label="Contract Classification"
                        name="contract_type"
                        options={mockContractTypes}
                        value={formData.contract_type}
                        onChange={handleChange}
                        required
                        error={formValidationErrors.contract_type}
                        icon={<FileText size={18} className="text-zinc-400" />}
                        className="rounded-xl border-zinc-200 dark:border-zinc-800 focus:ring-blue-500 text-sm font-semibold"
                    />
                )}
                {isContractor && (
                    <>
                        <Input
                            label="Validity Start"
                            name="contract_start_date"
                            type="date"
                            value={formData.contract_start_date || ''}
                            onChange={handleChange}
                            required
                            icon={<Calendar size={18} className="text-zinc-400" />}
                            className="rounded-xl border-zinc-200 dark:border-zinc-800 focus:ring-blue-500 text-sm font-semibold"
                        />
                        <Input
                            label="Validity End"
                            name="contract_end_date"
                            type="date"
                            value={formData.contract_end_date || ''}
                            onChange={handleChange}
                            required
                            icon={<Calendar size={18} className="text-zinc-400" />}
                            className="rounded-xl border-zinc-200 dark:border-zinc-800 focus:ring-blue-500 text-sm font-semibold"
                        />
                    </>
                )}
                <Select
                    label="Direct Supervisor"
                    name="reports_to"
                    options={mockManagers}
                    value={formData.reports_to}
                    onChange={handleChange}
                    placeholder="Select Manager"
                    required
                    icon={<User size={18} className="text-zinc-400" />}
                    className="rounded-xl border-zinc-200 dark:border-zinc-800 focus:ring-blue-500 text-sm font-semibold"
                />
                <Select
                    label="Back-up Supervisor (Optional)"
                    name="deputy_manager"
                    options={mockManagers}
                    value={formData.deputy_manager}
                    onChange={handleChange}
                    placeholder="Select Deputy Manager"
                    icon={<User size={18} className="text-zinc-400" />}
                    className="rounded-xl border-zinc-200 dark:border-zinc-800 focus:ring-blue-500 text-sm font-semibold"
                />
            </div>
            {isPartTime && (
                <div className="mt-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <h3 className="text-lg font-black mb-8 text-zinc-900 dark:text-zinc-50 flex items-center gap-3 tracking-tight">
                        <div className="p-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
                            <Clock size={20} className="text-zinc-600 dark:text-zinc-400" />
                        </div>
                        Roster Availability
                    </h3>
                    {formData.interval === 'weekly' && renderSchedule('weekly', ['Weekly Schedule'])}
                    {formData.interval === 'bi-monthly' && renderSchedule('biMonthly', ['First Fortnight', 'Second Fortnight'])}
                    {formData.interval === 'monthly' && renderSchedule('monthly', ['Week One', 'Week Two', 'Week Three', 'Week Four'])}
                </div>
            )}
        </Card>
    );
};

export default EmploymentDetailsForm;