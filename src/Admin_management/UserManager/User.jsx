import React, { useState } from 'react';
import { UserDataCenter, useUser } from './Components/UserDataCenter'; // Import both the Provider and the Hook
import { Mail, UserX, UserPen, Eye, Key, Loader2, MapPinOff } from 'lucide-react';

import SendResetPassword from './Components/SendResetPassword';
import EditUserDetails from './Components/EditUserDetails';
import ViewProfile from './Components/ViewProfile';
import DeleteUser from './Components/DeleteUser';

function UserContent() {
  // Now this hook will work because it's wrapped by UserDataCenter below
  const { users, loading } = useUser(); 
  
  const [resetTarget, setResetTarget] = useState({ isOpen: false, email: '' });
  const [editTarget, setEditTarget] = useState({ isOpen: false, user: null });
  const [viewTarget, setViewTarget] = useState({ isOpen: false, user: null });
  const [deleteTarget, setDeleteTarget] = useState({ isOpen: false, user: null });

  if (loading) return (
    <div className="flex flex-col items-center py-20 text-gray-300">
      <Loader2 className="animate-spin mb-4" size={40} />
      <p className="text-[10px] font-black uppercase tracking-widest">Accessing UserDataCenter...</p>
    </div>
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Modals Container */}
      <SendResetPassword 
        isOpen={resetTarget.isOpen} 
        email={resetTarget.email} 
        onClose={() => setResetTarget({ isOpen: false, email: '' })} 
      />
      <EditUserDetails 
        user={editTarget.user} 
        isOpen={editTarget.isOpen} 
        onClose={() => setEditTarget({ isOpen: false, user: null })} 
      />
      <ViewProfile 
        user={viewTarget.user} 
        addresses={viewTarget.user?.addresses} 
        isOpen={viewTarget.isOpen} 
        onClose={() => setViewTarget({ isOpen: false, user: null })} 
      />
      <DeleteUser 
        user={deleteTarget.user} 
        isOpen={deleteTarget.isOpen} 
        onClose={() => setDeleteTarget({ isOpen: false, user: null })} 
      />

      {/* Main Table UI */}
      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100">
              <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-gray-400">User Identification</th>
              <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-gray-400 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {users?.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50/50 transition-colors group">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-4">
                    <div className="relative w-10 h-10 rounded-2xl bg-black text-white flex items-center justify-center font-black text-xs">
                      {user.displayName?.charAt(0) || "U"}
                      {/* Visual check for the address restriction */}
                      {(!user.addresses || user.addresses.length === 0) && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 rounded-full border-2 border-white flex items-center justify-center shadow-sm">
                          <MapPinOff size={8} className="text-white" />
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-black uppercase tracking-tight text-gray-900">{user.displayName || 'Guest User'}</p>
                      <p className="text-[10px] font-bold text-gray-400 lowercase">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setViewTarget({ isOpen: true, user })} className="p-2.5 hover:bg-gray-100 rounded-xl text-gray-400 transition-colors" title="View Details">
                      <Eye size={18} />
                    </button>
                    <button onClick={() => setResetTarget({ isOpen: true, email: user.email })} className="p-2.5 hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-all" title="Reset Pass">
                      <Key size={18} />
                    </button>
                    <button onClick={() => setEditTarget({ isOpen: true, user })} className="p-2.5 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-all" title="Edit Profile">
                      <UserPen size={18} />
                    </button>
                    <button onClick={() => setDeleteTarget({ isOpen: true, user })} className="p-2.5 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all" title="Terminate Account">
                      <UserX size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// --- MAIN WRAPPER COMPONENT ---
export default function User() {
  return (
    <UserDataCenter>
      <UserContent />
    </UserDataCenter>
  );
}