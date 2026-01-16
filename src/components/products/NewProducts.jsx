import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useProducts } from '../../contexts/ProductDataProviderContext';
import ProductCard from './helpers/ProductCard';
import { Sparkles, ArrowRight } from 'lucide-react';

function NewProducts() {
  const { products, loading, error } = useProducts();
  const navigate = useNavigate();

  // --- LOGIC: SORT BY DATE ---
  // We use optional chaining and a fallback (0) to ensure sort doesn't crash 
  // if a product is missing a timestamp during upload.
  const newArrivals = [...products]
    .sort((a, b) => {
      const timeA = a.createdAt?.seconds || 0;
      const timeB = b.createdAt?.seconds || 0;
      return timeB - timeA;
    })
    .slice(0, 8);

  // --- SKELETON LOADING STATE ---
  if (loading) return (
    <div className="py-24 bg-gray-50/50">
      <div className="container mx-auto px-6">
        <div className="flex flex-col items-center mb-12 animate-pulse">
          <div className="h-4 w-32 bg-gray-200 rounded mb-4"></div>
          <div className="h-10 w-64 bg-gray-200 rounded"></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="space-y-4">
              <div className="aspect-square bg-gray-200 rounded-2xl"></div>
              <div className="h-4 w-3/4 bg-gray-200 rounded"></div>
              <div className="h-4 w-1/2 bg-gray-200 rounded"></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  if (error || newArrivals.length === 0) return null;

  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-6">
        
        {/* --- SECTION HEADER --- */}
        <div className="max-w-2xl mx-auto text-center mb-16">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles size={18} className="text-emerald-500 fill-emerald-500" />
            <span className="text-[11px] font-black uppercase tracking-[0.4em] text-emerald-600">
              Fresh Arrivals
            </span>
            <Sparkles size={18} className="text-emerald-500 fill-emerald-500" />
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tighter uppercase mb-4">
            New in Nepsay
          </h2>
          <p className="text-gray-500 text-lg font-medium leading-relaxed">
            Straight from Australia to your doorstep in Nepal. <br className="hidden md:block"/>
            Explore the latest trends handpicked for you.
          </p>
        </div>

        {/* --- 8-PRODUCT GRID --- */}
        {/* We use a slightly tighter gap for a more "boutique" look */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-16">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* --- CALL TO ACTION --- */}
        <div className="mt-20 flex justify-center">
          <button 
            onClick={() => navigate('/shop')}
            className="group relative px-12 py-5 bg-black text-white font-black text-sm uppercase tracking-widest rounded-full overflow-hidden transition-all hover:pr-16"
          >
            <span className="relative z-10 flex items-center gap-3">
              Browse Entire Collection 
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-2" />
            </span>
          </button>
        </div>

      </div>
    </section>
  );
}

export default NewProducts;