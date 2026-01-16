import React, { useState } from 'react';
import { Edit3, Trash2, Eye, ArrowUpDown, Globe } from 'lucide-react';
import ProductStatus from './ProductStatus';
import { useProductData } from './ProductDataCenter';
import ProductDeleteModal from './ProductDeleteModel';

export default function ProductList({ onEditClick, onViewDetails, searchTerm }) {
  const { products, loading, convertToNPR, attributes } = useProductData();
  
  const [deleteTarget, setDeleteTarget] = useState({ isOpen: false, product: null });

  const filteredProducts = products.filter((product) => {
    const searchLower = searchTerm?.toLowerCase() || "";
    return (
      product.name?.toLowerCase().includes(searchLower) ||
      product.category?.toLowerCase().includes(searchLower) ||
      product.id?.toLowerCase().includes(searchLower)
    );
  });

  // Helper to get readable Category Name
  const getCategoryName = (catId) => {
    const cat = attributes?.categories?.list?.find(c => c.id === catId);
    return cat ? cat.name : catId;
  };

  if (loading) return null;

  return (
    <>
      <ProductDeleteModal 
        isOpen={deleteTarget.isOpen}
        product={deleteTarget.product}
        onClose={() => setDeleteTarget({ isOpen: false, product: null })}
        onSuccess={() => console.log("Product moved to trash")}
      />

      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Product</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Category</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                  <div className="flex items-center gap-1 cursor-pointer hover:text-black">
                    Price (AUD/NPR) <ArrowUpDown size={12} />
                  </div>
                </th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Inventory</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 text-right">Actions</th>
              </tr>
            </thead>
            
            <tbody className="divide-y divide-gray-50">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl overflow-hidden border border-gray-100 bg-gray-50 flex-shrink-0">
                          <img 
                            src={product.thumbnail || "https://via.placeholder.com/100"} 
                            alt={product.name} 
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        </div>
                        <div>
                          <p className="text-sm font-black text-gray-900 leading-tight uppercase tracking-tight">
                            {product.name}
                          </p>
                          <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase">ID: ...{product.id.slice(-6)}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="text-[10px] font-black text-gray-500 bg-gray-100 px-3 py-1.5 rounded-lg uppercase tracking-widest">
                        {getCategoryName(product.category)}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        {/* 1. Base AUD Price (The source of truth) */}
                        <div className="flex items-center gap-1.5">
                           <span className="text-sm font-black text-gray-900">${product.discountPrice || product.price}</span>
                           <span className="text-[9px] font-bold text-gray-400 uppercase">AUD</span>
                        </div>
                        
                        {/* 2. Live Converted NPR (What customer sees) */}
                        <div className="flex items-center gap-1 text-orange-600">
                          <Globe size={10} />
                          <span className="text-[10px] font-extrabold uppercase tracking-tighter">
                            रु {convertToNPR(product.discountPrice || product.price).toLocaleString()}
                          </span>
                        </div>

                        {/* Strikethrough for Discount */}
                        {product.discountPrice > 0 && (
                          <span className="text-[9px] text-gray-300 line-through font-medium italic">
                            Was AUD ${product.price}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <ProductStatus stock={product.stockCount} status={product.stockStatus} />
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => onViewDetails(product)}
                          className="p-2 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-colors text-gray-400"
                        >
                          <Eye size={18} />
                        </button>
                        <button 
                          onClick={() => onEditClick(product)}
                          className="p-2 hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-colors text-gray-400"
                        >
                          <Edit3 size={18} />
                        </button>
                        <button 
                          onClick={() => setDeleteTarget({ isOpen: true, product: product })}
                          className="p-2 hover:bg-red-50 hover:text-red-600 rounded-xl transition-colors text-gray-400"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-20 text-center">
                    <p className="text-xs font-black uppercase tracking-widest text-gray-400">No products found</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* --- Footer --- */}
        <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-tight">
            Inventory: <span className="text-black">{filteredProducts.length} Items</span>
          </p>
          <div className="flex gap-2">
            <button className="px-4 py-2 text-xs font-black uppercase tracking-widest bg-white border border-gray-200 rounded-xl hover:bg-gray-100 transition-all disabled:opacity-50">Prev</button>
            <button className="px-4 py-2 text-xs font-black uppercase tracking-widest bg-black text-white rounded-xl hover:bg-orange-600 transition-all">Next</button>
          </div>
        </div>
      </div>
    </>
  );
}