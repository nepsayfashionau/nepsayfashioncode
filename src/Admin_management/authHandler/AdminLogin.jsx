import React, { useState } from 'react';
import { useAdmin } from "../authHandler/AdminAuth"; // Use the new Admin Context
import { useNavigate } from "react-router-dom";
import { Lock, Mail, ArrowRight, ShieldCheck } from "lucide-react";
import { toast } from "react-toastify";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  
  // Destructure from useAdmin instead of useAuth
  const { adminLogin } = useAdmin(); 
  const navigate = useNavigate();

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      /**
       * 1. Independent Admin Login
       * This function (defined in AdminContext) handles both the 
       * Firebase Auth sign-in AND the Firestore 'admin' collection check.
       */
      await adminLogin(email, password);
      
      toast.success("Identity Verified. Accessing Management Suite...");
      navigate("/admin"); // Redirect to the RootAdmin index
      
    } catch (err) {
      console.error("Admin Login failure:", err);
      // The error message comes from our AdminContext (e.g., "Unauthorized: Not a staff account.")
      toast.error(err.message || "Invalid Credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)] p-6">
      <div className="max-w-md w-full space-y-8 bg-[var(--color-surface)] p-10 rounded-[2.5rem] border border-[var(--color-text-muted)]/10 shadow-2xl">
        
        {/* Branding & Header */}
        <div className="text-center">
          <div className="inline-flex p-4 bg-orange-100 text-orange-600 rounded-3xl mb-4">
            <ShieldCheck size={32} />
          </div>
          <h1 className="text-3xl font-black uppercase tracking-tighter text-[var(--color-text)]">
            Staff Portal
          </h1>
          <p className="text-sm text-[var(--color-text-muted)] mt-2 font-medium">
            Nepsey Fashion Administrative Access
          </p>
        </div>

        <form onSubmit={handleAdminLogin} className="space-y-5">
          {/* Staff Email */}
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" size={20} />
            <input 
              type="email"
              required
              placeholder="Staff Email"
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-[var(--color-bg)] border border-[var(--color-text-muted)]/20 outline-none focus:ring-2 ring-orange-500/20 focus:border-orange-500 transition-all font-medium"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Password */}
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" size={20} />
            <input 
              type="password"
              required
              placeholder="Password"
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-[var(--color-bg)] border border-[var(--color-text-muted)]/20 outline-none focus:ring-2 ring-orange-500/20 focus:border-orange-500 transition-all font-medium"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white py-4 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-black/10"
          >
            {loading ? "Verifying..." : (
              <>Enter Dashboard <ArrowRight size={18} /></>
            )}
          </button>
        </form>

        <div className="text-center pt-4 border-t border-[var(--color-text-muted)]/10">
          <button 
            onClick={() => navigate("/")}
            className="text-xs font-bold text-[var(--color-text-muted)] hover:text-black transition-colors uppercase tracking-widest"
          >
            Exit to Public Store
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;