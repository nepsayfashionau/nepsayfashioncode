import React, { useState } from 'react';
import { db } from '../../../backend/Firebase';
import { doc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { Trash2, AlertTriangle, Loader2, X, Archive } from 'lucide-react';

export default function ProductDeleteModal({ isOpen, product, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);

  if (!isOpen || !product) return null;

  const handleSoftDelete = async () => {
    setLoading(true);
    try {
      // 1. Copy data to the "trash" collection
      const trashRef = doc(db, "trash", product.id);
      await setDoc(trashRef, {
        ...product,
        deletedAt: serverTimestamp(),
        originalCollection: "products" // Helpful for restoration
      });

      // 2. Remove from "products" collection
      await deleteDoc(doc(db, "products", product.id));

      onSuccess();
      onClose();
    } catch (error) {
      console.error("Trash Error:", error);
      alert("Failed to move product to trash.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="bg-orange-50 p-8 flex justify-center relative">
          <button onClick={onClose} className="absolute top-4 right-4 p-2 text-orange-400 hover:bg-orange-100 rounded-full">
            <X size={20} />
          </button>
          <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center text-orange-600">
            <Archive size={40} />
          </div>
        </div>

        {/* Content */}
        <div className="p-8 text-center space-y-4">
          <h3 className="text-2xl font-black uppercase tracking-tight">Move to Trash?</h3>
          <p className="text-gray-500 text-sm font-medium">
            Moving <span className="text-black font-black">"{product.name}"</span> to trash will remove it from the store, but you can restore it within 30 days.
          </p>
        </div>

        {/* Actions */}
        <div className="p-8 pt-0 flex flex-col gap-3">
          <button
            onClick={handleSoftDelete}
            disabled={loading}
            className="w-full py-4 bg-orange-600 hover:bg-orange-700 text-white rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-all disabled:bg-gray-400"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <Trash2 size={18} />}
            {loading ? "Archiving..." : "Move to Trash"}
          </button>
          
          <button onClick={onClose} className="w-full py-4 bg-gray-50 text-gray-400 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-gray-100">
            Keep Product
          </button>
        </div>
      </div>
    </div>
  );
}