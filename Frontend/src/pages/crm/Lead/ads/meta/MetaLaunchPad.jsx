import React, { useState } from 'react';
import { useLaunchMetaCampaign } from '../../../hooks/useMetaAds';
import { Loader2, ArrowRight, Rocket, Target, Users, Sparkles, CheckCircle2 } from 'lucide-react';

const MetaLaunchPad = ({ onSuccess }) => {
    const launchMutation = useLaunchMetaCampaign();
    const [step, setStep] = useState(1);

    // State
    const [campaign, setCampaign] = useState({
        name: '', objective: 'OUTCOME_LEADS', budget_type: 'daily', budget_amount: 50, status: 'Active'
    });
    const [adset, setAdSet] = useState({
        name: 'Default Ad Set', optimization_goal: 'LEADS', billing_event: 'IMPRESSIONS', bid_amount: 5,
        target_location: 'US', age_min: 18, age_max: 65, gender: 'All'
    });
    const [creative, setCreative] = useState({
        name: 'Creative 1', format: 'IMAGE', media_url: '', headline: 'Sign Up Now', ad_text: 'Best offer ever.'
    });

    const handleLaunch = () => {
        const payload = {
            campaign: campaign,
            adsets: [{
                ...adset,
                creatives: [creative]
            }]
        };
        launchMutation.mutate(payload, {
            onSuccess: () => {
                if (onSuccess) onSuccess();
            }
        });
    };

    const steps = [
        { num: 1, title: 'Campaign', icon: Target },
        { num: 2, title: 'Audience', icon: Users },
        { num: 3, title: 'Creative', icon: Sparkles }
    ];

    return (
        <div className="max-w-5xl mx-auto">
            
            <div className="text-center mb-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 mb-4 shadow-lg shadow-blue-500/30">
                    <Rocket className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-4xl font-black bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                    Launch New Campaign
                </h3>
                <p className="text-gray-500 dark:text-gray-400">
                    Create and deploy your Meta ad campaign in 3 simple steps
                </p>
            </div>

            {/* Progress Steps */}
            <div className="mb-12">
                <div className="flex items-center justify-center gap-4">
                    {steps.map((s, idx) => (
                        <React.Fragment key={s.num}>
                            <StepIndicator
                                number={s.num}
                                title={s.title}
                                icon={s.icon}
                                active={step === s.num}
                                completed={step > s.num}
                            />
                            {idx < steps.length - 1 && (
                                <div className={`hidden md:block w-16 h-1 rounded-full transition-all duration-500 ${step > s.num ? 'bg-gradient-to-r from-blue-500 to-purple-500' : 'bg-gray-200 dark:bg-gray-700'
                                    }`}></div>
                            )}
                        </React.Fragment>
                    ))}
                </div>
            </div>

            {/* Form Card */}
            <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl opacity-0 group-hover:opacity-10 blur transition duration-500"></div>
                <div className="relative bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                    <div className="p-8 md:p-12">
                        {/* Step 1: Campaign */}
                        {step === 1 && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-right duration-500">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="p-3 bg-blue-500/10 rounded-xl">
                                        <Target className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <div>
                                        <h4 className="text-2xl font-black text-gray-900 dark:text-white">Campaign Details</h4>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">Set your campaign name and objective</p>
                                    </div>
                                </div>

                                <FormField
                                    label="Campaign Name"
                                    placeholder="e.g. Summer Sale 2026"
                                    value={campaign.name}
                                    onChange={e => setCampaign({ ...campaign, name: e.target.value })}
                                    required
                                />

                                <FormField
                                    label="Campaign Objective"
                                    type="select"
                                    value={campaign.objective}
                                    onChange={e => setCampaign({ ...campaign, objective: e.target.value })}
                                    options={[
                                        { value: 'OUTCOME_LEADS', label: 'Lead Generation' },
                                        { value: 'OUTCOME_SALES', label: 'Sales & Conversions' },
                                        { value: 'OUTCOME_TRAFFIC', label: 'Website Traffic' }
                                    ]}
                                />

                                <FormField
                                    label="Daily Budget ($)"
                                    type="number"
                                    placeholder="50"
                                    value={campaign.budget_amount}
                                    onChange={e => setCampaign({ ...campaign, budget_amount: e.target.value })}
                                    required
                                />

                                <div className="flex justify-end pt-6">
                                    <button
                                        onClick={() => setStep(2)}
                                        className="group flex items-center gap-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-2xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 hover:-translate-y-0.5 font-bold"
                                    >
                                        Next: Audience
                                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Step 2: Ad Set */}
                        {step === 2 && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-right duration-500">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="p-3 bg-purple-500/10 rounded-xl">
                                        <Users className="w-6 h-6 text-purple-600" />
                                    </div>
                                    <div>
                                        <h4 className="text-2xl font-black text-gray-900 dark:text-white">Target Audience</h4>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">Define who will see your ads</p>
                                    </div>
                                </div>

                                <FormField
                                    label="Ad Set Name"
                                    placeholder="Default Ad Set"
                                    value={adset.name}
                                    onChange={e => setAdSet({ ...adset, name: e.target.value })}
                                />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormField
                                        label="Target Location"
                                        placeholder="US"
                                        value={adset.target_location}
                                        onChange={e => setAdSet({ ...adset, target_location: e.target.value })}
                                    />

                                    <FormField
                                        label="Gender"
                                        type="select"
                                        value={adset.gender}
                                        onChange={e => setAdSet({ ...adset, gender: e.target.value })}
                                        options={[
                                            { value: 'All', label: 'All Genders' },
                                            { value: 'Male', label: 'Male' },
                                            { value: 'Female', label: 'Female' }
                                        ]}
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <FormField
                                        label="Minimum Age"
                                        type="number"
                                        value={adset.age_min}
                                        onChange={e => setAdSet({ ...adset, age_min: e.target.value })}
                                    />

                                    <FormField
                                        label="Maximum Age"
                                        type="number"
                                        value={adset.age_max}
                                        onChange={e => setAdSet({ ...adset, age_max: e.target.value })}
                                    />
                                </div>

                                <div className="flex justify-between pt-6">
                                    <button
                                        onClick={() => setStep(1)}
                                        className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white font-bold transition-colors"
                                    >
                                        <ArrowRight className="w-5 h-5 rotate-180" />
                                        Back
                                    </button>
                                    <button
                                        onClick={() => setStep(3)}
                                        className="group flex items-center gap-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-2xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 hover:-translate-y-0.5 font-bold"
                                    >
                                        Next: Creative
                                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Step 3: Creative */}
                        {step === 3 && (
                            <div className="space-y-6 animate-in fade-in slide-in-from-right duration-500">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="p-3 bg-orange-500/10 rounded-xl">
                                        <Sparkles className="w-6 h-6 text-orange-600" />
                                    </div>
                                    <div>
                                        <h4 className="text-2xl font-black text-gray-900 dark:text-white">Ad Creative</h4>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">Design your ad content</p>
                                    </div>
                                </div>

                                <FormField
                                    label="Creative Name"
                                    placeholder="Creative 1"
                                    value={creative.name}
                                    onChange={e => setCreative({ ...creative, name: e.target.value })}
                                />

                                <FormField
                                    label="Headline"
                                    placeholder="Sign Up Now"
                                    value={creative.headline}
                                    onChange={e => setCreative({ ...creative, headline: e.target.value })}
                                />

                                <FormField
                                    label="Ad Text"
                                    placeholder="Best offer ever."
                                    value={creative.ad_text}
                                    onChange={e => setCreative({ ...creative, ad_text: e.target.value })}
                                    multiline
                                />

                                <FormField
                                    label="Media URL (Image/Video)"
                                    placeholder="https://..."
                                    value={creative.media_url}
                                    onChange={e => setCreative({ ...creative, media_url: e.target.value })}
                                />

                                <div className="flex justify-between pt-6 border-t border-gray-200 dark:border-gray-700">
                                    <button
                                        onClick={() => setStep(2)}
                                        className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white font-bold transition-colors"
                                    >
                                        <ArrowRight className="w-5 h-5 rotate-180" />
                                        Back
                                    </button>
                                    <button
                                        onClick={handleLaunch}
                                        disabled={launchMutation.isPending}
                                        className="group relative flex items-center gap-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-10 py-4 rounded-2xl hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 transition-all duration-300 shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40 hover:-translate-y-0.5 font-bold text-lg"
                                    >
                                        {launchMutation.isPending ? (
                                            <>
                                                <Loader2 className="w-6 h-6 animate-spin" />
                                                Launching...
                                            </>
                                        ) : (
                                            <>
                                                <Rocket className="w-6 h-6 group-hover:scale-110 transition-transform" />
                                                Launch Campaign
                                            </>
                                        )}
                                        <div className="absolute inset-0 rounded-2xl bg-white opacity-0 group-hover:opacity-10 transition-opacity"></div>
                                    </button>
                                </div>

                                {launchMutation.error && (
                                    <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl">
                                        <p className="text-sm font-bold text-red-700 dark:text-red-300">
                                            {launchMutation.error.message}
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const StepIndicator = ({ number, title, icon: Icon, active, completed }) => (
    <div className="flex flex-col items-center gap-2">
        <div className={`relative flex items-center justify-center w-14 h-14 rounded-2xl transition-all duration-300 ${active
                ? 'bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/30 scale-110'
                : completed
                    ? 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-md'
                    : 'bg-gray-200 dark:bg-gray-700'
            }`}>
            {completed ? (
                <CheckCircle2 className="w-6 h-6 text-white" />
            ) : (
                <Icon className={`w-6 h-6 ${active || completed ? 'text-white' : 'text-gray-400'}`} />
            )}
        </div>
        <div className="text-center">
            <p className={`text-xs font-black uppercase tracking-wider ${active ? 'text-blue-600 dark:text-blue-400' : completed ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-400'
                }`}>
                {title}
            </p>
        </div>
    </div>
);

const FormField = ({ label, type = 'text', placeholder, value, onChange, options, required, multiline }) => (
    <div className="space-y-2">
        <label className="block text-sm font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
        </label>
        {type === 'select' ? (
            <select
                className="w-full px-4 py-4 bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-2xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all dark:text-white font-medium"
                value={value}
                onChange={onChange}
                required={required}
            >
                {options?.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
            </select>
        ) : multiline ? (
            <textarea
                className="w-full px-4 py-4 bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-2xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all dark:text-white font-medium min-h-[120px] resize-none"
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                required={required}
            />
        ) : (
            <input
                type={type}
                className="w-full px-4 py-4 bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-2xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all dark:text-white font-medium"
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                required={required}
            />
        )}
    </div>
);

export default MetaLaunchPad;
