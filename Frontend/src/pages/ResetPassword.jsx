import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { API_BASE_PUBLIC, fetcher } from '../baseApi';

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const getPasswordStrength = (pass) => {
        let score = 0;
        if (!pass) return { score: 0, label: '', color: 'bg-slate-200' };
        if (pass.length > 7) score += 1;
        if (/[A-Z]/.test(pass)) score += 1;
        if (/[0-9]/.test(pass)) score += 1;
        if (/[^A-Za-z0-9]/.test(pass)) score += 1;
        const map = [
            { label: 'Too Weak', color: 'bg-red-500' },
            { label: 'Weak', color: 'bg-red-400' },
            { label: 'Fair', color: 'bg-yellow-500' },
            { label: 'Good', color: 'bg-blue-500' },
            { label: 'Strong', color: 'bg-green-500' }
        ];
        return { score, ...map[score] };
    };

    const strength = getPasswordStrength(newPassword);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!token) {
            setError('Invalid or missing reset token');
            return;
        }
        if (newPassword !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }
        if (strength.score < 2) {
            setError('Please choose a stronger password');
            return;
        }

        setLoading(true);
        setError('');

        try {
            await fetcher(`${API_BASE_PUBLIC}/auth/reset-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token, new_password: newPassword }),
            });

            setSuccess(true);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (!token) {
        return (
            <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex items-center justify-center p-4">
                <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl w-full max-w-md text-center">
                    <AlertCircle size={64} className="text-red-500 mx-auto" />
                    <h1 className="text-2xl font-bold mt-4">Invalid Link</h1>
                    <p className="text-slate-500 mt-2">This password reset link is missing its secure token.</p>
                    <button onClick={() => navigate('/forgot-password')} className="mt-6 text-blue-500 hover:underline">
                        Request a new link
                    </button>
                </div>
            </div>
        );
    }

    if (success) {
        return (
            <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex items-center justify-center p-4">
                <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl w-full max-w-md text-center animate-in zoom-in-95 duration-300">
                    <CheckCircle size={64} className="text-green-500 mx-auto" />
                    <h1 className="text-2xl font-bold mt-4">Password reset!</h1>
                    <p className="text-slate-500 mt-2">Your new password has been set. You can now login.</p>
                    <button
                        onClick={() => navigate('/login')}
                        className="w-full mt-6 bg-blue-500 text-white font-semibold py-3 rounded-xl hover:bg-blue-600 shadow-md transition-all"
                    >
                        Login Now
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex items-center justify-center p-4">
            <form
                onSubmit={handleSubmit}
                className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl w-full max-w-md space-y-6 animate-in slide-in-from-bottom-4 duration-500"
            >
                <div className="flex flex-col items-center space-y-2">
                    <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                        <Lock size={32} className="text-blue-500" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Set New Password</h1>
                    <p className="text-sm text-center text-slate-500 dark:text-slate-400">
                        Create a strong password for your account.
                    </p>
                </div>

                {error && (
                    <p className="text-sm text-red-500 text-center bg-red-100 dark:bg-red-900/50 p-2 rounded-lg">
                        {error}
                    </p>
                )}

                <div className="space-y-4">
                    <div className="relative">
                        <input
                            type={showPassword ? 'text' : 'password'}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="New Password"
                            className="w-full p-3 rounded-xl bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                        >
                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                    </div>

                    {newPassword && (
                        <div className="space-y-1 px-1">
                            <div className="flex h-1.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                <div
                                    className={`h-full transition-all duration-300 ${strength.color}`}
                                    style={{ width: `${(strength.score / 4) * 100}%` }}
                                ></div>
                            </div>
                            <p className={`text-xs text-right font-medium ${strength.score < 2 ? 'text-red-500' : 'text-green-500'}`}>
                                {strength.label}
                            </p>
                        </div>
                    )}

                    <input
                        type={showPassword ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm New Password"
                        className="w-full p-3 rounded-xl bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading || (newPassword && strength.score < 2)}
                    className="w-full flex items-center justify-center bg-blue-500 text-white font-semibold py-3 rounded-xl shadow-md hover:bg-blue-600 transition-all disabled:opacity-50"
                >
                    {loading ? <LoadingSpinner size="sm" color="gray" className="border-white border-t-transparent" /> : 'Reset Password'}
                </button>
            </form>
        </div>
    );
};

export default ResetPassword;
