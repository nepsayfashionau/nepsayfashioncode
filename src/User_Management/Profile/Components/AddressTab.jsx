import React from "react";
import { Reorder, AnimatePresence, motion } from "framer-motion";
import { MapPin, Plus, Trash2, X, GripVertical, Navigation } from "lucide-react";
import AddressSkeleton from "./AddressSkeleton";

export default function AddressTab({ 
  addresses, 
  showAddrForm, 
  setShowAddrForm, 
  newAddr, 
  setNewAddr, 
  onSave, 
  onDelete 
}) {
  
  // If addresses are still being fetched from the parent
  if (!addresses) {
    return (
      <div className="grid md:grid-cols-2 gap-6">
        <AddressSkeleton />
        <AddressSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight text-[var(--color-text)]">
            Saved Addresses
          </h2>
          <p className="text-xs text-[var(--color-text-muted)] font-bold uppercase tracking-widest mt-1">
            {addresses.length} {addresses.length === 1 ? 'Location' : 'Locations'} Saved
          </p>
        </div>
        
        <button 
          onClick={() => setShowAddrForm(!showAddrForm)}
          className={`p-3 rounded-xl transition-all shadow-lg flex items-center gap-2 font-bold text-sm ${
            showAddrForm 
            ? "bg-red-500 text-white hover:bg-red-600" 
            : "bg-[var(--color-primary)] text-white hover:opacity-90"
          }`}
        >
          {showAddrForm ? <><X size={18} /> Close</> : <><Plus size={18} /> Add New</>}
        </button>
      </div>

      {/* Add Address Form */}
      <AnimatePresence>
        {showAddrForm && (
          <motion.form 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            onSubmit={onSave} 
            className="p-6 bg-[var(--color-surface)] rounded-[2rem] border-2 border-[var(--color-primary)]/20 space-y-4 overflow-hidden shadow-xl"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2 space-y-1">
                <label className="text-[10px] font-black uppercase text-[var(--color-text-muted)] ml-1">Street / Landmark</label>
                <input 
                  className="w-full p-4 rounded-xl border border-[var(--color-text-muted)]/10 bg-[var(--color-bg)] outline-none focus:border-[var(--color-primary)]" 
                  placeholder="e.g. New Baneshwor, House #12" 
                  value={newAddr.street}
                  onChange={(e) => setNewAddr({...newAddr, street: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-[var(--color-text-muted)] ml-1">City</label>
                <input 
                  className="w-full p-4 rounded-xl border border-[var(--color-text-muted)]/10 bg-[var(--color-bg)] outline-none focus:border-[var(--color-primary)]" 
                  placeholder="Kathmandu" 
                  value={newAddr.city}
                  onChange={(e) => setNewAddr({...newAddr, city: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-[var(--color-text-muted)] ml-1">Zip Code</label>
                <input 
                  className="w-full p-4 rounded-xl border border-[var(--color-text-muted)]/10 bg-[var(--color-bg)] outline-none focus:border-[var(--color-primary)]" 
                  placeholder="44600" 
                  value={newAddr.zip}
                  onChange={(e) => setNewAddr({...newAddr, zip: e.target.value})}
                  required
                />
              </div>
            </div>
            <button type="submit" className="w-full py-4 bg-[var(--color-primary)] text-white font-black uppercase tracking-widest rounded-xl shadow-lg shadow-[var(--color-primary)]/20 active:scale-95 transition-transform">
              Save Address
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Address List with Reordering */}
      <Reorder.Group
        axis="y"
        values={addresses}
        onReorder={() => {}} // You can sync reorder to Firebase if needed
        className="space-y-4"
      >
        <AnimatePresence mode="popLayout">
          {addresses.map((addr) => (
            <Reorder.Item
              key={addr.id}
              value={addr}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="p-5 rounded-3xl bg-[var(--color-surface)] border border-[var(--color-text-muted)]/10 shadow-sm flex items-center gap-4 group cursor-grab active:cursor-grabbing"
            >
              <div className="p-3 bg-[var(--color-primary)]/10 text-[var(--color-primary)] rounded-2xl">
                <MapPin size={20} />
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-black text-[var(--color-text)] uppercase tracking-tight">{addr.street}</p>
                  <span className="text-[10px] px-2 py-0.5 bg-[var(--color-bg)] text-[var(--color-text-muted)] rounded-full font-bold border border-[var(--color-text-muted)]/10 uppercase">
                    {addr.type || "Home"}
                  </span>
                </div>
                <p className="text-sm text-[var(--color-text-muted)] font-medium">{addr.city}, {addr.zip}</p>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => onDelete(addr.id)}
                  className="p-2.5 text-[var(--color-text-muted)] hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                  title="Delete Address"
                >
                  <Trash2 size={18} />
                </button>
                <div className="text-[var(--color-text-muted)]/30">
                  <GripVertical size={20} />
                </div>
              </div>
            </Reorder.Item>
          ))}
        </AnimatePresence>
      </Reorder.Group>

      {/* Info Notice */}
      {addresses.length === 1 && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-100 flex gap-3">
          <Navigation size={16} className="text-amber-500 mt-0.5 shrink-0" />
          <p className="text-[11px] text-amber-700 font-medium">
            This is your primary delivery address. You cannot delete it unless you add another one first.
          </p>
        </div>
      )}
    </div>
  );
}