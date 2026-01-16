import React, { useEffect, useState, useMemo } from 'react';
import { db } from '../backend/Firebase';
import { collection, onSnapshot, query, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { useUserAuth } from '../contexts/UserAuth';
import { useProducts } from '../contexts/ProductDataProviderContext';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

function Cart() {
  const { user, isOnboardingComplete } = useUserAuth();
  const { products, loading: productsLoading, convertToNPR } = useProducts();
  const navigate = useNavigate();
  
  const [rawCartItems, setRawCartItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(true);

  // --- 1. FETCH RAW CART (IDs & Quantities only) ---
  useEffect(() => {
    if (!user) {
      setCartLoading(false);
      return;
    }

    const cartRef = collection(db, 'users', user.uid, 'cart');
    const q = query(cartRef);

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({
        cartItemId: doc.id, 
        ...doc.data()
      }));
      setRawCartItems(items);
      setCartLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // --- 2. DATA HYDRATION LOGIC ---
  // Combine raw cart IDs with master product details
  const hydratedCart = useMemo(() => {
    return rawCartItems.map(item => {
      // Find the master product from global state
      const masterProduct = products.find(p => p.id === item.productId);
      
      // If product doesn't exist in master list, it was likely deleted by Admin
      if (!masterProduct) return null;

      return {
        ...item,
        ...masterProduct, // Use live name, price, images, etc.
        // The quantity comes from the Cart, but everything else is LIVE
      };
    }).filter(Boolean); // Remove nulls (deleted items)
  }, [rawCartItems, products]);

  // --- HANDLERS ---
  const handleUpdateQuantity = async (cartItemId, currentQty, delta) => {
    const newQty = Math.max(1, currentQty + delta);
    const itemRef = doc(db, 'users', user.uid, 'cart', cartItemId);
    await updateDoc(itemRef, { quantity: newQty });
  };

  const handleRemoveItem = async (cartItemId) => {
    const itemRef = doc(db, 'users', user.uid, 'cart', cartItemId);
    await deleteDoc(itemRef);
  };

  // Calculations based on HYDRATED data (live prices)
  const cartTotalAUD = hydratedCart.reduce((acc, item) => 
    acc + (item.discountPrice || item.price) * item.quantity, 0
  );

  if (cartLoading || productsLoading) return (
    <div className="h-[60vh] flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (!user) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
        <h2 className="text-xl font-bold uppercase tracking-tighter">Your Bag Awaits</h2>
        <button onClick={() => navigate('/auth')} className="bg-black text-white px-10 py-4 rounded-full font-black text-sm uppercase">Login to Access</button>
      </div>
    );
  }

  if (hydratedCart.length === 0) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center gap-6 px-4">
        <div className="bg-gray-50 p-10 rounded-full text-gray-300">
           <ShoppingBag size={64} strokeWidth={1} />
        </div>
        <div className="text-center">
          <h2 className="text-3xl font-black text-gray-900 uppercase italic">Empty Bag</h2>
          <p className="text-gray-500 mt-2">Looks like you haven't added any luxury pieces yet.</p>
        </div>
        <button onClick={() => navigate('/')} className="bg-black text-white px-10 py-4 rounded-full font-black text-sm uppercase tracking-widest shadow-xl">Start Shopping</button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16 max-w-7xl">
      <div className="flex items-baseline justify-between mb-12">
        <h1 className="text-5xl font-black uppercase tracking-tighter italic">Bag</h1>
        <span className="text-gray-400 font-bold uppercase text-xs tracking-widest">{hydratedCart.length} Items</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
        {/* --- ITEMS LIST --- */}
        <div className="lg:col-span-8 space-y-8">
          {hydratedCart.map((item) => (
            <div key={item.cartItemId} className="group flex flex-col sm:flex-row gap-6 pb-8 border-b border-gray-100 last:border-0">
              {/* Product Image */}
              <div 
                className="w-full sm:w-32 h-40 sm:h-32 bg-gray-50 rounded-2xl overflow-hidden cursor-pointer"
                onClick={() => navigate(`/product/${item.slug}/${item.id}`)}
              >
                <img 
                  src={item.thumbnail || (item.images && item.images[0])} 
                  alt={item.name} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                />
              </div>
              
              <div className="flex-1 flex flex-col justify-between py-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 
                       className="text-xl font-bold text-gray-900 leading-tight cursor-pointer hover:underline"
                       onClick={() => navigate(`/product/${item.slug}/${item.id}`)}
                    >
                        {item.name}
                    </h3>
                    <p className="text-[10px] text-emerald-600 uppercase font-black tracking-widest mt-1">{item.category}</p>
                  </div>
                  <button onClick={() => handleRemoveItem(item.cartItemId)} className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all">
                    <Trash2 size={20} />
                  </button>
                </div>

                <div className="flex justify-between items-end mt-6">
                  {/* Quantity Controller */}
                  <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                    <button onClick={() => handleUpdateQuantity(item.cartItemId, item.quantity, -1)} className="p-3 hover:bg-gray-100 text-gray-500 transition-colors"><Minus size={16} /></button>
                    <span className="px-4 font-black text-sm min-w-[50px] text-center">{item.quantity}</span>
                    <button onClick={() => handleUpdateQuantity(item.cartItemId, item.quantity, 1)} className="p-3 hover:bg-gray-100 text-gray-500 transition-colors"><Plus size={16} /></button>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-lg font-black text-gray-900 tracking-tighter">
                        A${((item.discountPrice || item.price) * item.quantity).toFixed(2)}
                    </p>
                    <p className="text-sm text-emerald-600 font-bold">
                      रू {convertToNPR((item.discountPrice || item.price) * item.quantity).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* --- CHECKOUT SUMMARY --- */}
        <div className="lg:col-span-4 h-fit sticky top-28">
          <div className="bg-gray-900 text-white p-8 rounded-[2.5rem] shadow-2xl">
            <h2 className="text-xl font-black uppercase tracking-widest mb-8 border-b border-white/10 pb-4">Order Summary</h2>
            
            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-gray-400 font-bold text-sm uppercase tracking-widest">
                <span>Subtotal</span>
                <span className="text-white">A${cartTotalAUD.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-400 font-bold text-sm uppercase tracking-widest">
                <span>Logistics</span>
                <span className="text-emerald-400">Included</span>
              </div>
            </div>

            <div className="py-6 border-t border-white/10 mb-8">
               <div className="flex justify-between items-baseline mb-2">
                 <span className="font-black uppercase text-xs text-gray-400">Total Payable</span>
                 <span className="text-4xl font-black tracking-tighter">A${cartTotalAUD.toFixed(2)}</span>
               </div>
               <p className="text-emerald-400 font-black text-2xl text-right">
                 रू {convertToNPR(cartTotalAUD).toLocaleString()} <span className="text-[10px] uppercase">NPR</span>
               </p>
            </div>

            <button 
              onClick={() => {
                  if(!isOnboardingComplete) navigate('/auth');
                  else navigate('/checkout');
              }}
              className="w-full bg-white text-black py-6 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-emerald-400 transition-all active:scale-95"
            >
              {isOnboardingComplete ? "Checkout Now" : "Secure Address First"} <ArrowRight size={20} />
            </button>
            
            {!isOnboardingComplete && (
                <div className="mt-4 flex gap-2 items-center text-red-400 bg-red-400/10 p-3 rounded-xl">
                    <AlertCircle size={16} />
                    <p className="text-[10px] font-black uppercase leading-tight">Address Missing In Profile</p>
                </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Cart;