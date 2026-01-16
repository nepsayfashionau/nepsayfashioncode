import React, { useState, useEffect } from 'react';
import { db } from '../../../backend/Firebase';
import { 
  collection, onSnapshot, query, 
  doc, setDoc, deleteDoc, serverTimestamp 
} from 'firebase/firestore';
import { 
  RotateCcw, Trash2, AlertCircle, 
  Loader2, PackageSearch, Globe 
} from 'lucide-react';
import { useProductData } from './ProductDataCenter';

export default function TrashManager({ searchTerm }) {
  const { convertToNPR, attributes } = useProductData();
  const [trashedItems, setTrashedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    const q = query(collection(db, "trash"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setTrashedItems(items);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const getCategoryName = (catId) => {
    const cat = attributes?.categories?.list?.find(c => c.id === catId);
    return cat ? cat.name : catId;
  };

  const handleRestore = async (product) => {
    if (!window.confirm(`Restore "${product.name}" to live inventory?`)) return;
    
    setProcessingId(product.id);
    try {
      const productRef = doc(db, "products", product.id);
      await setDoc(productRef, {
        ...product,
        updatedAt: serverTimestamp(),
        isActive: false // Restore as draft by default for safety
      });
      await deleteDoc(doc(db, "trash", product.id));
    } catch (error) {
      console.error("Restore failed:", error);
    } finally {
      setProcessingId(null);
    }
  };

  const handlePermanentDelete = async (product) => {
    const userInput = prompt(`Type "DELETE" to permanently wipe ${product.name}. This removes all images and data.`);
    if (userInput !== "DELETE") return;

    setProcessingId(product.id);
    try {
      await deleteDoc(doc(db, "trash", product.id));
      // Future: Trigger a Firebase Cloud Function to delete images from Storage
    } catch (error) {
      console.error("Wipe failed:", error);
    } finally {
      setProcessingId(null);
    }
  };

  const filteredItems = trashedItems.filter(item => 
    item.name?.toLowerCase().includes(searchTerm?.toLowerCase() || "") ||
    item.category?.toLowerCase().includes(searchTerm?.toLowerCase() || "")
  );

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-24 text-gray-300">
      <Loader2 className="animate-spin mb-4" size={40} />
      <p className="text-[10px] font-black uppercase tracking-[0.2em]">Accessing Vault...</p>
    </div>
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Risk Alert Header */}
      <div className="bg-orange-50 border border-orange-100 p-5 rounded-[2rem] flex items-center gap-4">
        <div className="p-3 bg-orange-500 rounded-2xl text-white shadow-lg shadow-orange-200">
            <AlertCircle size={20} />
        </div>
        <div>
            <p className="text-xs font-black text-orange-900 uppercase tracking-tight">Archive Management</p>
            <p className="text-[10px] font-bold text-orange-600/80 uppercase tracking-widest mt-0.5">
              Trashed items are preserved with full history. Restoring moves them to "Drafts".
            </p>
        </div>
      </div>

      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div key={item.id} className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm group hover:shadow-xl hover:shadow-gray-100 transition-all duration-500">
              <div className="flex gap-5">
                <div className="w-24 h-24 rounded-3xl overflow-hidden bg-gray-50 grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500 border border-gray-100">
                  <img src={item.thumbnail} alt="" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0 py-1">
                  <h3 className="text-sm font-black uppercase truncate tracking-tight text-gray-900">{item.name}</h3>
                  <p className="text-[10px] font-bold text-gray-400 uppercase mt-1 tracking-widest">
                    {getCategoryName(item.category)}
                  </p>
                  
                  {/* Dual Price Display */}
                  <div className="mt-3 space-y-0.5">
                    <p className="text-xs font-black text-gray-900">${item.price} <span className="text-[9px] text-gray-400">AUD</span></p>
                    <div className="flex items-center gap-1 text-orange-600">
                        <Globe size={10} />
                        <p className="text-[10px] font-black tracking-tighter">रु {convertToNPR(item.price).toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-8">
                <button
                  disabled={processingId === item.id}
                  onClick={() => handleRestore(item)}
                  className="flex items-center justify-center gap-2 py-4 bg-black text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.15em] hover:bg-orange-600 transition-all disabled:opacity-50"
                >
                  {processingId === item.id ? <Loader2 className="animate-spin" size={14}/> : <RotateCcw size={14} />}
                  Restore
                </button>
                <button
                  disabled={processingId === item.id}
                  onClick={() => handlePermanentDelete(item)}
                  className="flex items-center justify-center gap-2 py-4 bg-red-50 text-red-600 rounded-2xl text-[10px] font-black uppercase tracking-[0.15em] hover:bg-red-600 hover:text-white transition-all disabled:opacity-50"
                >
                  <Trash2 size={14} />
                  Wipe
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-[3.5rem] py-40 text-center border border-gray-100 shadow-sm">
          <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <PackageSearch className="text-gray-200" size={32} />
          </div>
          <h2 className="text-xl font-black uppercase tracking-tighter text-gray-900">Vault is Empty</h2>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mt-2">All systems are clear</p>
        </div>
      )}
    </div>
  );
}
