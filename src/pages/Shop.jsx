import React, { useMemo } from 'react';
import { useProducts } from '../contexts/ProductDataProviderContext';
import ProductCard from '../components/products/helpers/ProductCard';
import { Sparkles, ArrowRight, ShoppingBag } from 'lucide-react';

function Shop() {
  const { products, loading } = useProducts();

  // 1. Organize products into categories dynamically
  const categories = useMemo(() => {
    const grouped = products.reduce((acc, product) => {
      const cat = product.category || 'Other';
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(product);
      return acc;
    }, {});
    return grouped;
  }, [products]);

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
      <p className="font-black uppercase tracking-[0.3em] text-xs">Hydrating Collection...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--color-bg)] pb-20">
      
      {/* --- HERO HEADER --- */}
      <section className="bg-black text-white py-24 px-6 mb-12 relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex items-center gap-3 mb-6 animate-pulse">
            <Sparkles className="text-yellow-400" size={20} />
            <span className="text-[10px] font-black uppercase tracking-[0.4em]">International Collection 2026</span>
          </div>
          <h1 className="text-7xl md:text-9xl font-black uppercase tracking-tighter italic leading-none mb-8">
            The <br /> Full Drop<span className="text-orange-600">.</span>
          </h1>
          <p className="max-w-md text-gray-400 font-bold text-lg leading-tight uppercase italic">
            Curated in Australia. <br /> Delivered to your doorstep in Nepal.
          </p>
        </div>
        {/* Background Decorative Text */}
        <div className="absolute -bottom-10 -right-10 text-[15rem] font-black text-white/[0.03] pointer-events-none select-none italic">
          NEPSEY
        </div>
      </section>

      {/* --- CATEGORY SECTIONS --- */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-32">
        {Object.keys(categories).length > 0 ? (
          Object.entries(categories).map(([categoryName, items]) => (
            <section key={categoryName} className="group">
              
              {/* Category Header */}
              <div className="flex items-end justify-between mb-12 border-b-2 border-gray-100 pb-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 bg-black rounded-full" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Department</span>
                  </div>
                  <h2 className="text-5xl font-black uppercase italic tracking-tighter">
                    {categoryName}s
                  </h2>
                </div>
                <div className="text-right hidden md:block">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">{items.length} Artifacts</p>
                  <button className="flex items-center gap-2 font-black uppercase text-[10px] tracking-widest hover:text-orange-600 transition-colors">
                    View All <ArrowRight size={14} />
                  </button>
                </div>
              </div>

              {/* Product Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          ))
        ) : (
          <div className="py-40 text-center">
             <ShoppingBag size={48} className="mx-auto text-gray-200 mb-6" />
             <h2 className="text-2xl font-black uppercase italic text-gray-300">The vaults are currently empty.</h2>
          </div>
        )}
      </div>

      {/* --- NEWSLETTER / CTA --- */}
      <section className="max-w-7xl mx-auto px-4 mt-40">
        <div className="bg-orange-600 rounded-[3rem] p-12 md:p-20 text-center text-white relative overflow-hidden">
            <h2 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter mb-6 relative z-10">
              Don't miss the next <br /> Sydney drop.
            </h2>
            <button className="bg-white text-black px-12 py-5 rounded-full font-black uppercase tracking-widest text-xs hover:scale-105 transition-transform relative z-10">
              Join the Insider List
            </button>
            <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
        </div>
      </section>
    </div>
  );
}

export default Shop;