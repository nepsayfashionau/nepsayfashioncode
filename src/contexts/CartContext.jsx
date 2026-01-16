import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../backend/Firebase';
import {
  collection,
  onSnapshot,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  increment,
  serverTimestamp,
  query
} from 'firebase/firestore';
import { useUserAuth } from './UserAuth';

const CartContext = createContext();

export function CartProvider({ children }) {
  const { user } = useUserAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- 1. REAL-TIME FETCHING FROM FIRESTORE ---
  useEffect(() => {
    if (!user) {
      setCartItems([]);
      setLoading(false);
      return;
    }

    const cartRef = collection(db, 'users', user.uid, 'cart');
    const q = query(cartRef);

    // Listen to changes in the Firestore collection
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({
        id: doc.id, // This will be the productId
        ...doc.data()
      }));
      setCartItems(items);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const addToCart = async (product, quantity = 1) => {
  if (!user) return;

  // 1. Debugging: Check the console to see what 'product' actually looks like
  console.log("Product data received:", product);

  const cartItemRef = doc(db, 'users', user.uid, 'cart', product.id);

  try {
    // 2. Extract the image safely
    // This checks thumbnail, then the first item in images array, then imageUrl.
    // The "" at the end is the safety net that prevents 'undefined'.
    const finalImageUrl = product.thumbnail || 
                         (product.images && product.images[0]) || 
                         product.imageUrl || 
                         ""; 

    const cartData = {
      productId: product.id || '',
      name: product.name || 'Product',
      price: Number(product.price) || 0,
      discountPrice: product.discountPrice || null,
      imageUrl: finalImageUrl, // This is now guaranteed to be a string
      category: product.category || '',
      quantity: quantity,
      updatedAt: serverTimestamp()
    };

    const docSnap = await getDoc(cartItemRef);

    if (docSnap.exists()) {
      await updateDoc(cartItemRef, {
        quantity: increment(quantity),
        updatedAt: serverTimestamp()
      });
    } else {
      // 3. Use setDoc instead of addDoc to control the ID
      await setDoc(cartItemRef, {
        ...cartData,
        addedAt: serverTimestamp()
      });
    }
    console.log("Cart Sync Complete!");
  } catch (error) {
    console.error("Firebase Sync Error:", error);
  }
};
  // --- 3. UPDATE QUANTITY ---
  const updateQuantity = async (id, delta) => {
    if (!user) return;
    const itemRef = doc(db, 'users', user.uid, 'cart', id);

    // Find local item to check current quantity
    const item = cartItems.find(i => i.id === id);
    if (!item) return;

    const newQty = Math.max(1, item.quantity + delta);
    await updateDoc(itemRef, { quantity: newQty });
  };

  // --- 4. REMOVE ITEM ---
  const removeItem = async (id) => {
    if (!user) return;
    const itemRef = doc(db, 'users', user.uid, 'cart', id);
    await deleteDoc(itemRef);
  };

  const clearCart = async () => {
    // Note: Firestore doesn't have a "delete collection" function for clients.
    // Usually, you delete items individually or wait for checkout to clear them.
    cartItems.forEach(item => removeItem(item.id));
  };

  // --- 5. CALCULATIONS ---
  const cartTotalAUD = cartItems.reduce(
    (acc, item) => acc + (item.discountPrice || item.price) * item.quantity,
    0
  );

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider value={{
      cartItems,
      loading,
      addToCart,
      updateQuantity,
      removeItem,
      clearCart,
      cartCount,
      cartTotalAUD
    }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);