// pages/ReportsManagement/ReportsDashboardPage.jsx

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import useReports from '../hooks/useReports';

// Lucide React Icons
import {
    BarChart3, ArrowLeft, Users, CheckCircle, CalendarDays, DollarSign, ListChecks, ArrowRight,
    ClipboardList, FileText, TrendingUp, Clock, MessageSquare, AlertCircle,
    PieChart, LineChart, Table, Star , Building2, XCircle, Hourglass, Plane
} from 'lucide-react';

const ReportsDashboardPage = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { dashboardQuery } = useReports();

    useEffect(() => {
        setLoading(dashboardQuery.isLoading);
        setError(dashboardQuery.isError ? (dashboardQuery.error?.message || 'Error loading reports') : null);
    }, [dashboardQuery.isLoading, dashboardQuery.isError, dashboardQuery.error]);

    // Helper function to get a generic icon for a report if not specified
    const getDefaultReportIcon = (type) => {
        switch (type) {
            case 'table': return Table;
            case 'chart': return BarChart3;
            default: return FileText;
        }
    };

    return (
        <div className="container mx-auto p-6 bg-gradient-to-br from-gray-50 to-blue-50 min-h-screen font-inter">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-4xl font-extrabold text-gray-900 flex items-center gap-3">
                    <BarChart3 className="w-10 h-10 text-blue-600" /> HR Reports Dashboard
                </h1>
                <Link to="/hr/employees"> {/* Assuming a main dashboard */}
                    <Button variant="secondary" className="flex items-center gap-2 px-5 py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-300">
                        <ArrowLeft size={20} /> Back to Dashboard
                    </Button>
                </Link>
            </div>

            {loading && (
                <div className="text-center py-12 bg-white rounded-xl shadow-lg">
                    <LoadingSpinner />
                    <p className="mt-4 text-lg text-gray-600">Loading reports dashboard...</p>
                </div>
            )}

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-xl relative mb-6 shadow-md" role="alert">
                    <div className="flex items-center">
                        <AlertCircle className="mr-3" size={24} />
                        <div>
                            <strong className="font-bold">Error!</strong>
                            <span className="block sm:inline ml-2">{error}</span>
                        </div>
                    </div>
                </div>
            )}

            {!loading && (
                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
                    {(dashboardQuery.data || []).map(category => {
                        const CategoryIcon = category.icon || Users;
                        const reports = category.reports || [];
                        return (
                            <Card key={category.id} className="p-8 rounded-xl shadow-lg border border-gray-100 bg-white flex flex-col">
                                <div className="flex items-center mb-4 pb-4 border-b border-gray-200">
                                    <CategoryIcon size={32} className="text-purple-600 mr-4" />
                                    <div>
                                        <h2 className="text-2xl font-bold text-gray-800">{category.name}</h2>
                                    </div>
                                </div>
                                <div className="flex-grow space-y-4">
                                    {reports.length > 0 ? (
                                        reports.map(report => {
                                            const ReportIcon = report.icon || getDefaultReportIcon(report.type);
                                            return (
                                                <Link key={report.id} to={report.link || `/hr/reports/${report.id}`} className="block">
                                                    <div className="flex items-center p-4 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors duration-200 shadow-sm">
                                                        <ReportIcon size={20} className="text-blue-500 mr-3 flex-shrink-0" />
                                                        <div>
                                                            <h3 className="text-lg font-semibold text-gray-800">{report.name}</h3>
                                                            <p className="text-sm text-gray-600">{report.description}</p>
                                                        </div>
                                                        <ArrowRight size={20} className="text-gray-400 ml-auto flex-shrink-0" />
                                                    </div>
                                                </Link>
                                            );
                                        })
                                    ) : (
                                        <p className="text-gray-500 italic">No reports available in this category.</p>
                                    )}
                                </div>
                                <div className="mt-6 text-right">
                                    <Link to={`/hr/${category.id}`}>
                                        <Button variant="link" className="text-blue-600 hover:underline flex items-center justify-end gap-1">
                                            View All {category.name} <ArrowRight size={16} />
                                        </Button>
                                    </Link>
                                </div>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default ReportsDashboardPage;
