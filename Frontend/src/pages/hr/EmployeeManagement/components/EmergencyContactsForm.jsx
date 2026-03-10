import Card from '../../../../components/ui/Card';
import { API_HOST } from '../../../../baseApi';
import Button from '../../../../components/ui/Button';
import Input from '../../../../components/ui/input';
import { Phone, User, Heart, Minus, Plus, AlertCircle, FileText } from 'lucide-react';

const EmergencyContactsForm = ({ formData, handleArrayChange, addArrayItem, removeArrayItem, formValidationErrors }) => {

    const handleFileChange = (index, file) => {
        handleArrayChange(index, 'attachment', file, 'emergency_contacts');
    };

    const getFileNameFromUrl = (u) => {
        if (!u) return '';
        if (typeof u === 'string') {
            try { return decodeURIComponent(u.split('/').pop().split('?')[0]); } catch (e) { return u; }
        }
        if (typeof u === 'object' && u.path) return u.path.split('/').pop();
        return String(u);
    };

    return (
        <Card className="p-10 rounded-[2.5rem] shadow-sm border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
            <div className="flex justify-between items-center mb-10">
                <h2 className="text-2xl font-black text-zinc-900 dark:text-zinc-50 flex items-center gap-4 tracking-tight">
                    <div className="p-3 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 shadow-sm">
                        <Phone size={24} className="text-red-600 dark:text-red-400" />
                    </div>
                    Emergency Contacts
                </h2>
                <Button
                    type="button"
                    variant="secondary"
                    onClick={() =>
                        addArrayItem('emergency_contacts', { name: '', relationship: '', phone: '', national_id: '', attachment: null })
                    }
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl border-zinc-200 dark:border-zinc-800 font-bold text-xs uppercase tracking-widest hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all duration-300 shadow-sm"
                >
                    <Plus size={16} /> New Contact
                </Button>
            </div>

            {formValidationErrors.emergency_contacts && (
                <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 p-4 rounded-2xl mb-8 animate-in zoom-in-95 duration-300">
                    <p className="text-xs font-black text-red-900 dark:text-red-50 uppercase tracking-widest flex items-center gap-2">
                        <AlertCircle size={16} /> {formValidationErrors.emergency_contacts}
                    </p>
                </div>
            )}

            <div className="space-y-6">
                {formData.emergency_contacts.map((contact, index) => (
                    <div
                        key={index}
                        className="relative p-8 border border-zinc-200 dark:border-zinc-800 rounded-[2rem] bg-zinc-50/30 dark:bg-zinc-900/10 animate-in fade-in slide-in-from-right-4 duration-500 transition-all hover:bg-white dark:hover:bg-zinc-900/20"
                    >
                        {formData.emergency_contacts.length > 1 && (
                            <button
                                type="button"
                                onClick={() => removeArrayItem(index, 'emergency_contacts')}
                                className="absolute -top-3 -right-3 p-2.5 rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 text-zinc-400 hover:text-red-500 hover:border-red-200 shadow-sm transition-all duration-300 hover:scale-110 z-10"
                            >
                                <Minus size={16} />
                            </button>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 items-end">
                            <div className="lg:col-span-3">
                                <Input
                                    label="Legal Name"
                                    name={`contact_name_${index}`}
                                    value={contact.name}
                                    onChange={(e) => handleArrayChange(index, 'name', e.target.value, 'emergency_contacts')}
                                    placeholder="Full Name"
                                    icon={<User size={18} className="text-zinc-400" />}
                                    className="rounded-xl border-zinc-200 dark:border-zinc-800"
                                />
                            </div>
                            <div className="lg:col-span-2">
                                <Input
                                    label="Relation"
                                    name={`contact_relationship_${index}`}
                                    value={contact.relationship}
                                    onChange={(e) => handleArrayChange(index, 'relationship', e.target.value, 'emergency_contacts')}
                                    placeholder="e.g. Spouse"
                                    icon={<Heart size={18} className="text-zinc-400" />}
                                    className="rounded-xl border-zinc-200 dark:border-zinc-800"
                                />
                            </div>
                            <div className="lg:col-span-3">
                                <Input
                                    label="Mobile"
                                    name={`contact_phone_${index}`}
                                    type="tel"
                                    value={contact.phone}
                                    onChange={(e) => handleArrayChange(index, 'phone', e.target.value, 'emergency_contacts')}
                                    placeholder="+251..."
                                    icon={<Phone size={18} className="text-zinc-400" />}
                                    className="rounded-xl border-zinc-200 dark:border-zinc-800"
                                />
                            </div>
                            <div className="lg:col-span-2">
                                <Input
                                    label="ID Number"
                                    name={`contact_national_id_${index}`}
                                    value={contact.national_id || ''}
                                    onChange={(e) => handleArrayChange(index, 'national_id', e.target.value, 'emergency_contacts')}
                                    placeholder="Optional"
                                    icon={<FileText size={18} className="text-zinc-400" />}
                                    className="rounded-xl border-zinc-200 dark:border-zinc-800"
                                />
                            </div>
                            <div className="lg:col-span-2">
                                <span className="text-[10px] font-black uppercase tracking-widest text-zinc-500 dark:text-zinc-400 ml-1 mb-1.5 block">Supporting Doc</span>
                                <label className="flex items-center justify-center w-full h-11 px-4 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl cursor-pointer hover:bg-zinc-100/50 dark:hover:bg-zinc-800/50 text-zinc-500 transition-all duration-300">
                                    <span className="text-xs font-bold truncate max-w-[120px]">
                                        {contact.attachment ? (
                                            typeof contact.attachment === 'string' ?
                                                getFileNameFromUrl(contact.attachment) :
                                                contact.attachment.name
                                        ) : 'Attach'}
                                    </span>
                                    <input
                                        type="file"
                                        className="hidden"
                                        onChange={(e) => handleFileChange(index, e.target.files[0])}
                                    />
                                    <FileText size={14} className="ml-2 text-zinc-400" />
                                </label>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </Card>
    );
};

export default EmergencyContactsForm;
