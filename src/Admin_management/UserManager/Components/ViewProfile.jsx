import React from 'react';
import { X, MapPin, Mail, AlertCircle, Home, Briefcase } from 'lucide-react';

export default function ViewProfile({ user, addresses = [], isOpen, onClose }) {
  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 z-[130] flex justify-end bg-black/40 backdrop-blur-sm">
      <div className="bg-white h-full w-full max-w-xl shadow-2xl animate-in slide-in-from-right duration-500">
        <div className="p-8 space-y-8">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black uppercase tracking-tighter">User Intelligence</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full"><X /></button>
          </div>

          {/* Address Restriction Check */}
          {addresses.length === 0 ? (
            <div className="bg-red-50 border border-red-100 p-6 rounded-[2rem] flex items-center gap-4 animate-pulse">
              <AlertCircle className="text-red-500" />
              <p className="text-[10px] font-black text-red-600 uppercase tracking-widest">
                Account Restricted: No addresses found in user sub-collection.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Registered Locations</p>
              {addresses.map((addr) => (
                <div key={addr.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  {addr.id === 'home' ? <Home size={16}/> : <Briefcase size={16}/>}
                  <div>
                    <p className="text-[10px] font-black uppercase">{addr.id}</p>
                    <p className="text-xs text-gray-600 font-bold">{addr.street}, {addr.city}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}