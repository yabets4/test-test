import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, FileText, Send, Paperclip, X, CheckCircle2 } from 'lucide-react';
import { fetchProfile, submitQuoteRequest } from '../services/productService';

const services = [
    "L-shaped Sofa",
    "Custom Table",
    "Office Fit-Out",
    "Residential Project",
    "Commercial Seating",
    "Custom Cabinetry",
    "Furniture Repair"
];

export default function QuoteRequest() {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState(null);

    const [formData, setFormData] = useState({
        service_requested: '',
        notes: '',
        attachments: []
    });

    useEffect(() => {
        fetchProfile()
            .then(data => {
                setProfile(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Profile fetch error:", err);
                setError("Failed to load your profile details.");
                setLoading(false);
            });
    }, []);

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        setFormData(prev => ({
            ...prev,
            attachments: [...prev.attachments, ...files]
        }));
    };

    const removeAttachment = (index) => {
        setFormData(prev => ({
            ...prev,
            attachments: prev.attachments.filter((_, i) => i !== index)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);

        if (!formData.service_requested) {
            setError("Please select the service you are interested in.");
            setSubmitting(false);
            return;
        }

        const data = new FormData();
        data.append('service_requested', formData.service_requested);
        data.append('notes', formData.notes);
        formData.attachments.forEach(file => {
            data.append('attachments', file);
        });

        try {
            await submitQuoteRequest(data);
            setSuccess(true);
            setFormData({ service_requested: '', notes: '', attachments: [] });
        } catch (err) {
            setError(err.message || "Failed to submit request.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return (
        <div className="min-h-[60vh] flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto p-4 sm:p-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-500 to-purple-600 mb-2">
                        Request a Quote
                    </h1>
                    <p className="text-gray-400">Tell us about your project and we'll get back to you with a personalized offer.</p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-2xl">
                    <Sparkles className="w-5 h-5 text-blue-400" />
                    <span className="text-sm font-semibold text-blue-400 uppercase tracking-wider">Priority Service</span>
                </div>
            </div>

            <AnimatePresence>
                {success ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-emerald-500/10 border border-emerald-500/20 rounded-3xl p-12 text-center"
                    >
                        <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                        </div>
                        <h2 className="text-3xl font-bold text-white mb-4">Request Sent Successfully!</h2>
                        <p className="text-gray-400 text-lg mb-8">Our team has received your inquiry and will contact you shortly.</p>
                        <button
                            onClick={() => setSuccess(false)}
                            className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition shadow-lg shadow-emerald-600/20"
                        >
                            Submit Another Request
                        </button>
                    </motion.div>
                ) : (
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Profile Info Card */}
                        <div className="lg:col-span-1 space-y-6">
                            <div className="bg-gray-800/50 border border-gray-700 rounded-3xl p-6 backdrop-blur-sm">
                                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                                    <FileText className="w-4 h-4" /> Your Profile
                                </h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-[10px] uppercase tracking-tighter text-gray-500 font-bold">Full Name</label>
                                        <p className="text-white font-medium">{profile?.name || '---'}</p>
                                    </div>
                                    <div>
                                        <label className="text-[10px] uppercase tracking-tighter text-gray-500 font-bold">Email Address</label>
                                        <p className="text-white font-medium">{profile?.email || '---'}</p>
                                    </div>
                                    <div>
                                        <label className="text-[10px] uppercase tracking-tighter text-gray-500 font-bold">Phone Number</label>
                                        <p className="text-white font-medium">{profile?.primary_phone || '---'}</p>
                                    </div>
                                    <div className="pt-4 border-t border-gray-700/50">
                                        <p className="text-[10px] text-gray-500 italic">Incorrect info? Please contact support to update your profile.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Request Form Section */}
                        <div className="lg:col-span-2 space-y-6">
                            <div className="bg-gray-800 border border-gray-700 rounded-3xl p-6 sm:p-8 shadow-2xl">
                                {error && (
                                    <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm italic">
                                        {error}
                                    </div>
                                )}

                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-300 mb-2 uppercase tracking-wide">Service Requested</label>
                                        <select
                                            value={formData.service_requested}
                                            onChange={(e) => setFormData({ ...formData, service_requested: e.target.value })}
                                            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition"
                                            required
                                        >
                                            <option value="">Select a service...</option>
                                            {services.map(s => (
                                                <option key={s} value={s}>{s}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-300 mb-2 uppercase tracking-wide">Tell us more about your inquiry</label>
                                        <textarea
                                            rows={5}
                                            value={formData.notes}
                                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                            placeholder="Describe your requirements, dimensions, materials, or any other preferences..."
                                            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40 transition placeholder:text-gray-600"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-300 mb-2 uppercase tracking-wide">Attachments (Optional)</label>
                                        <div className="relative group">
                                            <input
                                                type="file"
                                                multiple
                                                onChange={handleFileChange}
                                                className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                            />
                                            <div className="w-full border-2 border-dashed border-gray-700 rounded-xl p-8 flex flex-col items-center justify-center gap-2 group-hover:bg-gray-700/30 transition">
                                                <Paperclip className="w-8 h-8 text-gray-500 group-hover:text-blue-400 transition" />
                                                <span className="text-gray-400 font-medium">Click or drag files to upload</span>
                                                <span className="text-[10px] text-gray-600 uppercase tracking-widest">Supports images, PDFS, and documents</span>
                                            </div>
                                        </div>

                                        {formData.attachments.length > 0 && (
                                            <div className="mt-4 flex flex-wrap gap-2">
                                                {formData.attachments.map((file, i) => (
                                                    <div key={i} className="flex items-center gap-2 bg-gray-700/50 border border-gray-600 px-3 py-1.5 rounded-full">
                                                        <span className="text-xs text-gray-200 truncate max-w-[150px]">{file.name}</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => removeAttachment(i)}
                                                            className="text-gray-400 hover:text-red-400"
                                                        >
                                                            <X className="w-3 h-3" />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-2xl font-bold text-lg shadow-xl shadow-blue-600/20 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-3 mt-8"
                                    >
                                        {submitting ? (
                                            <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                        ) : (
                                            <>
                                                <Send className="w-5 h-5" />
                                                Submit Quote Request
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </form>
                )}
            </AnimatePresence>
        </div>
    );
}
