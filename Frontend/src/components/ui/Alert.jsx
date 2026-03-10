import { useEffect } from 'react';
import { CheckCircle, AlertCircle, X } from 'lucide-react';

export default function Alert({ type = 'info', title, message, onClose, autoHide = 4000 }) {
  useEffect(() => {
    if (!autoHide) return;
    const t = setTimeout(() => onClose && onClose(), autoHide);
    return () => clearTimeout(t);
  }, [autoHide, onClose]);

  const isSuccess = type === 'success';
  const isError = type === 'error';

  return (
    <div className="fixed top-6 right-6 z-50 max-w-md w-full">
      <div className={`flex items-start gap-3 p-4 rounded-xl shadow-lg border ${isSuccess ? 'bg-green-50 border-green-200 text-green-800' : isError ? 'bg-red-50 border-red-200 text-red-800' : 'bg-blue-50 border-blue-200 text-blue-800'}`} role="alert">
        <div className="mt-0.5">
          {isSuccess ? <CheckCircle className="w-6 h-6" /> : isError ? <AlertCircle className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
        </div>
        <div className="flex-1">
          {title && <div className="font-semibold mb-0.5">{title}</div>}
          <div className="text-sm">{message}</div>
        </div>
        <button onClick={() => onClose && onClose()} className="text-current p-1 rounded hover:bg-black/5">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
