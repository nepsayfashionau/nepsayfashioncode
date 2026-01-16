import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useProducts } from '../../contexts/ProductDataProviderContext';
import ProductCard from './helpers/ProductCard'; // Ensure this matches your folder structure

function FeaturedProducts() {
  const { products, loading, error } = useProducts();
  const navigate = useNavigate();

  // 1. Logic: Filter for products where 'isFeatured' is true
  const featuredList = products.filter(p => p.isFeatured).slice(0, 4);
  
  // 2. Fallback: If no products are marked as featured, show the 4 newest items
  const displayProducts = featuredList.length > 0 ? featuredList : products.slice(0, 4);

  if (loading) return (
    <div className="py-24 container mx-auto px-4">
      <div className="flex justify-between items-end mb-10 animate-pulse">
        <div className="w-48 h-10 bg-gray-200 rounded-lg"></div>
        <div className="w-24 h-6 bg-gray-200 rounded-lg"></div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="aspect-[4/5] bg-gray-100 rounded-2xl animate-pulse"></div>
        ))}
      </div>
    </div>
  );

  if (error || products.length === 0) return null;

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        
        {/* --- SECTION HEADER --- */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
          <div>
            <p className="text-emerald-600 font-black text-xs uppercase tracking-[0.3em] mb-2">
              Curated for you
            </p>
            <h2 className="text-4xl md:text-5xl font-black tracking-tighter text-gray-900 uppercase">
              Featured Items
            </h2>
          </div>
          
          <button 
            onClick={() => navigate('/shop')}
            className="group flex items-center gap-2 text-sm font-black uppercase tracking-widest border-b-2 border-black pb-1 hover:text-emerald-600 hover:border-emerald-600 transition-all duration-300"
          >
            Explore Full Shop
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </button>
        </div>

        {/* --- PRODUCT GRID --- */}
        {/* The ProductCard already handles the thumbnail/images logic internally */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {displayProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {/* Mobile View All Button */}
        <div className="mt-12 md:hidden">
            <button 
              onClick={() => navigate('/shop')}
              className="w-full bg-gray-900 text-white py-4 rounded-xl font-bold uppercase tracking-widest text-sm"
            >
              View All Products
            </button>
        </div>

      </div>
    </section>
  );
}

export default FeaturedProducts;