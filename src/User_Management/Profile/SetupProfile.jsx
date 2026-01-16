import React, { useState } from 'react';
import { User, Phone, PhoneForwarded, ArrowRight } from 'lucide-react';
import { toast } from 'react-toastify';
import CountryCodeSelect from '../../data/CountryCodeSelect';

function SetupProfile({ onContinue }) {
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    altPhone: "",
    gender: ""
  });
  const [countryCode, setCountryCode] = useState("+977");

  const handleLocalSubmit = (e) => {
    e.preventDefault();

    // 1. Validation
    if (!formData.fullName || !formData.phone || !formData.gender) {
      return toast.error("Please fill in all required fields");
    }

    if (formData.phone.length < 7) {
      return toast.error("Please enter a valid phone number");
    }

    // 2. Format data and pass to RootAuth
    const profileData = {
      fullName: formData.fullName,
      primaryPhone: `${countryCode}${formData.phone}`,
      altPhone: formData.altPhone ? formData.altPhone : null,
      gender: formData.gender,
    };

    onContinue(profileData);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-right duration-500">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold tracking-tight text-[var(--color-text)]">
          Profile Details
        </h2>
        <p className="text-[var(--color-text-muted)] text-sm px-4">
          Step 2: Tell us more about yourself
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleLocalSubmit}>
        
        {/* Full Name */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium px-1">Full Name</label>
          <div className="relative group">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)] group-focus-within:text-[var(--color-primary)] transition-colors" />
            <input
              type="text"
              name="fullName"
              required
              value={formData.fullName}
              onChange={handleChange}
              placeholder="John Doe"
              className="w-full h-12 pl-11 pr-4 rounded-xl border border-[var(--color-text-muted)]/20 bg-[var(--color-bg)] outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all"
            />
          </div>
        </div>

        {/* Primary Phone */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium px-1">Phone Number</label>
          <div className="flex gap-2">
            <CountryCodeSelect value={countryCode} onChange={setCountryCode} />
            <div className="relative flex-1 group">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)] group-focus-within:text-[var(--color-primary)] transition-colors" />
              <input
                type="tel"
                name="phone"
                required
                value={formData.phone}
                onChange={handleChange}
                placeholder="98XXXXXXXX"
                className="w-full h-12 pl-11 pr-4 rounded-xl border border-[var(--color-text-muted)]/20 bg-[var(--color-bg)] outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all"
              />
            </div>
          </div>
        </div>

        {/* Alternative Phone (Optional) */}
        <div className="space-y-1.5">
          <div className="flex justify-between px-1">
            <label className="text-sm font-medium">Alternative Phone</label>
            <span className="text-[var(--color-text-muted)] text-xs font-normal">Optional</span>
          </div>
          <div className="relative group">
            <PhoneForwarded className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--color-text-muted)] group-focus-within:text-[var(--color-primary)] transition-colors" />
            <input
              type="tel"
              name="altPhone"
              value={formData.altPhone}
              onChange={handleChange}
              placeholder="Secondary number"
              className="w-full h-12 pl-11 pr-4 rounded-xl border border-[var(--color-text-muted)]/20 bg-[var(--color-bg)] outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 focus:border-[var(--color-primary)] transition-all"
            />
          </div>
        </div>

        {/* Gender Selection */}
        <div className="space-y-1.5 pt-2">
          <label className="text-sm font-medium px-1">Gender</label>
          <div className="flex gap-4 p-2 bg-[var(--color-bg)] rounded-xl border border-[var(--color-text-muted)]/10">
            {['Male', 'Female', 'Other'].map((option) => (
              <label key={option} className="flex items-center gap-2 cursor-pointer group">
                <input 
                  type="radio" 
                  name="gender" 
                  required
                  value={option.toLowerCase()}
                  onChange={handleChange}
                  className="w-4 h-4 accent-[var(--color-primary)] cursor-pointer" 
                />
                <span className="text-sm text-[var(--color-text)] group-hover:text-[var(--color-primary)] transition-colors">{option}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full h-12 mt-4 flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] text-[var(--color-bg)] font-semibold hover:opacity-90 active:scale-[0.95] transition-all shadow-lg shadow-[var(--color-primary)]/10"
        >
          Continue to Address
          <ArrowRight size={18} />
        </button>
      </form>
    </div>
  );
}

export default SetupProfile;