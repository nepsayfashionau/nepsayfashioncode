import React from 'react';
import { ArrowLeft, Trash2, AlertTriangle, Globe } from 'lucide-react';
import ProductForm from './ProductForm'; 
import { db } from '../../../backend/Firebase';
import { doc, deleteDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useProductData } from './ProductDataCenter'; // Import to use the conversion logic

export default function ProductEdit({ product, onBack }) {
  const { convertToNPR } = useProductData();

  // --- Handle Soft Delete (Moving to Trash) ---
  const handleSoftDelete = async () => {
    const confirmDelete = window.confirm(
      `Move "${product.name}" to Trash? It can be restored later.`
    );

    if (confirmDelete) {
      try {
        // 1. Copy to trash collection
        await setDoc(doc(db, "trash", product.id), {
          ...product,
          deletedAt: serverTimestamp(),
          originalStatus: product.isActive ? 'active' : 'inactive'
        });

        // 2. Remove from active products
        await deleteDoc(doc(db, "products", product.id));
        
        alert("Product moved to Trash");
        onBack(); 
      } catch (error) {
        console.error("Error trashing product:", error);
        alert("Failed to move to trash.");
      }
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* 1. Header with Actions & Currency Context */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
        <div className="space-y-1">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-400 hover:text-black transition-colors mb-4"
          >
            <ArrowLeft size={14} /> Back to Inventory
          </button>
          
          <div className="flex flex-wrap items-center gap-4">
            <h2 className="text-3xl font-black uppercase tracking-tight">
              Edit <span className="text-orange-600">{product.name}</span>
            </h2>
            <div className="px-3 py-1 bg-gray-100 rounded-full text-[9px] font-black uppercase tracking-tighter text-gray-500">
              ID: {product.id}
            </div>
          </div>

          {/* Quick Price Reference */}
          <div className="flex items-center gap-3 mt-2">
            <div className="flex items-center gap-1.5 px-3 py-1 bg-green-50 rounded-lg border border-green-100">
              <span className="text-[10px] font-black text-green-700">AUD ${product.price}</span>
            </div>
            <Globe size={12} className="text-gray-300" />
            <div className="flex items-center gap-1.5 px-3 py-1 bg-orange-50 rounded-lg border border-orange-100">
              <span className="text-[10px] font-black text-orange-700">रु {convertToNPR(product.price).toLocaleString()} NPR</span>
            </div>
          </div>
        </div>

        <button 
          onClick={handleSoftDelete}
          className="flex items-center gap-2 px-8 py-4 bg-red-50 text-red-600 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-red-600 hover:text-white transition-all shadow-sm group"
        >
          <Trash2 size={14} className="group-hover:scale-110 transition-transform" /> 
          Move to Trash
        </button>
      </div>

      {/* 2. Status Banner */}
      {product.isActive ? (
        <div className="bg-blue-50 border border-blue-100 p-5 rounded-[1.5rem] flex items-center gap-4 text-blue-700">
          <div className="bg-blue-600 p-2 rounded-xl text-white">
             <AlertTriangle size={18} />
          </div>
          <div>
            <p className="text-xs font-black uppercase tracking-widest">Live Listing</p>
            <p className="text-[10px] font-bold opacity-80 uppercase tracking-tight">
              This product is visible to customers. Updates will sync to the storefront in real-time.
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-gray-50 border border-gray-200 p-5 rounded-[1.5rem] flex items-center gap-4 text-gray-500 font-bold uppercase tracking-widest text-[10px]">
          <div className="bg-gray-200 p-2 rounded-xl text-gray-500">
             <AlertTriangle size={18} />
          </div>
          Draft Mode: Changes are saved but not visible to customers.
        </div>
      )}

      {/* 3. The Form Container */}
      <div className="bg-white rounded-[3rem] p-2 md:p-4 border border-gray-50">
        <ProductForm 
          existingProduct={product} 
          onCancel={onBack} 
        />
      </div>
    </div>
  );
}