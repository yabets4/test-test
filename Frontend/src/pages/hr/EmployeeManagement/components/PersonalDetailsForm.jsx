import Card from '../../../../components/ui/Card';
import Input from '../../../../components/ui/input';
import Select from '../../../../components/ui/Select';
import { User, Mail, Phone, MapPin, Calendar, Flag, Heart, FileText } from 'lucide-react';
import { useState, useEffect } from 'react';
import { API_HOST } from '../../../../baseApi';

const PersonalDetailsForm = ({
    formData,
    handleChange,
    formValidationErrors,
    isEditMode,
    mockGenders,
    mockMaritalStatuses,
    mockNationalities,
    profilePhotoUrl = null,
    nationalIdAttachmentUrl = null,
}) => {

    const makePreview = (v) => {
        if (!v) return null;
        if (typeof v === 'string') {
            if (v.startsWith('/uploads')) return `${API_HOST}${v}`;
            return v;
        }
        try { return URL.createObjectURL(v); } catch (e) { return null; }
    };

    const [profilePreview, setProfilePreview] = useState(makePreview(formData.profile_photo_attachment) || makePreview(profilePhotoUrl) || null);
    const [nationalIdPreview, setNationalIdPreview] = useState(makePreview(formData.national_id_attachment) || makePreview(nationalIdAttachmentUrl) || null);

    useEffect(() => {
        const p = makePreview(formData.profile_photo_attachment) || makePreview(profilePhotoUrl) || null;
        const n = makePreview(formData.national_id_attachment) || makePreview(nationalIdAttachmentUrl) || null;
        setProfilePreview(p);
        setNationalIdPreview(n);
        return () => {
            try { if (typeof formData.profile_photo_attachment !== 'string' && formData.profile_photo_attachment) URL.revokeObjectURL(profilePreview); } catch (e) { }
            try { if (typeof formData.national_id_attachment !== 'string' && formData.national_id_attachment) URL.revokeObjectURL(nationalIdPreview); } catch (e) { }
        };
    }, [formData.profile_photo_attachment, formData.national_id_attachment, profilePhotoUrl, nationalIdAttachmentUrl]);
    const [emailError, setEmailError] = useState('');

    const handleFileChange = (name, file) => {
        if (!file) return;
        if (name === 'national_id_attachment' && !file.type.startsWith('image/')) {
            handleChange({ target: { name, value: null } });
            return;
        }
        handleChange({ target: { name, value: file } });
        if (name === 'profile_photo_attachment') setProfilePreview(makePreview(file));
        if (name === 'national_id_attachment') setNationalIdPreview(makePreview(file));
    };

    const handlePhoneChange = (e) => {
        const rawValue = e.target.value.replace(/\D/g, '');
        const digitsOnly = rawValue.startsWith('0') ? rawValue.slice(1, 10) : rawValue.slice(0, 9);
        const fullNumber = digitsOnly ? `+251${digitsOnly}` : '';
        handleChange({ target: { name: 'phone_number', value: fullNumber } });
    };

    const handleNameChange = (e) => {
        const lettersOnly = e.target.value.replace(/\d/g, '');
        handleChange({ target: { name: 'full_name', value: lettersOnly } });
    };

    const handleEmailChange = (e) => {
        handleChange(e);
        const email = e.target.value;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (email && !emailRegex.test(email)) setEmailError('Invalid email address');
        else setEmailError('');
    };

    const today = new Date();
    const maxDob = new Date(today);
    maxDob.setDate(maxDob.getDate() - 1);
    const maxDobString = maxDob.toISOString().split('T')[0];

    return (
        <Card className="p-10 rounded-[2.5rem] shadow-sm border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
            <h2 className="text-2xl font-black mb-10 text-zinc-900 dark:text-zinc-50 flex items-center gap-4 tracking-tight">
                <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 shadow-sm">
                    <User size={24} className="text-blue-600 dark:text-blue-400" />
                </div>
                Personal Identity
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
                <Input
                    label="Legal Full Name"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleNameChange}
                    placeholder="e.g. John Doe"
                    required
                    error={formValidationErrors.full_name}
                    icon={<User size={18} className="text-zinc-400" />}
                    className="rounded-xl border-zinc-200 dark:border-zinc-800 focus:ring-blue-500 text-sm font-semibold"
                />

                <Input
                    label="Official Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleEmailChange}
                    placeholder="john.doe@company.com"
                    required
                    error={emailError || formValidationErrors.email}
                    icon={<Mail size={18} className="text-zinc-400" />}
                    className="rounded-xl border-zinc-200 dark:border-zinc-800 focus:ring-blue-500 text-sm font-semibold"
                />

                <div className="flex flex-col gap-2">
                    <label className="text-sm font-black text-zinc-900 dark:text-zinc-50 uppercase tracking-widest ml-1 mb-1">Mobile Contact</label>
                    <div className="group relative flex items-center">
                        <div className="absolute left-4 text-zinc-400 font-bold text-sm pointer-events-none">+251</div>
                        <input
                            type="tel"
                            name="phone_number"
                            value={formData.phone_number?.replace('+251', '') || ''}
                            onChange={handlePhoneChange}
                            placeholder="9XXXXXXXX"
                            className="w-full pl-14 pr-4 py-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm font-semibold text-zinc-900 dark:text-zinc-50 shadow-sm"
                        />
                        <Phone size={18} className="absolute right-4 text-zinc-300 group-focus-within:text-blue-500 transition-colors" />
                    </div>
                    {formValidationErrors.phone_number && (
                        <p className="text-red-500 text-[10px] font-bold uppercase tracking-wider ml-1 mt-1">{formValidationErrors.phone_number}</p>
                    )}
                </div>

                <div className="flex flex-col gap-2">
                    <span className="text-sm font-black text-zinc-900 dark:text-zinc-50 uppercase tracking-widest ml-1 mb-1">Profile Portrait</span>
                    <label className="relative flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[2rem] cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-900/50 hover:border-blue-300 dark:hover:border-blue-900/50 transition-all duration-300 overflow-hidden group">
                        {profilePreview ? (
                            <img src={profilePreview} alt="Profile Preview" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                        ) : (
                            <div className="flex flex-col items-center gap-2">
                                <div className="p-3 rounded-2xl bg-white dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 shadow-sm">
                                    <User size={24} className="text-zinc-400" />
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Add Portrait</span>
                            </div>
                        )}
                        <input
                            type="file"
                            className="hidden"
                            accept="image/*"
                            onChange={(e) => handleFileChange('profile_photo_attachment', e.target.files[0])}
                        />
                    </label>
                </div>

                <Input
                    label="Physical Address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Street, City, Country"
                    icon={<MapPin size={18} className="text-zinc-400" />}
                    className="rounded-xl border-zinc-200 dark:border-zinc-800 focus:ring-blue-500 text-sm font-semibold"
                />

                <Input
                    label="Birth Date"
                    name="date_of_birth"
                    type="date"
                    value={formData.date_of_birth}
                    onChange={handleChange}
                    required
                    max={maxDobString}
                    icon={<Calendar size={18} className="text-zinc-400" />}
                    className="rounded-xl border-zinc-200 dark:border-zinc-800 focus:ring-blue-500 text-sm font-semibold"
                />

                <Select
                    label="Gender Identity"
                    name="gender"
                    options={mockGenders}
                    value={formData.gender}
                    onChange={handleChange}
                    required
                    icon={<User size={18} className="text-zinc-400" />}
                    className="rounded-xl border-zinc-200 dark:border-zinc-800 focus:ring-blue-500 text-sm font-semibold"
                />

                <Select
                    label="Origin (Nationality)"
                    name="nationality"
                    options={mockNationalities}
                    value={formData.nationality}
                    onChange={handleChange}
                    required
                    icon={<Flag size={18} className="text-zinc-400" />}
                    className="rounded-xl border-zinc-200 dark:border-zinc-800 focus:ring-blue-500 text-sm font-semibold"
                />

                <Select
                    label="Marital Status"
                    name="marital_status"
                    options={mockMaritalStatuses}
                    value={formData.marital_status}
                    onChange={handleChange}
                    required
                    icon={<Heart size={18} className="text-zinc-400" />}
                    className="rounded-xl border-zinc-200 dark:border-zinc-800 focus:ring-blue-500 text-sm font-semibold"
                />

                <Input
                    label="National ID Tag"
                    name="national_id"
                    value={formData.national_id || ''}
                    onChange={handleChange}
                    placeholder="ID Number"
                    icon={<FileText size={18} className="text-zinc-400" />}
                    className="rounded-xl border-zinc-200 dark:border-zinc-800 focus:ring-blue-500 text-sm font-semibold"
                />

                <div className="flex flex-col gap-2">
                    <span className="text-sm font-black text-zinc-900 dark:text-zinc-50 uppercase tracking-widest ml-1 mb-1">ID Scan</span>
                    <label className="relative flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[2rem] cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-900/50 hover:border-blue-300 dark:hover:border-blue-900/50 transition-all duration-300 overflow-hidden group">
                        {nationalIdPreview ? (
                            <img src={nationalIdPreview} alt="ID Preview" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                        ) : (
                            <div className="flex flex-col items-center gap-2 text-center px-4">
                                <div className="p-3 rounded-2xl bg-white dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 shadow-sm">
                                    <FileText size={24} className="text-zinc-400" />
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Attach Document</span>
                            </div>
                        )}
                        <input
                            type="file"
                            className="hidden"
                            accept="image/*"
                            onChange={(e) => handleFileChange('national_id_attachment', e.target.files[0])}
                        />
                    </label>
                </div>
            </div>
        </Card>
    );
};

export default PersonalDetailsForm;
