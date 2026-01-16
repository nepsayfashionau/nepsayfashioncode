import { db } from '../../../backend/Firebase'; 
import { collection, onSnapshot, query, orderBy, doc } from 'firebase/firestore';
import { Loader2, Database } from 'lucide-react';
import { useContext ,createContext, useState, useEffect} from 'react';

const ProductContext = createContext();

export function ProductDataCenter({ children }) {
  const [products, setProducts] = useState([]);
  const [trashedProducts, setTrashedProducts] = useState([]); 
  const [attributes, setAttributes] = useState(null);
  const [config, setConfig] = useState({ nprExchangeRate: 90 }); // NEW: Global Config State
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // 1. Fetch Live Products
    const productQuery = query(collection(db, "products"), orderBy("createdAt", "desc"));
    const unsubProducts = onSnapshot(productQuery, 
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setProducts(data);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setError("Failed to load products");
        setLoading(false);
      }
    );

    // 2. Fetch Trashed Products
    const trashQuery = query(collection(db, "trash"), orderBy("deletedAt", "desc"));
    const unsubTrash = onSnapshot(trashQuery, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTrashedProducts(data);
    });

    // 3. Fetch Global Attributes
    const unsubAttributes = onSnapshot(collection(db, "attributes"), (snapshot) => {
      const attrData = {};
      snapshot.docs.forEach(doc => {
        attrData[doc.id] = doc.data();
      });
      setAttributes(attrData);
    });

    // 4. NEW: Fetch Global Config (Currency Exchange Rate)
    // This listens to the document we just created in the rules
    const unsubConfig = onSnapshot(doc(db, "settings", "globalConfig"), (snapshot) => {
      if (snapshot.exists()) {
        setConfig(snapshot.data());
      }
    });

    return () => {
      unsubProducts();
      unsubTrash();
      unsubAttributes();
      unsubConfig(); // Clean up listener
    };
  }, []);

  // Centralized Analytics & Logic
  const value = {
    products,
    trashedProducts,
    attributes,
    config, // Share the exchange rate (config.nprExchangeRate)
    loading,
    error,
    
    // Stats for Dashboard
    stats: {
      totalLive: products.length,
      totalTrashed: trashedProducts.length,
      lowStockCount: products.filter(p => p.stockStatus === 'low_stock' || p.stockStatus === 'out_of_stock').length,
      featuredCount: products.filter(p => p.isFeatured).length,
      // Logic: Multiply AUD price by the Live Synced Rate for total value in NPR
      totalInventoryValueNPR: products.reduce((acc, curr) => 
        acc + (Number(curr.price) * Number(curr.stockCount) * config.nprExchangeRate), 0
      )
    },

    // Helper: Find a single product by ID
    getProductById: (id) => products.find(p => p.id === id) || trashedProducts.find(p => p.id === id),

    // NEW Helper: Convert AUD to NPR instantly
    convertToNPR: (audAmount) => {
      return Math.round(Number(audAmount) * config.nprExchangeRate);
    }
  };

  if (loading) {
    return (
      <div className="h-96 w-full flex flex-col items-center justify-center gap-4">
        <div className="relative">
           <Loader2 className="animate-spin text-orange-600" size={48} />
           <Database className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-gray-300" size={16} />
        </div>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">Syncing Nepsay Database...</p>
      </div>
    );
  }

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  );
}

export const useProductData = () => useContext(ProductContext);