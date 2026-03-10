// pages/hr/EmployeeManagement/Details/PersonalInformation.jsx

import React from 'react';
import EmployeeDetailsSection from './EmployeeDetailsSection';
import DetailItem from '../DetailItem';
import { User, Calendar, Mars, Flag, HeartHandshake, Mail, Phone, MapPin, Fingerprint } from 'lucide-react';

const PersonalInformation = ({ employee, noCard = false }) => {
    return (
        <EmployeeDetailsSection
            title="Identity Matrix"
            icon={<Fingerprint size={24} className="text-blue-600 dark:text-blue-400" />}
            noCard={noCard}
        >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10">
                <DetailItem icon={<Calendar size={18} className="text-blue-500" />} label="Origin Timeline" value={employee.dateOfBirth} />
                <DetailItem icon={<Mars size={18} className="text-indigo-500" />} label="Biological Construct" value={employee.gender} />
                <DetailItem icon={<Flag size={18} className="text-emerald-500" />} label="Territorial Origin" value={employee.nationality} />
                <DetailItem icon={<HeartHandshake size={18} className="text-pink-500" />} label="Social Status" value={employee.maritalStatus} />
                <DetailItem icon={<Mail size={18} className="text-blue-500" />} label="Communication Node" value={employee.email} isLink={true} linkPrefix="mailto:" />
                <DetailItem icon={<Phone size={18} className="text-indigo-500" />} label="Secure Frequency" value={employee.phoneNumber} isLink={true} linkPrefix="tel:" />
                <div className="md:col-span-2 pt-10 border-t border-slate-200 dark:border-slate-700/50">
                    <DetailItem icon={<MapPin size={18} className="text-rose-500" />} label="Deployment Residence" value={employee.address} />
                </div>
            </div>
        </EmployeeDetailsSection>
    );
};

export default PersonalInformation;