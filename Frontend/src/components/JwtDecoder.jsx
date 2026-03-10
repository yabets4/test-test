import { useState } from "react";
import { Copy, Key, ShieldCheck, FileJson, GitCommit, ChevronRight, ChevronDown } from "lucide-react";

// A simple recursive component to render the collapsible JSON tree
const JsonTree = ({ data, level = 0 }) => {
  const [isOpen, setIsOpen] = useState(true);

  if (typeof data !== 'object' || data === null) {
    // Render primitive values
    const value = typeof data === 'string' ? `"${data}"` : data;
    const color = typeof data === 'string' ? 'text-green-400' : 'text-cyan-400';
    return <span className={color}>{String(value)}</span>;
  }

  const isArray = Array.isArray(data);
  const keys = Object.keys(data);
  const braceColor = 'text-slate-400';

  return (
    <div className="font-mono">
      <div className="flex items-center cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
        {keys.length > 0 && (
          <span className="mr-1 text-indigo-400">
            {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </span>
        )}
        <span className={braceColor}>{isArray ? '[' : '{'}</span>
        {!isOpen && keys.length > 0 && <span className="ml-1 text-slate-500">...</span>}
      </div>

      <div className={`${isOpen ? 'block' : 'hidden'} pl-4`}>
        {keys.map((key) => (
          <div key={key} className="flex flex-wrap">
            <span className="text-purple-400 mr-2">{!isArray && `"${key}":`}</span>
            <JsonTree data={data[key]} level={level + 1} />
            {level < keys.length - 1 && <span className={braceColor}>,</span>}
          </div>
        ))}
      </div>
      <span className={braceColor}>{isArray ? ']' : '}'}</span>
    </div>
  );
};


export default function JwtDecoder() {
  const [token, setToken] = useState("");
  const [decoded, setDecoded] = useState({ header: null, payload: null, signature: null });
  const [error, setError] = useState(null);

  const decodeJWT = () => {
    try {
      const parts = token.split(".");
      if (parts.length !== 3) {
        throw new Error("Invalid JWT format. A JWT must have three parts separated by dots.");
      }

      const decodeBase64 = (str) => {
        try {
          const base64 = str.replace(/-/g, "+").replace(/_/g, "/");
          return JSON.parse(atob(base64));
        } catch {
          return atob(str.replace(/-/g, "+").replace(/_/g, "/"));
        }
      };

      setDecoded({
        header: decodeBase64(parts[0]),
        payload: decodeBase64(parts[1]),
        signature: parts[2],
      });
      setError(null);
    } catch (err) {
      setError(err.message);
      setDecoded({ header: null, payload: null, signature: null });
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 p-4">
      <div className="w-full max-w-2xl bg-slate-800 text-slate-100 rounded-xl shadow-2xl p-6 transition-all duration-300 hover:shadow-xl">
        <div className="flex items-center justify-center gap-2 mb-6">
          <Key className="w-8 h-8 text-indigo-400" />
          <h2 className="text-3xl font-bold text-center text-indigo-400">JWT Decoder</h2>
        </div>
        
        <div className="mb-6 relative">
          <textarea
            className="w-full p-4 pr-12 text-sm bg-slate-700 text-slate-200 border border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-slate-400 resize-none transition-all duration-200 h-32"
            placeholder="Paste your JWT here..."
            value={token}
            onChange={(e) => {
              setToken(e.target.value);
              setError(null);
            }}
          />
          <button
            onClick={() => copyToClipboard(token)}
            className="absolute top-2 right-2 p-2 rounded-full text-slate-400 hover:text-indigo-400 focus:outline-none transition-colors duration-200"
            title="Copy JWT"
          >
            <Copy className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col items-center">
          <button
            onClick={decodeJWT}
            className="w-full px-6 py-3 font-semibold text-lg text-white bg-indigo-600 rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-200"
          >
            <span className="flex items-center justify-center gap-2">
              <ShieldCheck /> Decode JWT
            </span>
          </button>
          {error && (
            <div className="mt-4 w-full p-3 text-sm text-red-300 bg-red-900 rounded-lg border border-red-700">
              Error: {error}
            </div>
          )}
        </div>

        {decoded.header && (
          <div className="mt-8 space-y-6">
            <h3 className="text-2xl font-semibold text-slate-300">Decoded JWT</h3>
            
            {/* Header */}
            <div className="bg-slate-700 rounded-lg p-4 shadow-inner border border-slate-600">
              <div className="flex items-center gap-2 mb-2 text-slate-400">
                <FileJson className="w-5 h-5" />
                <span className="font-semibold text-lg">Header</span>
              </div>
              <pre className="p-4 bg-slate-800 rounded-lg break-all text-sm font-mono text-slate-200 whitespace-pre-wrap">{JSON.stringify(decoded.header, null, 2)}</pre>
            </div>
            
            {/* Payload (now with the JSON tree) */}
            <div className="bg-slate-700 rounded-lg p-4 shadow-inner border border-slate-600">
              <div className="flex items-center gap-2 mb-2 text-slate-400">
                <FileJson className="w-5 h-5" />
                <span className="font-semibold text-lg">Payload</span>
              </div>
              <div className="p-4 bg-slate-800 rounded-lg text-sm text-slate-200">
                <JsonTree data={decoded.payload} />
              </div>
            </div>
            
            {/* Signature */}
            <div className="bg-slate-700 rounded-lg p-4 shadow-inner border border-slate-600">
              <div className="flex items-center gap-2 mb-2 text-slate-400">
                <GitCommit className="w-5 h-5" />
                <span className="font-semibold text-lg">Signature</span>
              </div>
              <div className="p-4 bg-slate-800 rounded-lg break-all text-sm font-mono text-slate-200">
                {decoded.signature}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}