import React, { useState } from 'react';
import { auth } from '../../../backend/Firebase';
import { sendPasswordResetEmail } from 'firebase/auth';
// Added Key icon to imports
import { X, Mail, Loader2, CheckCircle2, Key } from 'lucide-react';

export default function SendResetPassword({ isOpen, email, onClose }) {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleReset = async () => {
    if (!email) {
      alert("No email address found for this user.");
      return;
    }

    setLoading(true);
    try {
      // Firebase Auth reset logic
      await sendPasswordResetEmail(auth, email);
      setSent(true);
      
      // Auto-close after success
      setTimeout(() => {
        setSent(false);
        onClose();
      }, 3000);
    } catch (error) {
      console.error("Reset Email Error:", error);
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in-95 duration-300 border border-gray-100">
        <div className="flex justify-between items-start mb-6">
          <div className="p-4 bg-orange-50 text-orange-600 rounded-2xl shadow-sm">
            <Key size={24} />
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-2 mb-8">
          <h2 className="text-2xl font-black uppercase tracking-tighter text-gray-900">Security Reset</h2>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed">
            A secure recovery link will be dispatched to:
            <span className="block text-black mt-1 lowercase font-black text-xs">{email}</span>
          </p>
        </div>

        {sent ? (
          <div className="flex items-center gap-3 p-5 bg-green-50 text-green-600 rounded-[1.5rem] border border-green-100 animate-in fade-in slide-in-from-top-2">
            <CheckCircle2 size={20} />
            <div>
               <p className="text-[10px] font-black uppercase tracking-widest">Link Dispatched</p>
               <p className="text-[9px] font-bold opacity-80 uppercase">Check inbox or spam folder</p>
            </div>
          </div>
        ) : (
          <button
            onClick={handleReset}
            disabled={loading}
            className="w-full py-4 bg-black text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] flex items-center justify-center gap-2 hover:bg-orange-600 transition-all shadow-xl shadow-orange-100 disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <>
                <Mail size={16} />
                Send Reset Link
              </>
            )}
          </button>
        )}

        <p className="text-[8px] text-center font-bold text-gray-300 uppercase tracking-[0.3em] mt-8">
          Powered by Firebase Authentication Security
        </p>
      </div>
    </div>
  );
}