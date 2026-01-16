import React, { useState } from 'react';
import { db } from '../../../backend/Firebase';
import { doc, deleteDoc, updateDoc, collection, getDocs, writeBatch } from 'firebase/firestore';
import { X, Trash2, AlertTriangle, UserX, Loader2 } from 'lucide-react';

export default function DeleteUser({ user, isOpen, onClose }) {
  const [isDeleting, setIsDeleting] = useState(false);

  // Logic for permanent deletion (Deep Clean)
  const handlePermanentDelete = async () => {
    const confirmation = prompt(`To permanently wipe ${user.email} and all nested data, type "DELETE ALL" below.`);
    if (confirmation !== "DELETE ALL") return;

    setIsDeleting(true);
    try {
      const batch = writeBatch(db);

      // 1. Delete the Info Doc: user/{uid}/profiledetails/info
      const infoRef = doc(db, "users", user.id, "profiledetails", "info");
      batch.delete(infoRef);

      // 2. Delete all Address Docs: user/{uid}/address/*
      const addressColRef = collection(db, "users", user.id, "address");
      const addressSnap = await getDocs(addressColRef);
      addressSnap.forEach((addressDoc) => {
        batch.delete(addressDoc.ref);
      });

      // 3. Delete the Top-level User Doc
      const userRef = doc(db, "users", user.id);
      batch.delete(userRef);

      // Execute all deletions at once
      await batch.commit();
      onClose();
    } catch (error) {
      console.error("Deep Wipe failed:", error);
      alert("Error during deletion. Check console for details.");
    } finally {
      setIsDeleting(false);
    }
  };

  // Logic for "Soft Delete" (Deactivating the account)
  const handleDeactivate = async () => {
    if (!window.confirm(`Suspend ${user.displayName}'s access? they won't be able to login.`)) return;

    try {
      // We update the info doc since that's where the profile state lives
      const infoRef = doc(db, "users", user.id, "profiledetails", "info");
      await updateDoc(infoRef, {
        accountStatus: 'suspended',
        isActive: false,
        suspendedAt: new Date()
      });
      onClose();
    } catch (error) {
      console.error("Deactivation failed:", error);
    }
  };

  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-[3rem] p-10 shadow-2xl animate-in slide-in-from-bottom-8 duration-500">
        
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center">
            {isDeleting ? <Loader2 className="animate-spin" size={32} /> : <AlertTriangle size={40} />}
          </div>
        </div>

        <div className="text-center space-y-2 mb-10">
          <h2 className="text-2xl font-black uppercase tracking-tighter text-gray-900">
            {isDeleting ? "Wiping Data..." : "Terminate Access?"}
          </h2>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed px-4">
            Managing: <span className="text-red-600">{user.email}</span>
          </p>
        </div>

        <div className="space-y-3">
          {/* Deactivate Button */}
          <button
            disabled={isDeleting}
            onClick={handleDeactivate}
            className="w-full py-4 bg-black text-white rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 hover:bg-red-600 transition-all disabled:opacity-50"
          >
            <UserX size={16} />
            Suspend Access
          </button>
          
          {/* Permanent Delete Button */}
          <button
            disabled={isDeleting}
            onClick={handlePermanentDelete}
            className="w-full py-4 bg-transparent text-gray-400 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 hover:text-red-600 transition-all disabled:opacity-50"
          >
            <Trash2 size={14} />
            Permanent Deep Wipe
          </button>

          <button
            disabled={isDeleting}
            onClick={onClose}
            className="w-full py-4 bg-gray-50 text-gray-500 rounded-2xl font-black uppercase tracking-widest text-[10px] mt-4"
          >
            Keep Account
          </button>
        </div>
      </div>
    </div>
  );
}