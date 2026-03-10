import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { API_BASE_PUBLIC, fetcher } from '../baseApi';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await fetcher(`${API_BASE_PUBLIC}/auth/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });

            setSubmitted(true);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (submitted) {
        return (
            <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex items-center justify-center p-4">
                <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-xl w-full max-w-md space-y-6 text-center animate-in zoom-in-95 duration-300">
                    <div className="flex flex-col items-center space-y-4">
                        <CheckCircle size={64} className="text-green-500" />
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Check your email</h1>
                        <p className="text-slate-500 dark:text-slate-400">
                            If an account exists for {email}, we've sent a password reset link.
                            Please check your inbox and spam folder.
                        </p>
                    </div>
                    <button
                        onClick={() => navigate('/login')}
                        className="w-full bg-blue-500 text-white font-semibold py-3 rounded-xl hover:bg-blue-600 transition-colors"
                    >
                        Return to Login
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
                        <Mail size={32} className="text-blue-500" />
                    </div>
                    <h1 className="text-2xl font-bold text-center text-slate-900 dark:text-slate-100">
                        Forgot Password?
                    </h1>
                    <p className="text-sm text-center text-slate-500 dark:text-slate-400">
                        Enter your email and we'll send you a link to reset your password.
                    </p>
                </div>

                {error && (
                    <p className="text-sm text-red-500 text-center bg-red-100 dark:bg-red-900/50 p-2 rounded-lg">
                        {error}
                    </p>
                )}

                <div className="space-y-4">
                    <div className="relative">
                        <Mail size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Your email address"
                            className="w-full p-3 pl-10 rounded-xl bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-900 dark:text-slate-100"
                            required
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center bg-blue-500 text-white font-semibold py-3 rounded-xl shadow-md hover:bg-blue-600 transition-colors"
                >
                    {loading ? <LoadingSpinner size="sm" color="gray" className="border-white border-t-transparent" /> : 'Send Reset Link'}
                </button>

                <Link
                    to="/login"
                    className="flex items-center justify-center gap-2 text-sm text-slate-500 hover:text-blue-500 transition-colors"
                >
                    <ArrowLeft size={16} />
                    Back to Login
                </Link>
            </form>
        </div>
    );
};

export default ForgotPassword;
