import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProducts } from '../../../contexts/ProductDataProviderContext';
import { useUserAuth } from '../../../contexts/UserAuth';
import AddToCartButton from '../../../helpers/AddToCartButton';
import Recommender from '../Recommender';
import Reviews from '../../reviews&rating/Reviews';
import { 
  Heart, ChevronLeft, ShieldCheck, Globe, Ruler, 
  Scissors, Info, AlertCircle, Palette, Star, 
  Truck, RefreshCw, Lock 
} from 'lucide-react';

function ProductView() {
  const { productId } = useParams();
  const { products, loading, convertToNPR } = useProducts();
  const { user } = useUserAuth();
  const navigate = useNavigate();

  const product = products.find((p) => p.id === productId);
  
  // SELECTION STATES
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [activeTab, setActiveTab] = useState("details"); // For info switching

  // Reset states when product changes
  useEffect(() => {
    setSelectedImage(null);
    setSelectedSize("");
    setSelectedColor("");
    window.scrollTo(0, 0);
  }, [productId]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-[3px] border-black border-t-transparent rounded-full animate-spin"></div>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">Loading Collection...</p>
      </div>
    </div>
  );

  if (!product) return (
    <div className="min-h-screen flex flex-col items-center justify-center space-y-6">
      <h2 className="text-4xl font-black uppercase italic tracking-tighter">Piece Not Found</h2>
      <button onClick={() => navigate('/shop')} className="px-8 py-3 bg-black text-white rounded-full font-black uppercase text-[10px] tracking-widest">
        Return to Shop
      </button>
    </div>
  );

  const currentPriceAUD = product.discountPrice || product.price;
  const priceInNPR = convertToNPR(currentPriceAUD);
  const allImages = product.images || [product.thumbnail || product.imageUrl];
  const mainImage = selectedImage || product.thumbnail || allImages[0];

  return (
    <div className="bg-white min-h-screen">
      <div className="container mx-auto px-4 py-10 max-w-7xl">
        
        {/* NAVIGATION & BREADCRUMBS */}
        <nav className="flex justify-between items-center mb-12">
          <button
            onClick={() => navigate(-1)}
            className="text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-2 hover:text-black transition-colors text-gray-400"
          >
            <ChevronLeft size={14} /> Back to Collection
          </button>
          <div className="text-[9px] font-black uppercase tracking-widest text-gray-300">
            Design: Sydney / Craft: Nepal
          </div>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-start mb-32">
          
          {/* --- LEFT: DYNAMIC IMAGE GALLERY --- */}
          <div className="space-y-8 sticky top-10">
            <div className="rounded-[3.5rem] overflow-hidden bg-gray-50 aspect-[4/5] shadow-sm border border-gray-100 relative group">
              <img
                src={mainImage}
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
              />
              {product.isNew && (
                <div className="absolute top-8 left-8 bg-white px-6 py-2 rounded-full shadow-xl">
                  <p className="text-[10px] font-black uppercase tracking-widest">New Season</p>
                </div>
              )}
            </div>

            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
              {allImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`w-28 h-36 rounded-3xl overflow-hidden border-2 transition-all flex-shrink-0 ${
                    mainImage === img ? "border-black scale-95 shadow-lg" : "border-transparent opacity-40 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* --- RIGHT: PRODUCT CONTENT --- */}
          <div className="flex flex-col">
            <header className="mb-10 space-y-6">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <span className="bg-gray-100 text-gray-900 text-[10px] font-black uppercase tracking-[0.2em] px-5 py-2 rounded-full">
                    {product.category}
                  </span>
                  <div className="flex items-center gap-1.5 text-orange-500">
                    <Star size={14} fill="currentColor" />
                    <span className="text-[10px] font-black uppercase tracking-widest">
                      {product.reviewCount || 0} Stories
                    </span>
                  </div>
                </div>
                <button className="p-5 rounded-full bg-gray-50 text-gray-300 hover:text-red-500 hover:bg-red-50 transition-all border border-gray-100 shadow-sm">
                  <Heart size={22} />
                </button>
              </div>

              <h1 className="text-7xl font-black text-gray-900 leading-[0.85] tracking-tighter italic uppercase">
                {product.name}
              </h1>
            </header>

            {/* PRICING ENGINE */}
            <section className="py-12 border-y border-gray-100 mb-12 space-y-4">
              <div className="flex items-baseline gap-6">
                <span className="text-6xl font-black text-gray-900 tracking-tighter">
                  A${currentPriceAUD}
                </span>
                {product.discountPrice && (
                  <span className="text-3xl text-gray-200 line-through font-bold italic">
                    A${product.price}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-4 bg-emerald-50 w-fit px-6 py-3 rounded-2xl border border-emerald-100">
                <p className="text-2xl text-emerald-600 font-black tracking-tight">
                  रू {priceInNPR.toLocaleString()}
                </p>
                <div className="h-4 w-[1px] bg-emerald-200" />
                <span className="text-[9px] text-emerald-600 font-black uppercase tracking-widest">NPR Conversion</span>
              </div>
            </section>

            {/* VARIANT SELECTION (COLOR & SIZE) */}
            <section className="space-y-12 mb-12">
              {/* Color List */}
              {product.colors && product.colors.length > 0 && (
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 flex items-center gap-2">
                    <Palette size={14} /> {selectedColor ? `Finish: ${selectedColor}` : "Choose Colorway"}
                  </h4>
                  <div className="flex flex-wrap gap-3">
                    {product.colors.map((color) => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`h-14 px-8 rounded-[1.25rem] font-black text-[10px] uppercase tracking-widest transition-all border-2 
                          ${selectedColor === color ? "border-black bg-black text-white shadow-xl scale-105" : "border-gray-100 text-gray-900 hover:border-gray-300 bg-white"}`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size List */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 flex items-center gap-2">
                      <Ruler size={14} /> {selectedSize ? `Size: ${selectedSize}` : "Choose Silhouette"}
                    </h4>
                    <button className="text-[9px] font-black uppercase underline opacity-30 hover:opacity-100 tracking-widest">Fitting Guide</button>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`h-14 min-w-[4rem] px-4 rounded-[1.25rem] font-black text-xs transition-all border-2 
                          ${selectedSize === size ? "border-black bg-black text-white shadow-xl scale-105" : "border-gray-100 text-gray-900 hover:border-gray-300"}`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* ADD TO CART ACTION */}
            <div className="mb-12">
              <AddToCartButton
                product={product}
                selectedSize={selectedSize}
                selectedColor={selectedColor}
                disabled={(!selectedSize && product.sizes?.length > 0) || (!selectedColor && product.colors?.length > 0)}
                className="w-full py-10 rounded-[2.5rem] text-xl font-black shadow-2xl shadow-black/10"
              />
              
              {/* Error/Nudge Message */}
              {(!selectedSize || !selectedColor) && (
                <p className="mt-4 text-center text-[10px] font-black uppercase tracking-[0.2em] text-orange-500 animate-pulse">
                  Please refine your selection to proceed
                </p>
              )}
            </div>

            {/* LOGISTICS & SPECS TABS */}
            <div className="bg-gray-50 rounded-[3rem] p-8 border border-gray-100">
               <div className="flex gap-8 border-b border-gray-200 mb-8 pb-2">
                  {['details', 'shipping'].map(tab => (
                    <button 
                      key={tab} 
                      onClick={() => setActiveTab(tab)}
                      className={`text-[10px] font-black uppercase tracking-[0.3em] pb-4 transition-all relative ${activeTab === tab ? 'text-black' : 'text-gray-300'}`}
                    >
                      {tab}
                      {activeTab === tab && <div className="absolute bottom-0 left-0 w-full h-[2px] bg-black" />}
                    </button>
                  ))}
               </div>

               {activeTab === 'details' ? (
                 <div className="grid grid-cols-2 gap-8">
                   <div className="space-y-2">
                     <p className="text-[9px] font-black uppercase text-gray-400 tracking-widest">Composition</p>
                     <p className="text-xs font-bold">{product.material || "Premium Nepali Fabric"}</p>
                   </div>
                   <div className="space-y-2">
                     <p className="text-[9px] font-black uppercase text-gray-400 tracking-widest">Tailoring</p>
                     <p className="text-xs font-bold">{product.fitType || "Boutique Fit"}</p>
                   </div>
                   <div className="col-span-2 pt-4">
                     <p className="text-xs leading-relaxed text-gray-500 italic">
                       {product.description || "A masterfully crafted piece merging contemporary Sydney street aesthetics with traditional Nepalese textile heritage."}
                     </p>
                   </div>
                 </div>
               ) : (
                 <div className="space-y-4">
                    <div className="flex items-center gap-4 text-xs font-bold">
                      <Truck size={16} className="text-gray-400" /> Sydney to Kathmandu (7-12 Days)
                    </div>
                    <div className="flex items-center gap-4 text-xs font-bold">
                      <RefreshCw size={16} className="text-gray-400" /> 30-Day Aesthetic Exchange
                    </div>
                    <div className="flex items-center gap-4 text-xs font-bold">
                      <Lock size={16} className="text-gray-400" /> Duty-Free Shipping Included
                    </div>
                 </div>
               )}
            </div>
          </div>
        </div>

        {/* --- COMMUNITY STORIES (REVIEWS) --- */}
        <Reviews productId={product.id} productName={product.name} />

        {/* --- RECOMMENDATIONS --- */}
        <div className="mt-32">
          <header className="mb-12">
            <h3 className="text-4xl font-black uppercase italic tracking-tighter">You May Also <span className="text-gray-300">Like</span></h3>
          </header>
          <Recommender currentProduct={product} limit={4} />
        </div>
      </div>
    </div>
  );
}

export default ProductView;