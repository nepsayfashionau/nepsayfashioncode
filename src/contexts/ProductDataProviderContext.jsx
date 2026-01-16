import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../backend/Firebase';
import { collection, onSnapshot, query, doc } from 'firebase/firestore';

const ProductContext = createContext();

export function ProductDataProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [attributes, setAttributes] = useState(null);
  const [config, setConfig] = useState({ nprExchangeRate: 90 }); // Default fallback
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log("📦 UserProductProvider: Initializing Live Sync...");

    // 1. Listen to Live Products
    const productQuery = query(collection(db, "products"));
    const unsubProducts = onSnapshot(productQuery, (snapshot) => {
      try {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setProducts(data);
        setLoading(false);
      } catch (err) {
        setError("Failed to sync products");
      }
    });

    // 2. Listen to Global Attributes (Sizes, Categories, etc.)
    const unsubAttributes = onSnapshot(collection(db, "attributes"), (snapshot) => {
      const attrData = {};
      snapshot.docs.forEach(doc => {
        attrData[doc.id] = doc.data();
      });
      setAttributes(attrData);
    });

    // 3. Listen to Live Currency Exchange Rate from DB
    // This fetches the rate you stored via your API key logic in the admin side
    const unsubConfig = onSnapshot(doc(db, "settings", "globalConfig"), (snapshot) => {
      if (snapshot.exists()) {
        console.log("💱 Live Exchange Rate Updated:", snapshot.data().nprExchangeRate);
        setConfig(snapshot.data());
      }
    });

    return () => {
      unsubProducts();
      unsubAttributes();
      unsubConfig();
    };
  }, []);

  // Helper function to handle the conversion logic in one place
  const convertToNPR = (audAmount) => {
    const rate = config?.nprExchangeRate || 90;
    return Math.round(Number(audAmount) * rate);
  };

  const value = {
    products,
    attributes,
    config,
    loading,
    error,
    convertToNPR, // Now components can just call convertToNPR(price)
    getProductById: (id) => products.find(p => p.id === id)
  };

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
}

export const useProducts = () => {
  const context = useContext(ProductContext);
  if (!context) throw new Error("useProducts must be used within ProductDataProvider");
  return context;
};