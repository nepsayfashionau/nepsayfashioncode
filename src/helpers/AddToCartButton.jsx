import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserAuth } from '../contexts/UserAuth';
import { db } from '../backend/Firebase';
import { doc, setDoc, serverTimestamp, increment } from 'firebase/firestore';

/**
 * AddToCartButton handles unique variant logic.
 * It creates separate entries for different Size/Color combinations.
 */
function AddToCartButton({ product, selectedSize, selectedColor, className = "", disabled = false }) {
  const navigate = useNavigate();
  const { user, isOnboardingComplete } = useUserAuth();
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleAddToCart = async (e) => {
    e.stopPropagation();

    // 1. Auth & Restriction Check
    if (!user || !isOnboardingComplete) {
      navigate('/auth');
      return;
    }

    // 2. Local Validation (Safety check in case parent doesn't disable)
    const hasSizes = product.sizes && product.sizes.length > 0;
    const hasColors = product.colors && product.colors.length > 0;

    if (hasSizes && !selectedSize) {
      alert("Please select a size");
      return;
    }
    if (hasColors && !selectedColor) {
      alert("Please select a color");
      return;
    }

    setLoading(true);

    try {
      /**
       * UNIQUE VARIANT IDENTIFIER
       * We create a unique string: "prodID_size_color"
       * Example: "hoodie123_XL_MidnightBlue"
       * This prevents different variants from overwriting each other.
       */
      const sizeSlug = selectedSize ? `_${selectedSize.replace(/\s+/g, '')}` : '_NA';
      const colorSlug = selectedColor ? `_${selectedColor.replace(/\s+/g, '')}` : '_NA';
      const cartItemId = `${product.id}${sizeSlug}${colorSlug}`;
      
      const cartItemRef = doc(db, 'users', user.uid, 'cart', cartItemId);

      // We use setDoc with merge: true to either create new or update quantity
      await setDoc(cartItemRef, {
        productId: product.id,
        selectedSize: selectedSize || 'Standard',
        selectedColor: selectedColor || 'Original',
        quantity: increment(1), // Firestore automatically adds +1
        updatedAt: serverTimestamp(),
        category: product.category || 'Uncategorized'
      }, { merge: true });

      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 2000);
    } catch (error) {
      console.error("Critical Cart Error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Logic to determine button text
  const getButtonText = () => {
    if (loading) return null;
    if (showSuccess) return "✓ Added to Bag";
    if (!isOnboardingComplete) return "Add Address to Shop";
    
    // Nudge user to pick variants
    if (product.sizes?.length > 0 && !selectedSize) return "Pick a Size";
    if (product.colors?.length > 0 && !selectedColor) return "Pick a Color";
    
    return "Add to Bag";
  };

  return (
    <button 
      onClick={handleAddToCart}
      disabled={loading || disabled}
      className={`w-full py-4 rounded-2xl text-sm font-black uppercase tracking-widest transition-all active:scale-95 flex items-center justify-center gap-3 ${
        showSuccess 
        ? "bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-500/20" 
        : (isOnboardingComplete && !disabled)
        ? "bg-black text-white hover:bg-gray-900 shadow-xl shadow-black/10" 
        : "bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200"
      } ${className}`}
    >
      {loading ? (
        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
      ) : (
        getButtonText()
      )}
    </button>
  );
}

export default AddToCartButton;