// src/components/AlertWindow.jsx
import { CheckCircle, XCircle, AlertTriangle, Info, X } from "lucide-react";

const icons = {
  success: <CheckCircle className="w-6 h-6 text-green-600" />,
  error: <XCircle className="w-6 h-6 text-red-600" />,
  warning: <AlertTriangle className="w-6 h-6 text-yellow-600" />,
  info: <Info className="w-6 h-6 text-blue-600" />,
};

const colors = {
  success: "bg-green-50 border-green-300 text-green-800",
  error: "bg-red-50 border-red-300 text-red-800",
  warning: "bg-yellow-50 border-yellow-300 text-yellow-800",
  info: "bg-blue-50 border-blue-300 text-blue-800",
};

export default function AlertWindow({ type = "info", message, onClose }) {
  return (
    <div
      className={`flex items-center gap-3 p-4 border rounded-xl shadow-md ${colors[type]}`}
    >
      {icons[type]}
      <p className="flex-1 text-sm">{message}</p>
      <button
        onClick={onClose}
        className="text-gray-500 hover:text-gray-700 transition"
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}
