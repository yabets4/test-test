import Input from '../../../../components/ui/input';
import Select from '../../../../components/ui/Select';
import { User, Mail, Phone, Briefcase, Building2, Calendar, MapPin, Globe, Info } from 'lucide-react';

const icons = {
    firstName: User,
    lastName: User,
    email: Mail,
    phone: Phone,
    dateOfBirth: Calendar,
    gender: User, // Using User icon for gender
    address: MapPin,
    nationality: Globe,
    jobTitle: Briefcase,
    department: Building2,
    hireDate: Calendar,
    employmentStatus: Info,
};

const EmployeeFormSection = ({ title, icon: Icon, iconColor, employee, handleChange, handleSelectChange }) => {
    const fields = {
        "Personal Information": [
            { name: "firstName", label: "First Name", type: "text", required: true },
            { name: "lastName", label: "Last Name", type: "text", required: true },
            { name: "email", label: "Email", type: "email", required: true },
            { name: "phone", label: "Phone Number", type: "tel" },
            { name: "dateOfBirth", label: "Date of Birth", type: "date" },
            { name: "gender", label: "Gender", type: "select", options: [{ value: '', label: 'Select Gender' }, { value: 'Male', label: 'Male' }, { value: 'Female', label: 'Female' }, { value: 'Other', label: 'Other' }] },
            { name: "address", label: "Address", type: "text" },
            { name: "nationality", label: "Nationality", type: "text" },
        ],
        "Job Information": [
            { name: "jobTitle", label: "Job Title", type: "text", required: true },
            { name: "department", label: "Department", type: "text", required: true },
            { name: "hireDate", label: "Hire Date", type: "date", required: true },
            { name: "employmentStatus", label: "Employment Status", type: "select", options: [{ value: '', label: 'Select Status' }, { value: 'Active', label: 'Active' }, { value: 'On Leave', label: 'On Leave' }, { value: 'Terminated', label: 'Terminated' }, { value: 'Retired', label: 'Retired' }] },
        ]
    };

    const sectionFields = fields[title] || [];

    return (
        <>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6 flex items-center gap-3">
                <Icon size={28} className={iconColor} /> {title}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {sectionFields.map(field => {
                    const FieldIcon = icons[field.name];
                    const sharedProps = {
                        key: field.name,
                        label: field.label,
                        name: field.name,
                        value: employee?.[field.name] || '',
                        icon: FieldIcon ? <FieldIcon size={18} className="text-gray-400 dark:text-gray-500" /> : null,
                        ...field.required && { required: true }
                    };

                    if (field.type === "select") {
                        return (
                            <Select
                                {...sharedProps}
                                onChange={(value) => handleSelectChange(field.name, value)}
                                options={field.options}
                            />
                        );
                    }
                    return (
                        <Input
                            {...sharedProps}
                            type={field.type}
                            onChange={handleChange}
                        />
                    );
                })}
            </div>
        </>
    );
};

export default EmployeeFormSection;