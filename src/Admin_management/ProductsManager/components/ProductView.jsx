import React, { useState, useEffect } from 'react';
import { db } from '../../../backend/Firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { 
  ArrowLeft, Star, ShieldCheck, Trash2,  MessageSquare,
  Loader2, Image as ImageIcon, Info, BarChart3, Globe 
} from 'lucide-react';
import ProductStatus from './ProductStatus';
import { useProductData } from './ProductDataCenter';

export default function ProductView({ product, onBack }) {
  const { convertToNPR } = useProductData();
  const [activeTab, setActiveTab] = useState('reviews');
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  
  // State for the gallery viewer
  const [selectedImage, setSelectedImage] = useState(product?.thumbnail || product?.images?.[0]);

  useEffect(() => {
    if (!product?.id) return;
    const reviewQuery = query(
      collection(db, "products", product.id, "reviews"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(reviewQuery, (snapshot) => {
      const reviewData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().createdAt?.toDate().toLocaleDateString() || "Just now"
      }));
      setReviews(reviewData);
      setLoadingReviews(false);
    });

    return () => unsubscribe();
  }, [product?.id]);

  if (!product) return null;

  return (
    <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-400 hover:text-black transition-colors"
      >
        <ArrowLeft size={16} /> Back to Inventory
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT: Product Summary & Gallery */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
            <div className="flex flex-col md:flex-row gap-8">
              
              {/* --- ENHANCED GALLERY SYSTEM --- */}
              <div className="w-full md:w-80 space-y-4">
                <div className="aspect-[4/5] rounded-3xl overflow-hidden bg-gray-50 border border-gray-100 shadow-inner">
                  <img 
                    src={selectedImage} 
                    className="w-full h-full object-cover transition-all duration-700 hover:scale-110" 
                    alt={product.name} 
                  />
                </div>
                
                {/* Thumbnail Strip */}
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                  {product.images?.map((img, idx) => (
                    <button 
                      key={idx}
                      onClick={() => setSelectedImage(img)}
                      className={`w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all ${
                        selectedImage === img ? 'border-orange-600 scale-95' : 'border-transparent opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={img} className="w-full h-full object-cover" alt={`view-${idx}`} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Core Info */}
              <div className="flex-1 space-y-4">
                <div className="flex items-center gap-2">
                   <ProductStatus 
                    stock={product.stockCount} 
                    stockStatus={product.stockStatus} 
                    isActive={product.isActive} 
                   />
                   {product.isFeatured && (
                     <span className="px-3 py-1 bg-amber-100 text-amber-700 text-[9px] font-black uppercase rounded-lg border border-amber-200">Featured</span>
                   )}
                </div>

                <h1 className="text-4xl font-black uppercase tracking-tighter leading-none text-gray-900">
                  {product.name}
                </h1>
                
                <p className="text-gray-400 font-bold text-xs uppercase tracking-widest">
                  {product.brandName} • {product.category} • {product.subCategory}
                </p>
                
                {/* DUAL CURRENCY PRICING */}
                <div className="flex items-center gap-6 pt-6 bg-gray-50/50 p-6 rounded-3xl border border-gray-50">
                  <div>
                    <p className="text-[9px] font-black uppercase text-gray-400 tracking-widest mb-1">Base (AUD)</p>
                    <div className="flex items-baseline gap-2">
                        <p className="text-2xl font-black text-gray-900">${product.discountPrice || product.price}</p>
                    </div>
                  </div>
                  
                  <div className="h-8 w-[1px] bg-gray-200"></div>

                  <div>
                    <p className="text-[9px] font-black uppercase text-orange-600 tracking-widest mb-1 flex items-center gap-1">
                      <Globe size={10}/> Market (NPR)
                    </p>
                    <p className="text-2xl font-black text-orange-700">
                      रु {convertToNPR(product.discountPrice || product.price).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex gap-8 border-b border-gray-100 px-4">
            {[
                { id: 'details', label: 'Technical Details', icon: <Info size={14}/> },
                { id: 'reviews', label: 'Customer Reviews', icon: <MessageSquare size={14}/> },
                { id: 'analytics', label: 'Market Analytics', icon: <BarChart3 size={14}/> }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-4 text-[10px] font-black uppercase tracking-[0.2em] transition-all relative flex items-center gap-2 ${
                  activeTab === tab.id ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                {tab.icon} {tab.label}
                {activeTab === tab.id && <div className="absolute bottom-0 left-0 w-full h-1 bg-orange-600 rounded-full" />}
              </button>
            ))}
          </div>

          {/* Tab Content: Details */}
          {activeTab === 'details' && (
             <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-8 shadow-sm">
                 <div className="space-y-1">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Public Endpoint</p>
                     <p className="text-sm font-bold text-blue-600 break-all bg-blue-50 p-3 rounded-xl">/product/{product.productSlug}</p>
                 </div>
                 <div className="space-y-1">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Seasonality</p>
                     <p className="text-sm font-bold uppercase py-3 border-b border-gray-50">{product.seasons?.join(", ") || "General Release"}</p>
                 </div>
                 <div className="space-y-3">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Color Options</p>
                     <div className="flex flex-wrap gap-2">
                         {product.colors?.map(c => (
                             <span key={c} className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-[10px] font-black uppercase tracking-tight">{c}</span>
                         ))}
                     </div>
                 </div>
                 <div className="space-y-1">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Product ID</p>
                    <p className="text-[10px] font-mono text-gray-500">{product.id}</p>
                 </div>
             </div>
          )}

          {/* ... (Reviews Tab Content remains same) ... */}
        </div>

        {/* RIGHT: Inventory Sidebar */}
        <div className="space-y-6">
          <div className="bg-black rounded-[3rem] p-10 text-white shadow-2xl shadow-gray-300 relative overflow-hidden">
            {/* Decorative background element */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-orange-600/20 blur-3xl rounded-full"></div>

            <div className="flex items-center gap-2 text-orange-400 font-black uppercase tracking-widest text-[10px] mb-8 relative z-10">
              <ShieldCheck size={14} /> Global Stock Status
            </div>
            
            <div className="space-y-8 relative z-10">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-gray-500 text-[10px] font-black uppercase tracking-tighter">Units in Warehouse</p>
                  <p className="text-5xl font-black mt-1">{product.stockCount}</p>
                </div>
                <div className="text-right">
                  <p className="text-gray-500 text-[10px] font-black uppercase tracking-tighter">Low Alert At</p>
                  <p className="text-xl font-black text-orange-500">{product.lowStockThreshold}</p>
                </div>
              </div>
              
              <div className="pt-8 border-t border-white/10 space-y-4">
                <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest">Available Sizing</p>
                <div className="grid grid-cols-4 gap-2">
                  {product.sizes?.map(size => (
                    <div key={size} className="aspect-square flex items-center justify-center bg-white/5 border border-white/10 rounded-xl text-[10px] font-black hover:bg-white hover:text-black transition-colors">
                      {size}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}