import React, { useState } from 'react';
import { Mail, Lock, ShieldCheck, ArrowRight } from 'lucide-react';
import { toast } from 'react-toastify';

function Register({ onContinue }) {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [showPassword, setShowPassword] = useState(false);

  const handleLocalSubmit = (e) => {
    e.preventDefault();

    // 1. Validation Logic
    const { email, password, confirmPassword } = formData;

    if (!email || !password || !confirmPassword) {
      return toast.error("Please fill in all fields");
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return toast.error("Please enter a valid email address");
    }

    if (password.length < 6) {
      return toast.error("Password must be at least 6 characters");
    }

    if (password !== confirmPassword) {
      return toast.error("Passwords do not match");
    }

    // 2. Pass data to RootAuth (no Firebase call here)
    onContinue({ email, password });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold tracking-tight text-[var(--color-text)]">
          Join Us
        </h2>
        <p className="text-[var(--color-text-muted)] text-sm px-4">
          Step 1: Create your login credentials
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleLocalSubmit}>
        {/* Email Input */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium px-1">Email Address</label>
          <div className="relative group">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)] group-focus-within:text-[var(--color-primary)] transition-colors" />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="name@example.com"
              className="w-full h-12 pl-11 pr-4 rounded-xl border border-[var(--color-text-muted)]/20 bg-[var(--color-bg)] outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all"
            />
          </div>
        </div>

        {/* Password Input */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium px-1">Password</label>
          <div className="relative group">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)] group-focus-within:text-[var(--color-primary)] transition-colors" />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="w-full h-12 pl-11 pr-12 rounded-xl border border-[var(--color-text-muted)]/20 bg-[var(--color-bg)] outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
            >
              <ShieldCheck size={20} className={showPassword ? "text-[var(--color-primary)]" : ""} />
            </button>
          </div>
        </div>

        {/* Confirm Password Input */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium px-1">Confirm Password</label>
          <div className="relative group">
            <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)] group-focus-within:text-[var(--color-primary)] transition-colors" />
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="••••••••"
              className="w-full h-12 pl-11 pr-4 rounded-xl border border-[var(--color-text-muted)]/20 bg-[var(--color-bg)] outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all"
            />
          </div>
        </div>

        {/* Action Button */}
        <button
          type="submit"
          className="w-full h-12 mt-4 flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] text-[var(--color-bg)] font-semibold hover:opacity-90 active:scale-[0.95] transition-all shadow-lg shadow-[var(--color-primary)]/10"
        >
          Continue to Profile
          <ArrowRight size={18} />
        </button>
      </form>
    </div>
  );
}

export default Register;