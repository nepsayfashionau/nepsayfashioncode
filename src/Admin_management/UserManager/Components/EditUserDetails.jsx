import React, { useState } from 'react';
import { db } from '../../../backend/Firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { UserRoundPen, Loader2 } from 'lucide-react';

export default function EditUserDetails({ user, isOpen, onClose }) {
  const [name, setName] = useState(user?.displayName || '');
  const [loading, setLoading] = useState(false);

  const handleUpdate = async () => {
    setLoading(true);
    try {
      // Corrected Path: user/{uid}/profiledetails/info
      const infoRef = doc(db, "users", user.id, "profiledetails", "info");
      await updateDoc(infoRef, { displayName: name });
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl">
        <h3 className="text-xl font-black uppercase tracking-tighter mb-6">Update Profile Info</h3>
        <input 
          className="w-full p-4 bg-gray-50 rounded-2xl mb-6 font-bold"
          value={name} 
          onChange={(e) => setName(e.target.value)} 
        />
        <button 
          onClick={handleUpdate}
          className="w-full py-4 bg-black text-white rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2"
        >
          {loading ? <Loader2 className="animate-spin" size={14}/> : <UserRoundPen size={14}/>}
          Update Details
        </button>
      </div>
    </div>
  );
}