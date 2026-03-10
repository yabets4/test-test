import React from 'react';
import { Clock, Coffee, LogIn, LogOut, CheckCircle, Smartphone } from 'lucide-react';
import { format } from 'date-fns';
import { useTodaySelfAttendance } from '../../hooks/useAttendance';

const AttendanceStatusCard = () => {
    const { data: session, isLoading: loading } = useTodaySelfAttendance();

    if (loading) return <div className="animate-pulse bg-gray-50 h-32 rounded-lg"></div>;

    if (session?.status === 'none') {
        return (
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <Clock className="text-gray-400" size={32} />
                </div>
                <h3 className="font-semibold text-gray-800">No shift started yet</h3>
                <p className="text-sm text-gray-500 mt-1">Automatic clock-in will fire when you arrive at the office.</p>
                <div className="mt-4 flex items-center gap-2 text-xs text-blue-600 font-medium">
                    <Smartphone size={14} /> Background tracking active
                </div>
            </div>
        );
    }

    const getStatusColor = () => {
        switch (session.status) {
            case 'active': return 'bg-emerald-500';
            case 'complete': return 'bg-gray-400';
            case 'absent': return 'bg-rose-500';
            default: return 'bg-blue-500';
        }
    };

    const isOnBreak = session.breaks?.some(b => !b.return_at);

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 relative overflow-hidden">
            <div className={`absolute top-0 right-0 h-1 w-full ${getStatusColor()}`} />

            <div className="flex justify-between items-start mb-6">
                <div>
                    <h3 className="text-lg font-bold text-gray-800">Today's Attendance</h3>
                    <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
                        {format(new Date(), 'EEEE, MMMM do')}
                    </p>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-bold text-white uppercase ${getStatusColor()}`}>
                    {isOnBreak ? 'On Break' : session.status}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-50 p-4 rounded-xl">
                    <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Hours Today</p>
                    <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-black text-gray-800">
                            {session.total_hours_worked || '0.00'}
                        </span>
                        <span className="text-xs text-gray-400 font-medium">hrs</span>
                    </div>
                </div>
                <div className="bg-gray-50 p-4 rounded-xl">
                    <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Break Time</p>
                    <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-black text-gray-800">
                            {session.total_break_mins || '0'}
                        </span>
                        <span className="text-xs text-gray-400 font-medium">min</span>
                    </div>
                </div>
            </div>

            {/* Timeline */}
            <div className="space-y-4">
                {session.clock_in_at && (
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600">
                            <LogIn size={18} />
                        </div>
                        <div>
                            <p className="text-[10px] text-gray-400 uppercase font-bold leading-none">Clocked In</p>
                            <p className="text-sm font-semibold text-gray-800">
                                {format(new Date(session.clock_in_at), 'HH:mm')}
                            </p>
                        </div>
                        {session.late_flag && (
                            <span className="ml-auto text-[10px] bg-amber-100 text-amber-700 font-bold px-2 py-0.5 rounded uppercase">Late</span>
                        )}
                    </div>
                )}

                {session.breaks?.map((b, idx) => (
                    <div key={idx} className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center text-orange-600">
                                <LogOut size={18} />
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-400 uppercase font-bold leading-none">Break Out (Lunch)</p>
                                <p className="text-sm font-semibold text-gray-800">
                                    {format(new Date(b.exit_at), 'HH:mm')}
                                </p>
                            </div>
                        </div>
                        {b.return_at && (
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                                    <LogIn size={18} />
                                </div>
                                <div>
                                    <p className="text-[10px] text-gray-400 uppercase font-bold leading-none">Break In</p>
                                    <p className="text-sm font-semibold text-gray-800">
                                        {format(new Date(b.return_at), 'HH:mm')}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                ))}

                {session.clock_out_at && (
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center text-gray-600">
                            <LogOut size={18} />
                        </div>
                        <div>
                            <p className="text-[10px] text-gray-400 uppercase font-bold leading-none">Clocked Out</p>
                            <p className="text-sm font-semibold text-gray-800">
                                {format(new Date(session.clock_out_at), 'HH:mm')}
                            </p>
                        </div>
                        {session.auto_closed && (
                            <span className="ml-auto text-[10px] bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded uppercase">Auto-Closed</span>
                        )}
                    </div>
                )}
            </div>

            <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-center gap-2 text-xs text-emerald-600 font-medium">
                <CheckCircle size={14} /> System recorded successfully
            </div>
        </div>
    );
};

export default AttendanceStatusCard;
