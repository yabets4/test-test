// pages/hr/EmployeeManagement/Details/EmploymentDetails.jsx

import React from 'react';
import EmployeeDetailsSection from './EmployeeDetailsSection';
import DetailItem from '../DetailItem.jsx';
import { Briefcase, CalendarCheck, Building, Users, UserCog, BookText, ShieldCheck } from 'lucide-react';

const EmploymentDetails = ({ employee, noCard = false }) => {
    return (
        <EmployeeDetailsSection
            title="Mission Logistics"
            icon={<ShieldCheck size={24} className="text-indigo-600 dark:text-indigo-400" />}
            noCard={noCard}
        >
            <div className="space-y-10">
                <DetailItem icon={<CalendarCheck size={18} className="text-indigo-500" />} label="Activation Date" value={employee.hireDate} />
                <DetailItem icon={<Building size={18} className="text-blue-500" />} label="Operational Sector" value={employee.workLocation} />
                <DetailItem icon={<Users size={18} className="text-emerald-500" />} label="Superior Officer" value={employee.reportsTo} />
                <DetailItem icon={<UserCog size={18} className="text-amber-500" />} label="Function Class" value={employee.employeeType} />
                <DetailItem icon={<BookText size={18} className="text-rose-500" />} label="Protocol Agreement" value={employee.contractType} />
            </div>
        </EmployeeDetailsSection>
    );
};

export default EmploymentDetails;