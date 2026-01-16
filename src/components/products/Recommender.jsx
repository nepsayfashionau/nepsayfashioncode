import React, { useMemo, useEffect, useState } from 'react';
import { useProducts } from '../../contexts/ProductDataProviderContext';
import { db } from '../../backend/Firebase';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { useUserAuth } from '../../contexts/UserAuth';
import ProductCard from './helpers/ProductCard';
import { Zap } from 'lucide-react';

function Recommender({ currentProduct, limit = 4 }) {
  const { products, loading: productsLoading } = useProducts();
  const { user } = useUserAuth();
  const [userCartData, setUserCartData] = useState([]);

  // 1. Fetch User's Cart Data to understand their "Buying Intent"
  useEffect(() => {
    if (!user) return;
    const cartRef = collection(db, 'users', user.uid, 'cart');
    const unsubscribe = onSnapshot(query(cartRef), (snapshot) => {
      setUserCartData(snapshot.docs.map(doc => doc.data()));
    });
    return () => unsubscribe();
  }, [user]);

  const recommendations = useMemo(() => {
    if (!products.length || !currentProduct) return [];

    // Extract user's favorite categories from their cart
    const cartCategories = userCartData.map(item => item.category);
    
    return products
      .filter((p) => p.id !== currentProduct.id) // Don't show the same item
      .map((p) => {
        let score = 0;

        // --- LAYER 1: Current Session Relevance ---
        if (p.category === currentProduct.category) score += 12;

        // --- LAYER 2: Historical Intent (Cart Data) ---
        if (cartCategories.includes(p.category)) {
          score += 8; // User has shown intent in this category before
        }

        // --- LAYER 3: Price Point Affinity ---
        // We calculate if this product is in the user's "Comfort Zone"
        const priceDiff = Math.abs(p.price - currentProduct.price);
        const ratio = priceDiff / currentProduct.price;
        if (ratio <= 0.2) score += 5; // Very similar price
        else if (ratio <= 0.5) score += 2; // Somewhat similar price

        // --- LAYER 4: Quality & Social Proof ---
        if (p.isFeatured) score += 3;
        if (p.discountPrice) score += 2; // Users love deals

        return { ...p, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }, [products, currentProduct, userCartData, limit]);

  if (productsLoading || recommendations.length === 0) return null;

  return (
    <section className="mt-24">
      <div className="flex items-center gap-3 mb-10">
        <div className="bg-black p-2 rounded-lg">
          <Zap size={20} className="text-yellow-400 fill-yellow-400" />
        </div>
        <div>
          <h2 className="text-3xl font-black uppercase tracking-tighter italic">
            Recommended for you
          </h2>
          <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">
            Based on your interests and current selection
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {recommendations.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

export default Recommender;