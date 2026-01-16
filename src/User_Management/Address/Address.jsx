import React, { useState } from 'react';
import { MapPin, Home, Plus, Trash2, CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';

function Address({ onFinish, loading }) {
  // Initialize with one empty address object (Required)
  const [addresses, setAddresses] = useState([
    { id: Date.now(), type: 'home', street: '', city: '', zip: '' }
  ]);

  const addAddressField = () => {
    if (addresses.length < 3) {
      setAddresses([
        ...addresses, 
        { id: Date.now(), type: 'work', street: '', city: '', zip: '' }
      ]);
    } else {
      toast.info("Maximum 3 addresses allowed");
    }
  };

  const removeAddressField = (id) => {
    if (addresses.length > 1) {
      setAddresses(addresses.filter(addr => addr.id !== id));
    }
  };

  const handleInputChange = (id, field, value) => {
    const updated = addresses.map(addr => 
      addr.id === id ? { ...addr, [field]: value } : addr
    );
    setAddresses(updated);
  };

  const handleFinalSubmit = (e) => {
    e.preventDefault();

    // 1. Validation: Ensure all added addresses are filled out
    for (const addr of addresses) {
      if (!addr.street || !addr.city || !addr.zip) {
        return toast.error("Please complete all address fields");
      }
    }

    // 2. Pass the array up to RootAuth to trigger Firebase
    onFinish(addresses);
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-right duration-500">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold tracking-tight text-[var(--color-text)]">
          Shipping Details
        </h2>
        <p className="text-[var(--color-text-muted)] text-sm">
          Step 3: Where should we deliver your fashion?
        </p>
      </div>

      <div className="space-y-6 max-h-[380px] overflow-y-auto pr-2 custom-scrollbar">
        {addresses.map((addr, index) => (
          <div 
            key={addr.id} 
            className="p-4 rounded-2xl border border-[var(--color-text-muted)]/20 bg-[var(--color-surface)]/50 space-y-4 relative"
          >
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-text-muted)]">
                Address {index + 1} {index === 0 && <span className="text-[var(--color-primary)] ml-1">(Required)</span>}
              </span>
              {index > 0 && (
                <button 
                  type="button"
                  onClick={() => removeAddressField(addr.id)} 
                  className="text-red-500 hover:bg-red-500/10 p-1.5 rounded-lg transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>

            {/* Address Type Dropdown */}
            <div className="relative">
              <select 
                value={addr.type}
                onChange={(e) => handleInputChange(addr.id, 'type', e.target.value)}
                className="w-full h-11 pl-4 pr-10 rounded-xl border border-[var(--color-text-muted)]/20 bg-[var(--color-bg)] outline-none focus:border-[var(--color-primary)] appearance-none cursor-pointer text-sm"
              >
                <option value="home">Home</option>
                <option value="work">Work</option>
                <option value="other">Other</option>
              </select>
              <Home size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] pointer-events-none" />
            </div>

            {/* Street Address */}
            <div className="relative group">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-muted)] group-focus-within:text-[var(--color-primary)]" />
              <input
                type="text"
                placeholder="Street, Building, Apartment"
                value={addr.street}
                onChange={(e) => handleInputChange(addr.id, 'street', e.target.value)}
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-[var(--color-text-muted)]/20 bg-[var(--color-bg)] outline-none focus:ring-2 focus:ring-[var(--color-primary)]/10 focus:border-[var(--color-primary)] transition-all text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
               <input 
                type="text" 
                placeholder="City" 
                value={addr.city}
                onChange={(e) => handleInputChange(addr.id, 'city', e.target.value)}
                className="h-11 px-4 rounded-xl border border-[var(--color-text-muted)]/20 bg-[var(--color-bg)] outline-none text-sm focus:border-[var(--color-primary)]" 
               />
               <input 
                type="text" 
                placeholder="ZIP Code" 
                value={addr.zip}
                onChange={(e) => handleInputChange(addr.id, 'zip', e.target.value)}
                className="h-11 px-4 rounded-xl border border-[var(--color-text-muted)]/20 bg-[var(--color-bg)] outline-none text-sm focus:border-[var(--color-primary)]" 
               />
            </div>
          </div>
        ))}
      </div>

      {/* Add Another Button */}
      {addresses.length < 3 && (
        <button 
          type="button"
          onClick={addAddressField}
          disabled={loading}
          className="w-full py-3 flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[var(--color-text-muted)]/20 text-[var(--color-text-muted)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] transition-all text-sm font-medium disabled:opacity-50"
        >
          <Plus size={16} />
          Add Another Address
        </button>
      )}

      {/* Final Finish Button */}
      <button
        onClick={handleFinalSubmit}
        disabled={loading}
        className="w-full h-14 flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] text-[var(--color-bg)] font-bold hover:opacity-95 active:scale-[0.98] transition-all shadow-xl shadow-[var(--color-primary)]/20 disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <Loader2 className="animate-spin" size={20} />
            Creating Account...
          </>
        ) : (
          <>
            Finish Setup
            <CheckCircle2 size={20} />
          </>
        )}
      </button>
    </div>
  );
}

export default Address;