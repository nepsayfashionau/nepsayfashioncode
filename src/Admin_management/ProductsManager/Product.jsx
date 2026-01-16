import React, { useState } from 'react';
import { 
  Package, Plus, Search, Filter, Trash2, 
  Settings2, ChevronLeft, LayoutGrid 
} from 'lucide-react';
import ProductList from './components/ProductList';
import ProductForm from './components/ProductForm';
import ProductView from './components/ProductView';
import CustomProductDetailsManager from './components/CostumProductDetailsManager';
import TrashManager from './components/TrashManager'; // Assuming you'll name it this
import { ProductDataCenter, useProductData } from './components/ProductDataCenter';


function ProductContent() {
  // Views: 'list' | 'add' | 'view' | 'trash' | 'attributes'
  const [activeView, setActiveView] = useState('list'); 
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Access stats from our DataCenter for the badges
  const { stats } = useProductData();

  const handleViewDetails = (product) => {
    setSelectedProduct(product);
    setActiveView('view');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* --- 1. Global Navigation Tabs --- */}
      <div className="flex flex-wrap gap-2 mb-2">
        {[
          { id: 'list', label: 'Inventory', icon: LayoutGrid, count: stats?.totalLive },
          { id: 'trash', label: 'Trash', icon: Trash2, count: stats?.totalTrashed, color: 'text-red-500' },
          { id: 'attributes', label: 'Global Attributes', icon: Settings2 },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveView(tab.id);
              setSelectedProduct(null);
            }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
              activeView === tab.id 
                ? 'bg-black text-white shadow-lg' 
                : 'bg-white text-gray-400 hover:bg-gray-50 border border-gray-100'
            }`}
          >
            <tab.icon size={14} className={tab.color || ''} />
            {tab.label}
            {tab.count > 0 && (
              <span className={`ml-1 px-1.5 py-0.5 rounded-md text-[8px] ${
                activeView === tab.id ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-500'
              }`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* --- 2. Dynamic Action Bar --- */}
      <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-orange-600 p-3 rounded-2xl text-white shadow-lg shadow-orange-100">
            {activeView === 'attributes' ? <Settings2 size={24} /> : <Package size={24} />}
          </div>
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tight text-gray-900">
              {activeView === 'list' && 'Store Inventory'}
              {activeView === 'add' && (selectedProduct ? 'Update Product' : 'Product Designer')}
              {activeView === 'view' && 'Product Insights'}
              {activeView === 'trash' && 'Archived Items'}
              {activeView === 'attributes' && 'Global Configuration'}
            </h1>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">
              Nepsay Management System v2.0
            </p>
          </div>
        </div>

        {activeView === 'list' && (
          <button 
            onClick={() => setActiveView('add')}
            className="flex items-center gap-2 px-8 py-3 bg-black text-white rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-orange-600 transition-all shadow-xl shadow-gray-200"
          >
            <Plus size={16} /> Add New Item
          </button>
        )}

        {['add', 'view', 'trash', 'attributes'].includes(activeView) && (
          <button 
            onClick={() => setActiveView('list')}
            className="flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-600 rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-gray-200 transition-all"
          >
            <ChevronLeft size={16} /> Back to Dashboard
          </button>
        )}
      </div>

      {/* --- 3. Search Bar (Contextual) --- */}
      {(activeView === 'list' || activeView === 'trash') && (
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={`Search ${activeView === 'trash' ? 'trash' : 'inventory'}...`}
              className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-orange-500 outline-none transition-all text-sm font-medium"
            />
          </div>
        </div>
      )}

      {/* --- 4. Dynamic Content Area --- */}
      <div className="min-h-[60vh] pb-12">
        {activeView === 'list' && (
          <ProductList 
            searchTerm={searchTerm} 
            onViewDetails={handleViewDetails}
            onEditClick={(prod) => {
                setSelectedProduct(prod);
                setActiveView('add');
            }} 
          />
        )}
        
        {activeView === 'add' && (
          <ProductForm 
            existingProduct={selectedProduct} 
            onCancel={() => setActiveView('list')} 
          />
        )}

        {activeView === 'view' && (
          <ProductView 
            product={selectedProduct} 
            onBack={() => setActiveView('list')} 
          />
        )}

        {activeView === 'trash' && (
          <TrashManager 
            searchTerm={searchTerm} 
          />
        )}

        {activeView === 'attributes' && (
          <CustomProductDetailsManager />
        )}
      </div>
    </div>
  );
}

export default function Product() {
  return (
    <ProductDataCenter>
      <ProductContent />
    </ProductDataCenter>
  );
}