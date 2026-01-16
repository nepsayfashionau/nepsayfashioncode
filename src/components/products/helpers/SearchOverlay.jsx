import React, { useState, useMemo, useEffect } from 'react';
import { useProducts } from '../../../contexts/ProductDataProviderContext';
import { useUserAuth } from '../../../contexts/UserAuth';
import { db } from '../../../backend/Firebase';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { Search as SearchIcon, X, Sparkles, Flame, History } from 'lucide-react';

function SearchOverlay({ isOpen, onClose }) {
  const { products, convertToNPR } = useProducts();
  const { user } = useUserAuth();
  const [searchText, setSearchText] = useState("");
  const [userCartCategories, setUserCartCategories] = useState([]);
  const navigate = useNavigate();

  // 1. Fetch User Intent (Cart) for Personalized Recommendations
  useEffect(() => {
    if (!user || !isOpen) return;
    const unsubscribe = onSnapshot(collection(db, 'users', user.uid, 'cart'), (snapshot) => {
      setUserCartCategories(snapshot.docs.map(doc => doc.data().category));
    });
    return () => unsubscribe();
  }, [user, isOpen]);

  // 2. SEARCH LOGIC (When typing)
  const searchResults = useMemo(() => {
    if (!searchText.trim()) return [];
    const term = searchText.toLowerCase();
    return products
      .map(p => ({
        ...p,
        score: (p.name.toLowerCase().includes(term) ? 10 : 0) +
               (p.keywords?.some(k => k.includes(term)) ? 7 : 0) +
               (p.category?.toLowerCase().includes(term) ? 5 : 0)
      }))
      .filter(p => p.score > 0)
      .sort((a, b) => b.score - a.score).slice(0, 6);
  }, [searchText, products]);

  // 3. POWER RECOMMENDER LOGIC (When search is empty)
  const personalizedSuggestions = useMemo(() => {
    return products
      .map(p => {
        let score = 0;
        if (userCartCategories.includes(p.category)) score += 10; // Boost things they liked before
        if (p.isFeatured) score += 5; // Boost trending items
        if (p.isNew) score += 3; // Boost new drops
        return { ...p, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }, [products, userCartCategories]);

  if (!isOpen) return null;

  return (
    <div className="fixed top-15 inset-0 z-[999] bg-white/98 backdrop-blur-2xl animate-in fade-in zoom-in duration-300">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-6 py-8 flex items-center justify-between">
        <div className="flex items-center gap-3 italic font-black uppercase tracking-tighter text-2xl">
          <div className="bg-black text-white p-2 rounded-xl"><SearchIcon size={20} /></div>
          Nepsay <span className="text-gray-300 ml-1">Discovery</span>
        </div>
        <button onClick={onClose} className="p-4 hover:bg-gray-100 rounded-full transition-all"><X size={28} /></button>
      </div>

      {/* Big Search Input */}
      <div className="max-w-7xl mx-auto px-6 mt-12">
        <input
          autoFocus
          placeholder="What are you hunting for?"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          className="w-full text-6xl md:text-8xl font-black uppercase tracking-tighter italic outline-none bg-transparent placeholder:text-gray-100 border-b-8 border-gray-50 pb-6 focus:border-black transition-colors"
        />
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-16 grid grid-cols-1 lg:grid-cols-12 gap-16">
        
        {/* LEFT: Results or Personal Recommendations */}
        <div className="lg:col-span-8">
          {searchText ? (
            <div>
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 mb-8">Search Results</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {searchResults.map(p => <SmallProductCard key={p.id} product={p} onClick={() => {navigate(`/product/${p.id}`); onClose();}} convertToNPR={convertToNPR} />)}
              </div>
            </div>
          ) : (
            <div>
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-600 mb-8 flex items-center gap-2">
                <Sparkles size={14} /> Picks For Your Style
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {personalizedSuggestions.map(p => <SmallProductCard key={p.id} product={p} onClick={() => {navigate(`/product/${p.id}`); onClose();}} convertToNPR={convertToNPR} />)}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Trending & Recent */}
        <div className="lg:col-span-4 space-y-12">
          <div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-500 mb-6 flex items-center gap-2">
               <Flame size={14} /> Trending Collections
            </h3>
            <div className="flex flex-col gap-2">
              {['New Arrivals', 'Streetwear Essentials', 'Premium Cotton', 'Winter 26'].map(tag => (
                <button key={tag} onClick={() => setSearchText(tag)} className="text-left py-3 px-6 rounded-2xl hover:bg-gray-50 font-bold text-lg uppercase italic border border-transparent hover:border-gray-100 transition-all">
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper Mini Card
function SmallProductCard({ product, onClick, convertToNPR }) {
  return (
    <div onClick={onClick} className="group flex gap-5 p-3 rounded-3xl hover:bg-gray-50 cursor-pointer border border-transparent hover:border-gray-100 transition-all">
      <div className="w-24 h-24 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0">
        <img src={product.thumbnail} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
      </div>
      <div className="flex flex-col justify-center">
        <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">{product.category}</p>
        <h4 className="font-black text-gray-900 uppercase italic leading-tight mb-1">{product.name}</h4>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold">A${product.price}</span>
          <span className="text-emerald-600 font-bold text-sm">रू {convertToNPR(product.price).toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}

export default SearchOverlay;