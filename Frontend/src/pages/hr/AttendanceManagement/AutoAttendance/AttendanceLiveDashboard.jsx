import React, { useState } from 'react';
import { Users, Filter, Search, Circle, ExternalLink, Coffee } from 'lucide-react';
import { format } from 'date-fns';
import { useLiveAttendance } from '../../hooks/useAttendance';

const AttendanceLiveDashboard = () => {
    const { data: employees = [], isLoading: loading } = useLiveAttendance();
    const [searchTerm, setSearchTerm] = useState('');

    const filteredEmployees = employees.filter(emp =>
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.employee_id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusBadge = (emp) => {
        if (!emp.clock_in_at) return <span className="text-gray-400 font-medium">Not Arrived</span>;
        if (emp.clock_out_at) return <span className="text-gray-600 font-medium italic">Left Office</span>;
        if (emp.is_on_break) return <span className="text-orange-500 font-bold flex items-center gap-1"><Coffee size={14} /> On Break</span>;
        return <span className="text-emerald-500 font-bold flex items-center gap-1"><Circle size={8} fill="currentColor" /> In Office</span>;
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading live status...</div>;

    return (
        <div className="p-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <Users className="text-blue-600" /> Live Attendance Monitor
                    </h1>
                    <p className="text-sm text-gray-500">Real-time view of workforce presence at the predefined geofence.</p>
                </div>
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="relative flex-grow md:flex-grow-0">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search employees..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg w-full md:w-64 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredEmployees.map((emp) => (
                    <div key={emp.employee_id} className="bg-white border border-gray-100 p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-3">
                            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center font-bold text-lg">
                                {emp.name.charAt(0)}
                            </div>
                            <div className="text-[10px] text-gray-400 font-bold uppercase">{emp.employee_id}</div>
                        </div>

                        <h3 className="font-bold text-gray-900 truncate">{emp.name}</h3>

                        <div className="mt-4 flex flex-col gap-2">
                            <div className="flex justify-between items-center text-sm border-b border-gray-50 pb-2">
                                <span className="text-gray-500">Status</span>
                                {getStatusBadge(emp)}
                            </div>
                            {emp.clock_in_at && (
                                <div className="flex justify-between items-center text-sm border-b border-gray-50 pb-2">
                                    <span className="text-gray-500">In At</span>
                                    <span className="text-gray-800 font-medium">{format(new Date(emp.clock_in_at), 'HH:mm')}</span>
                                </div>
                            )}
                            {emp.clock_out_at && (
                                <div className="flex justify-between items-center text-sm border-b border-gray-50 pb-2">
                                    <span className="text-gray-500">Out At</span>
                                    <span className="text-gray-800 font-medium">{format(new Date(emp.clock_out_at), 'HH:mm')}</span>
                                </div>
                            )}
                        </div>

                        <button className="mt-4 w-full py-2 flex items-center justify-center gap-1 text-xs font-bold text-blue-600 border border-blue-50 rounded-lg hover:bg-blue-50 transition-colors">
                            <ExternalLink size={12} /> View Full Timeline
                        </button>
                    </div>
                ))}
            </div>

            {filteredEmployees.length === 0 && (
                <div className="text-center py-20 text-gray-400">
                    <Users size={48} className="mx-auto mb-4 opacity-20" />
                    <p>No employees matching your search</p>
                </div>
            )}
        </div>
    );
};

export default AttendanceLiveDashboard;
