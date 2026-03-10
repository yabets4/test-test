import React, { useEffect, useState } from 'react';
import usePendingPayments from '../../hooks/usePendingPayments';
import Button from '../../components/Button';
import { BASE } from '../../hooks/api';

export default function BankTransferApprovals() {
  const { payments, loading, error, fetchPending, verifyPayment } = usePendingPayments();
  const [selected, setSelected] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  
  const [approvingId, setApprovingId] = useState(null);
  const [txNumber, setTxNumber] = useState('');
  const [localError, setLocalError] = useState(null);

  useEffect(() => {
    fetchPending().catch(() => {});
  }, [fetchPending]);

  const handleApprove = async (id) => {
    if (!txNumber) {
      setLocalError("Transaction number is required");
      return;
    }
    try {
      await verifyPayment(id, 'approve', '', txNumber);
      setApprovingId(null);
      setTxNumber('');
      setLocalError(null);
    } catch (err) {
      setLocalError(err.message || 'Approve failed');
    }
  };

  const handleReject = async (id) => {
    if (!rejectReason) return;
    try {
      await verifyPayment(id, 'reject', rejectReason);
      setRejectReason('');
      setSelected(null);
    } catch (err) {
      setLocalError(err.message || 'Reject failed');
    }
  };

  return (
    <div className="min-h-screen transition-colors duration-300 bg-slate-50 dark:bg-slate-950 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Header Section */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h3 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              Payment Verification
            </h3>
            <p className="text-slate-500 dark:text-slate-400 font-medium">Review and validate incoming bank transfers.</p>
          </div>
          <Button 
            onClick={() => fetchPending()} 
            className="bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 px-6 py-2.5 rounded-xl hover:bg-slate-800 dark:hover:bg-white transition-all flex items-center gap-2 border-none"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            Refresh Feed
          </Button>
        </header>

        {/* Error Alert */}
        {(localError || error) && (
          <div className="bg-rose-50 dark:bg-rose-950/30 border-l-4 border-rose-500 p-4 mb-8 text-rose-700 dark:text-rose-400 text-sm font-medium rounded-r-lg flex justify-between items-center">
            <span>{localError || error}</span>
            <button onClick={() => setLocalError(null)} className="opacity-50 hover:opacity-100">✕</button>
          </div>
        )}

        {/* Loading State */}
        {loading && payments.length === 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[1, 2].map(i => (
              <div key={i} className="h-80 bg-slate-200 dark:bg-slate-900 animate-pulse rounded-[2rem]" />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && payments.length === 0 && (
          <div className="text-center py-24 bg-white dark:bg-slate-900 rounded-[2.5rem] border-2 border-dashed border-slate-200 dark:border-slate-800">
            <div className="bg-slate-100 dark:bg-slate-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
            </div>
            <p className="text-slate-900 dark:text-white font-bold text-xl">Queue Clear</p>
            <p className="text-slate-500 dark:text-slate-400">All pending transfers have been processed.</p>
          </div>
        )}

        {/* Grid View */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {payments.map((p) => (
            <div key={p.id} className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/40 dark:shadow-none overflow-hidden flex flex-col group transition-all duration-300 hover:border-indigo-200 dark:hover:border-indigo-900">
              
              <div className="p-8 pb-4 flex justify-between items-start">
                <div className="max-w-[60%]">
                  <h4 className="text-xl font-bold text-slate-900 dark:text-white truncate" title={p.company_name}>
                    {p.company_name}
                  </h4>
                  <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mt-1">{p.billing_contact_name}</p>
                  <p className="text-slate-400 dark:text-slate-500 text-xs italic truncate">{p.billing_email}</p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-emerald-600 dark:text-emerald-400 font-black text-2xl tracking-tight">
                    {p.amount}
                  </div>
                  <div className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest leading-none">
                    {p.currency}
                  </div>
                </div>
              </div>

              <div className="px-8 py-4">
                <div className="relative group/img overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800 aspect-video border border-slate-200 dark:border-slate-700 shadow-inner">
                  {p.proof_url ? (
                    <>
                      <img 
                        src={p.proof_url.startsWith('http') ? p.proof_url : `${BASE}${p.proof_url}`} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover/img:scale-110" 
                        alt="Payment Proof"
                      />
                      <a 
                        href={p.proof_url.startsWith('http') ? p.proof_url : `${BASE}${p.proof_url}`}
                        target="_blank"
                        rel="noreferrer"
                        className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center text-white font-bold backdrop-blur-sm"
                      >
                        View Receipt Details
                      </a>
                    </>
                  ) : (
                    <div className="flex items-center justify-center h-full text-slate-400 dark:text-slate-600 italic text-sm">No Receipt Image</div>
                  )}
                </div>
                <div className="mt-4 flex justify-between items-center text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-tighter">
                  <span>ID: #{p.id}</span>
                  <span>Submitted: {new Date(p.created_at).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="mt-auto p-6 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800">
                {approvingId === p.id ? (
                  <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <label className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase ml-1">Internal Reference Number</label>
                    <input 
                      autoFocus
                      value={txNumber}
                      onChange={(e) => setTxNumber(e.target.value)}
                      placeholder="e.g. TXN-9920-X"
                      className="w-full px-4 py-3 rounded-xl border-2 border-indigo-200 dark:border-indigo-900 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:border-indigo-500 outline-none transition-all placeholder:text-slate-300 dark:placeholder:text-slate-700"
                    />
                    <div className="flex gap-2 pt-1">
                      <Button onClick={() => handleApprove(p.id)} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-bold shadow-lg shadow-indigo-200 dark:shadow-none transition-all">Confirm Approval</Button>
                      <Button onClick={() => {setApprovingId(null); setTxNumber('');}} className="bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-5 rounded-xl">Cancel</Button>
                    </div>
                  </div>
                ) : selected === p.id ? (
                  <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <label className="text-[10px] font-bold text-rose-600 dark:text-rose-400 uppercase ml-1">Reason for Rejection</label>
                    <textarea 
                      autoFocus
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Insufficient funds, invalid proof, etc..."
                      className="w-full px-4 py-3 rounded-xl border-2 border-rose-200 dark:border-rose-900 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:border-rose-500 outline-none min-h-[100px] transition-all placeholder:text-slate-300 dark:placeholder:text-slate-700"
                    />
                    <div className="flex gap-2 pt-1">
                      <Button onClick={() => handleReject(p.id)} className="flex-1 bg-rose-600 hover:bg-rose-700 text-white py-3 rounded-xl font-bold shadow-lg shadow-rose-200 dark:shadow-none transition-all">Reject Payment</Button>
                      <Button onClick={() => setSelected(null)} className="bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-5 rounded-xl">Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-4">
                    <Button 
                      onClick={() => setApprovingId(p.id)} 
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white border-none font-bold py-3.5 rounded-2xl transition-all active:scale-95"
                    >
                      Approve
                    </Button>
                    <Button 
                      onClick={() => setSelected(p.id)} 
                      className="flex-1 bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600 border-none font-bold py-3.5 rounded-2xl transition-all active:scale-95"
                    >
                      Reject
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}