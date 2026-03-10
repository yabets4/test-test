import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import LoadingSpinner from '../../../components/ui/LoadingSpinner';
import Button from '../../../components/ui/Button';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import EmployeeEditHeader from './Edit/EmployeeEditHeader';
import EmployeeEditForm from './Edit/EmployeeEditForm';
import EmployeeSaveStatus from './Edit/EmployeeSaveStatus';

// Mock data to simulate an API call
const mockEmployees = [
    {
        id: 'emp-001',
        firstName: 'Aisha',
        lastName: 'Demisse',
        email: 'aisha.demisse@example.com',
        phone: '+251911234567',
        address: 'Bole Road, Addis Ababa',
        jobTitle: 'Senior HR Manager',
        department: 'Human Resources',
        hireDate: '2020-01-15',
        employmentStatus: 'Active',
        nationality: 'Ethiopian',
        dateOfBirth: '1990-05-20',
        gender: 'Female',
    },
    {
        id: 'emp-002',
        firstName: 'Tesfaye',
        lastName: 'Gebre',
        email: 'tesfaye.gebre@example.com',
        phone: '+251922345678',
        address: 'Kazanchis, Addis Ababa',
        jobTitle: 'Software Engineer',
        department: 'IT',
        hireDate: '2021-03-01',
        employmentStatus: 'Active',
        nationality: 'Ethiopian',
        dateOfBirth: '1988-11-10',
        gender: 'Male',
    },
    // Add more mock employees as needed
];

const EmployeeEdit = () => {
    const { employeeId } = useParams();
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);

    useEffect(() => {
        setLoading(true);
        setError(null);
        setSaveSuccess(false);

        const fetchEmployee = async () => {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 700));
            const foundEmployee = mockEmployees.find(emp => emp.id === employeeId);

            if (foundEmployee) {
                setEmployee(foundEmployee);
            } else {
                setError('Employee not found.');
            }
            setLoading(false);
        };

        fetchEmployee();
    }, [employeeId]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setEmployee(prev => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name, value) => {
        setEmployee(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        setError(null);
        setSaveSuccess(false);

        try {
            // Simulate API call for saving data
            await new Promise(resolve => setTimeout(resolve, 1500));
            console.log('Saving employee data:', employee);
            setSaveSuccess(true);
        } catch (err) {
            setError('Failed to save employee data. Please try again.');
            console.error('Save employee error:', err);
        } finally {
            setIsSaving(false);
            setTimeout(() => setSaveSuccess(false), 3000);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex justify-center items-center bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-black">
                <LoadingSpinner />
                <p className="ml-4 text-lg text-gray-600 dark:text-gray-300">Loading employee details...</p>
            </div>
        );
    }

    if (error && !employee) {
        return (
            <div className="min-h-screen container mx-auto p-6 flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-black">
                <div className="bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-200 px-6 py-4 rounded-xl relative mb-6 shadow-md flex items-center">
                    <AlertCircle className="mr-3 text-red-500 dark:text-red-300" size={24} />
                    <div>
                        <strong className="font-bold">Error!</strong>
                        <span className="block sm:inline ml-2">{error}</span>
                    </div>
                </div>
                <Link to="/hr/employees">
                    <Button variant="secondary" className="flex items-center gap-2 px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600">
                        <ArrowLeft size={20} /> Back to Employee List
                    </Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-black text-gray-900 dark:text-gray-100 p-4 sm:p-6 lg:p-8 transition-colors duration-300 font-inter">
            <EmployeeEditHeader employee={employee} />
            <EmployeeSaveStatus saveSuccess={saveSuccess} error={error} />
            <EmployeeEditForm
                employee={employee}
                isSaving={isSaving}
                handleChange={handleChange}
                handleSelectChange={handleSelectChange}
                handleSubmit={handleSubmit}
            />
        </div>
    );
};

export default EmployeeEdit;