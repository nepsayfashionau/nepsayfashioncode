import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useProducts } from '../../../contexts/ProductDataProviderContext';
import AddToCartButton from '../../../helpers/AddToCartButton';

function ProductCard({ product }) {
  // Extract images and thumbnail from the product object
  const { id, name, price, discountPrice, category, slug, thumbnail, images } = product;
  const navigate = useNavigate();
  const { convertToNPR } = useProducts();

  // Pricing Logic
  const currentPriceAUD = discountPrice || price;
  const priceInNPR = convertToNPR(currentPriceAUD);
  const discountPercentage = discountPrice ? Math.round(((price - discountPrice) / price) * 100) : 0;

  // Image Logic: Priority is thumbnail -> images[0] -> fallback placeholder
  const displayImage = thumbnail || (images && images[0]) || 'https://via.placeholder.com/400?text=No+Image+Available';

  return (
    <div 
      onClick={() => navigate(`/product/${slug}/${id}`)}
      className="group relative border rounded-2xl overflow-hidden bg-white shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col h-full"
    >
      {/* Discount Badge */}
      {discountPercentage > 0 && (
        <div className="absolute top-3 left-3 z-10 bg-red-600 text-white text-[10px] font-black px-2 py-1 rounded-md shadow-sm animate-pulse">
          {discountPercentage}% OFF
        </div>
      )}

      {/* Image Container */}
      <div className="aspect-square bg-gray-50 overflow-hidden relative">
        <img 
          src={displayImage} 
          alt={name} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-in-out" 
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/400?text=Image+Error';
          }}
        />
        {/* Subtle overlay on hover */}
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      {/* Details Container */}
      <div className="p-5 flex flex-col flex-1 justify-between">
        <div className="space-y-1">
          <p className="text-[10px] font-black uppercase text-emerald-600 tracking-widest">{category}</p>
          <h3 className="font-bold text-gray-900 leading-tight group-hover:text-black transition-colors line-clamp-2">
            {name}
          </h3>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center justify-between mb-1">
            <div className="flex flex-col">
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-black text-gray-900 tracking-tighter">A${currentPriceAUD}</span>
                {discountPrice && (
                  <span className="text-xs text-gray-400 line-through font-bold">A${price}</span>
                )}
              </div>
              <p className="text-[11px] text-gray-500 font-bold uppercase tracking-tighter">
                Est. <span className="text-emerald-600">रू {priceInNPR.toLocaleString()} NPR</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;