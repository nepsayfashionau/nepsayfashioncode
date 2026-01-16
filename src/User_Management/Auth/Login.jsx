import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';
import { auth, db } from "../../backend/Firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

function Login() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      return toast.error("Please enter both email and password");
    }

    setLoading(true);
    try {
      // 1. Authenticate with Firebase
      const userCredential = await signInWithEmailAndPassword(
        auth, 
        formData.email, 
        formData.password
      );
      const uid = userCredential.user.uid;

      // 2. Security Check: Verify if profile exists in Firestore
      // Path: users/{uid}/profiledetails/info
      const profileRef = doc(db, "users", uid, "profiledetails", "info");
      const profileSnap = await getDoc(profileRef);

      if (profileSnap.exists()) {
        toast.success("Welcome back!");
        navigate("/"); // Send to Home
      } else {
        // This case handles users who might have been created but didn't finish setup
        // (Though with our new flow, this shouldn't happen often)
        toast.warning("Please complete your profile setup.");
        // You could trigger a state change here to send them to the setup flow
      }
    } catch (error) {
      console.error(error.code);
      if (error.code === 'auth/invalid-credential') {
        toast.error("Invalid email or password");
      } else {
        toast.error(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold tracking-tight text-[var(--color-text)]">
          Welcome Back
        </h2>
        <p className="text-[var(--color-text-muted)] text-sm">
          Log in to access your Nepsey account
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleLogin}>
        {/* Email */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium px-1">Email Address</label>
          <div className="relative group">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)] group-focus-within:text-[var(--color-primary)] transition-colors" />
            <input
              type="email"
              required
              placeholder="name@example.com"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full h-12 pl-11 pr-4 rounded-xl border border-[var(--color-text-muted)]/20 bg-[var(--color-bg)] outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all"
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center px-1">
            <label className="text-sm font-medium">Password</label>
          </div>
          <div className="relative group">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)] group-focus-within:text-[var(--color-primary)] transition-colors" />
            <input
              type={showPassword ? "text" : "password"}
              required
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="w-full h-12 pl-11 pr-12 rounded-xl border border-[var(--color-text-muted)]/20 bg-[var(--color-bg)] outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 mt-6 flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] text-[var(--color-bg)] font-semibold hover:opacity-90 active:scale-[0.98] transition-all shadow-lg shadow-[var(--color-primary)]/10 disabled:opacity-70"
        >
          {loading ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <>
              Sign In
              <ArrowRight size={18} />
            </>
          )}
        </button>
      </form>
    </div>
  );
}

export default Login;