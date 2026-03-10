import React, { useState, useEffect } from 'react';
import { Check, Star, Zap, Shield, ArrowRight, Loader2 } from 'lucide-react';
import { API_BASE, getAuthHeaders } from '../../baseApi';

export default function SubscriptionRenewalPage() {
    const [tiers, setTiers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedTier, setSelectedTier] = useState(null);
    const [processing, setProcessing] = useState(false);
    const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' | 'yearly'
    const [step, setStep] = useState('selection'); // 'selection' | 'payment'
    const [paymentInfo, setPaymentInfo] = useState(null);
    const [file, setFile] = useState(null);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchTiers();
    }, []);

    const fetchTiers = async () => {
        try {
            const res = await fetch(`${API_BASE}/pricing-tiers`, {
                headers: getAuthHeaders(),
            });
            if (!res.ok) throw new Error('Failed to fetch pricing tiers');
            const data = await res.json();
            // Handle both { data: [...] } and [...] response formats
            const tiersList = Array.isArray(data) ? data : (data.data || []);
            setTiers(tiersList);
        } catch (error) {
            console.error(error);
            console.error(error);
            // alert('Could not load subscription options.');
        } finally {
            setLoading(false);
        }
    };

    const handleSubscribe = async (tier) => {
        if (!confirm(`Are you sure you want to subscribe to ${tier.name} (${billingCycle})?`)) return;

        setProcessing(true);
        try {
            const res = await fetch(`${API_BASE}/payments/initiate`, {
                method: 'POST',
                headers: {
                    ...getAuthHeaders(),
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    pricing_tier_id: tier.tier_id,
                    payment_method: 'Bank Transfer', // Defaulting for now, could be dynamic
                    billing_cycle: billingCycle
                }),
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.message || 'Payment initiation failed');
            }

            const data = await res.json();
            // Store payment info and show payment confirmation view
            // data.data contains { payment: {...}, tier: {...} }
            setPaymentInfo(data.data.payment);
            setStep('payment');
            // alert('Subscription request initiated! Please complete payment.');
        } catch (error) {
            console.error(error);
            alert(error.message);
        } finally {
            setProcessing(false);
        }
    };

    const handleUploadProof = async (e) => {
        e.preventDefault();
        if (!file || !paymentInfo) return;

        const formData = new FormData();
        formData.append('file', file);

        // Robust ID extraction (handles both flat payment object and nested wrapper)
        const paymentId = paymentInfo.id || paymentInfo.payment?.id;

        if (!paymentId) {
            alert("Error: Could not find payment reference. Please refresh the page and try again.");
            return;
        }

        setUploading(true);
        try {
            const res = await fetch(`${API_BASE}/payments/${paymentId}/evidence`, {
                method: 'POST',
                headers: getAuthHeaders(true), // true for FormData
                body: formData,
            });

            if (!res.ok) throw new Error('Failed to upload proof');

            alert('Payment proof uploaded successfully! Your subscription will be active once approved.');
            window.location.href = '/dashboard';
        } catch (error) {
            console.error(error);
            alert('Upload failed: ' + error.message);
        } finally {
            setUploading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-900">
                <Loader2 className="w-12 h-12 text-violet-500 animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white relative overflow-hidden font-sans">
            {/* Background Effects */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
                <div className="absolute top-10 left-10 w-96 h-96 bg-violet-600/20 rounded-full blur-[100px]" />
                <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px]" />
            </div>

            {/* Payment Step */}
            {step === 'payment' && paymentInfo && (
                <div className="relative z-10 max-w-2xl mx-auto px-4 py-16">
                    <div className="bg-gray-800/60 backdrop-blur-xl rounded-3xl p-8 border border-white/10 shadow-2xl animate-fade-in-up">
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Shield className="w-8 h-8 text-green-400" />
                            </div>
                            <h2 className="text-3xl font-bold text-white mb-2">Complete Your Payment</h2>
                            <p className="text-gray-400">Please transfer the total amount to the account below.</p>
                        </div>

                        <div className="bg-gray-900/50 rounded-xl p-6 mb-8 space-y-4 border border-white/5">
                            <div className="flex justify-between items-center border-b border-white/5 pb-2">
                                <span className="text-gray-400">Amount Due</span>
                                <span className="text-2xl font-bold text-white">${paymentInfo.amount}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-400">Bank Name</span>
                                <span className="font-medium text-white">Commercial Bank of Ethiopia</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-400">Account Number</span>
                                <span className="font-mono font-medium text-yellow-400 tracking-wider">1000123456789</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-gray-400">Reference Code</span>
                                <span className="font-mono font-bold text-violet-400 bg-violet-500/10 px-2 py-1 rounded">
                                    {paymentInfo.payment_reference || paymentInfo.id || 'REF-123'}
                                </span>
                            </div>
                        </div>

                        <form onSubmit={handleUploadProof} className="space-y-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Upload Payment Receipt</label>
                                <div className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${file ? 'border-green-500/50 bg-green-500/5' : 'border-gray-600 hover:border-violet-500/50 hover:bg-gray-800'}`}>
                                    <input
                                        type="file"
                                        accept="image/*,.pdf"
                                        onChange={(e) => setFile(e.target.files[0])}
                                        className="hidden"
                                        id="proof-upload"
                                    />
                                    <label htmlFor="proof-upload" className="cursor-pointer block w-full h-full">
                                        {file ? (
                                            <div className="flex items-center justify-center text-green-400">
                                                <Check className="w-5 h-5 mr-2" />
                                                <span className="truncate max-w-[200px]">{file.name}</span>
                                            </div>
                                        ) : (
                                            <div className="text-gray-400">
                                                <p className="font-medium text-white mb-1">Click to upload</p>
                                                <p className="text-xs">JPG, PNG or PDF (Max 5MB)</p>
                                            </div>
                                        )}
                                    </label>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <button
                                    type="button"
                                    onClick={() => setStep('selection')}
                                    className="flex-1 py-4 rounded-xl font-bold text-gray-300 bg-gray-700/50 hover:bg-gray-700 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={!file || uploading}
                                    className={`flex-[2] py-4 rounded-xl font-bold text-lg transition-all duration-300 flex items-center justify-center
                                        ${!file || uploading
                                            ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                                            : 'bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:shadow-lg hover:shadow-green-600/25'
                                        }
                                    `}
                                >
                                    {uploading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Submit Proof'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {step === 'selection' && (
                <div className="relative z-10 max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-blue-400 to-violet-400 mb-4 animate-gradient-x">
                            Choose Your Power
                        </h1>
                        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                            Unlock the full potential of your enterprise with our premium plans. Scalable, secure, and supercharged.
                        </p>

                        {/* Billing Cycle Toggle */}
                        <div className="mt-8 inline-flex bg-gray-800/50 backdrop-blur-md rounded-full p-1 ring-1 ring-white/10">
                            <button
                                onClick={() => setBillingCycle('monthly')}
                                className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${billingCycle === 'monthly'
                                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-lg'
                                    : 'text-gray-400 hover:text-white'
                                    }`}
                            >
                                Monthly
                            </button>
                            <button
                                onClick={() => setBillingCycle('yearly')}
                                className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${billingCycle === 'yearly'
                                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-lg'
                                    : 'text-gray-400 hover:text-white'
                                    }`}
                            >
                                Yearly <span className="ml-1 text-xs text-amber-300 font-bold">-20%</span>
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {tiers.map((tier) => (
                            <div
                                key={tier.tier_id}
                                onMouseEnter={() => setSelectedTier(tier.tier_id)}
                                onMouseLeave={() => setSelectedTier(null)}
                                className={`relative group rounded-3xl p-8 transition-all duration-500 bg-gray-800/40 backdrop-blur-xl border border-white/10 hover:border-violet-500/50 hover:bg-gray-800/60 hover:shadow-2xl hover:shadow-violet-500/10 hover:-translate-y-2
                                ${selectedTier === tier.tier_id ? 'ring-2 ring-violet-500' : ''}
                            `}
                            >
                                {/* Popular Badge (Mock logic, can be real) */}
                                {tier.name === 'Enterprise' && (
                                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold px-4 py-1 rounded-full shadow-lg">
                                        MOST POPULAR
                                    </div>
                                )}

                                <div className="flex items-center justify-between mb-6">
                                    <span className={`p-3 rounded-2xl bg-${tier.name === 'Pro' ? 'violet' : 'blue'}-500/20 text-${tier.name === 'Pro' ? 'violet' : 'blue'}-400`}>
                                        {tier.name === 'Enterprise' ? <Shield className="w-6 h-6" /> : <Zap className="w-6 h-6" />}
                                    </span>
                                    <span className="text-3xl font-bold text-white">
                                        {billingCycle === 'monthly' ? tier.monthly_price : tier.annual_price}
                                        <span className="text-base font-normal text-gray-400 ml-1">/{billingCycle === 'monthly' ? 'mo' : 'yr'}</span>
                                    </span>
                                </div>

                                <h3 className="text-2xl font-bold mb-2">{tier.name}</h3>
                                <p className="text-gray-400 text-sm mb-6">{tier.description || 'Perfect for growing businesses.'}</p>

                                <div className="space-y-4 mb-8">
                                    <div className="flex items-start">
                                        <Check className="w-5 h-5 text-green-400 mr-3 shrink-0" />
                                        <span className="text-gray-300 text-sm">
                                            {tier.included_users === 2147483647 ? 'Unlimited' : tier.included_users} Users Included
                                        </span>
                                    </div>
                                    <div className="flex items-start">
                                        <Check className="w-5 h-5 text-green-400 mr-3 shrink-0" />
                                        <span className="text-gray-300 text-sm">
                                            {Number(tier.total_customer) === 0 ? 'Unlimited' : tier.total_customer} Customers
                                        </span>
                                    </div>
                                    <div className="flex items-start">
                                        <Check className="w-5 h-5 text-green-400 mr-3 shrink-0" />
                                        <span className="text-gray-300 text-sm">
                                            {Number(tier.total_leads) === 0 ? 'Unlimited' : tier.total_leads} Leads
                                        </span>
                                    </div>
                                    {Array.isArray(tier.modules) && tier.modules.map((mod, i) => {
                                        const modName = typeof mod === 'string' ? mod : (mod?.name || String(mod));
                                        return (
                                            <div key={i} className="flex items-start">
                                                <Check className="w-5 h-5 text-violet-400 mr-3 shrink-0" />
                                                <span className="text-gray-300 text-sm capitalize">{modName.replace('_', ' ')} Module</span>
                                            </div>
                                        );
                                    })}
                                </div>

                                <button
                                    onClick={() => handleSubscribe(tier)}
                                    disabled={processing}
                                    className={`w-full py-4 rounded-xl font-bold text-lg transition-all duration-300 flex items-center justify-center group-hover:scale-[1.02]
                                    ${processing
                                            ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                                            : 'bg-gradient-to-r from-violet-600 via-blue-600 to-violet-600 bg-[length:200%_auto] animate-gradient-x text-white hover:shadow-lg hover:shadow-violet-600/25'
                                        }
                                `}
                                >
                                    {processing ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                                        <>
                                            Get Started <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                                        </>
                                    )}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
