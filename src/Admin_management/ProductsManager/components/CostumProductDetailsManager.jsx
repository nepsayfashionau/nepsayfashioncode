import React, { useState, useEffect } from 'react';
import { db } from '../../../backend/Firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { 
  Settings2, Plus, Trash2, Tag, Maximize2, 
  Palette, CloudSun, Save, ChevronRight, X, Loader2,
  RefreshCcw, DollarSign, Globe, AlertTriangle
} from 'lucide-react';
import { useProductData } from './ProductDataCenter';

export default function CustomProductDetailsManager() {
  // Environment Variables for API
  const currecnyApiKey = import.meta.env.VITE_CURRENCY_EXCHANGE_API_KEY;
  const currecnyApiUrl = import.meta.env.VITE_CURRENCY_EXCHANGE_API_URL;
  
  const { attributes } = useProductData();
  const [activeSection, setActiveSection] = useState('categories');
  const [isSyncing, setIsSyncing] = useState(false);
  const [isCurrencySyncing, setIsCurrencySyncing] = useState(false);

  // 1. Local state for Global Configuration (Rate & Currency)
  const [config, setConfig] = useState({
    nprExchangeRate: 90,
    lastSynced: null,
    currency: "AUD"
  });

  // 2. Local state for Attributes (Categories, Sizes, etc.)
  const [localOptions, setLocalOptions] = useState({
    categories: attributes?.categories?.list || [],
    sizes: attributes?.sizes?.list || [],
    colors: attributes?.colors?.list || [],
    seasons: attributes?.seasons?.list || []
  });

  // Load the current rate from Firestore on component mount
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const docSnap = await getDoc(doc(db, "settings", "globalConfig"));
        if (docSnap.exists()) {
          setConfig(docSnap.data());
        }
      } catch (err) {
        console.error("Error loading config:", err);
      }
    };
    fetchConfig();
  }, []);

  // --- CURRENCY LOGIC ---
  const syncCurrencyRate = async () => {
    if (!currecnyApiKey || !currecnyApiUrl) {
      alert("API Key or URL missing in .env file!");
      return;
    }

    setIsCurrencySyncing(true);
    try {
      // API call happens ONLY when this button is clicked
      const response = await fetch(`${currecnyApiUrl}/${currecnyApiKey}/latest/AUD`);
      const data = await response.json();
      
      if (data.result === "success") {
        const newRate = data.conversion_rates.NPR;
        const newConfig = {
          nprExchangeRate: newRate,
          lastSynced: new Date().toISOString(),
          currency: "AUD"
        };
        
        // Save to Firestore so it persists for the whole project
        await setDoc(doc(db, "settings", "globalConfig"), newConfig);
        setConfig(newConfig);
        alert(`Success! 1 AUD is now रु ${newRate}`);
      } else {
        throw new Error("API responded with an error");
      }
    } catch (error) {
      console.error("Currency Sync Error:", error);
      alert("Sync failed. Check console and API limits.");
    } finally {
      setIsCurrencySyncing(false);
    }
  };

  // Check if the rate is older than 7 days (Weekly Logic)
  const isRateOld = () => {
    if (!config.lastSynced) return true;
    const lastDate = new Date(config.lastSynced);
    const today = new Date();
    const diffInDays = (today - lastDate) / (1000 * 60 * 60 * 24);
    return diffInDays > 7;
  };

  // --- ATTRIBUTE LOGIC ---
  const syncToFirebase = async () => {
    setIsSyncing(true);
    try {
      const syncPromises = Object.keys(localOptions).map(key => 
        setDoc(doc(db, "attributes", key), { list: localOptions[key] })
      );
      await Promise.all(syncPromises);
      alert("Global Attributes Updated!");
    } catch (error) {
      console.error("Attribute Sync Error:", error);
    } finally {
      setIsSyncing(false);
    }
  };

  const addSubCategory = (catId) => {
    const subName = prompt("Enter sub-category name:");
    if (!subName) return;
    setLocalOptions(prev => ({
      ...prev,
      categories: prev.categories.map(cat => 
        cat.id === catId ? { ...cat, subs: [...cat.subs, subName] } : cat
      )
    }));
  };

  const removeSubCategory = (catId, subIndex) => {
    setLocalOptions(prev => ({
      ...prev,
      categories: prev.categories.map(cat => 
        cat.id === catId 
          ? { ...cat, subs: cat.subs.filter((_, i) => i !== subIndex) } 
          : cat
      )
    }));
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-black p-3 rounded-2xl text-white">
            <Settings2 size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tight text-gray-900">Global Manager</h1>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Currency & Variation Controls</p>
          </div>
        </div>

        <button 
          onClick={syncToFirebase}
          disabled={isSyncing}
          className="flex items-center gap-2 px-8 py-4 bg-orange-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-black transition-all shadow-lg shadow-orange-100 disabled:bg-gray-400"
        >
          {isSyncing ? <Loader2 className="animate-spin" size={16}/> : <Save size={16} />}
          {isSyncing ? "Syncing..." : "Sync Global Attributes"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* SIDEBAR NAVIGATION */}
        <div className="space-y-2">
          {[
            { id: 'currency', label: 'Currency Sync', icon: Globe },
            { id: 'categories', label: 'Categories', icon: Tag },
            { id: 'sizes', label: 'Size Charts', icon: Maximize2 },
            { id: 'colors', label: 'Color Palette', icon: Palette },
            { id: 'seasons', label: 'Season Logic', icon: CloudSun },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`w-full flex items-center justify-between p-4 rounded-2xl font-bold uppercase tracking-widest text-[10px] transition-all ${
                activeSection === item.id 
                ? 'bg-black text-white shadow-xl translate-x-2' 
                : 'bg-white text-gray-400 hover:bg-gray-50 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon size={16} />
                {item.label}
              </div>
              <ChevronRight size={14} className={activeSection === item.id ? 'opacity-100' : 'opacity-0'} />
            </button>
          ))}
        </div>

        {/* MANAGEMENT AREA */}
        <div className="lg:col-span-3">
          
          {/* 1. CURRENCY SECTION */}
          {activeSection === 'currency' && (
            <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm space-y-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="bg-green-100 p-4 rounded-3xl text-green-600">
                    <DollarSign size={32} />
                  </div>
                  <div>
                    <h2 className="text-xl font-black uppercase tracking-tighter">Exchange Rates</h2>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Base Setting: AUD to NPR</p>
                  </div>
                </div>
                {isRateOld() && (
                  <div className="flex items-center gap-2 bg-red-50 text-red-600 px-4 py-2 rounded-xl border border-red-100 animate-pulse">
                    <AlertTriangle size={14} />
                    <span className="text-[9px] font-black uppercase">Outdated</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-8 bg-gray-50 rounded-[2.5rem] border border-gray-100">
                  <p className="text-[10px] font-black text-gray-400 uppercase mb-4 tracking-widest">Current Multiplier</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black">1 AUD =</span>
                    <span className="text-4xl font-black text-orange-600">रु {config.nprExchangeRate}</span>
                  </div>
                  <p className={`text-[9px] font-bold uppercase mt-6 tracking-widest ${isRateOld() ? 'text-red-500' : 'text-gray-400'}`}>
                    Last Updated: {config.lastSynced ? new Date(config.lastSynced).toLocaleString() : 'Never'}
                  </p>
                </div>

                <div className="p-8 bg-black text-white rounded-[2.5rem] flex flex-col justify-between shadow-xl shadow-gray-200">
                  <p className="text-xs text-gray-400 font-medium italic">
                    Weekly manual sync is recommended to keep site performance high and API costs zero.
                  </p>
                  <button 
                    onClick={syncCurrencyRate}
                    disabled={isCurrencySyncing}
                    className="flex items-center justify-center gap-3 w-full bg-orange-600 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-white hover:text-black transition-all"
                  >
                    {isCurrencySyncing ? <Loader2 className="animate-spin" size={16}/> : <RefreshCcw size={16} />}
                    {isCurrencySyncing ? "Connecting API..." : "Fetch New Rate"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* 2. CATEGORIES SECTION */}
          {activeSection === 'categories' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {localOptions.categories.map((cat) => (
                <div key={cat.id} className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-sm font-black uppercase tracking-widest text-gray-900">{cat.name}</h3>
                    <button className="text-gray-200 hover:text-red-500 transition-colors"><Trash2 size={16}/></button>
                  </div>
                  <div className="space-y-2">
                    {cat.subs.map((sub, i) => (
                      <div key={i} className="flex items-center justify-between bg-gray-50 px-4 py-2 rounded-xl border border-gray-100 group hover:border-orange-200 transition-all">
                        <span className="text-xs font-bold text-gray-600 uppercase">{sub}</span>
                        <button onClick={() => removeSubCategory(cat.id, i)} className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all">
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                    <button onClick={() => addSubCategory(cat.id)} className="w-full mt-4 border-2 border-dashed border-gray-100 py-3 rounded-xl text-[9px] font-black uppercase text-gray-400 hover:border-orange-500 hover:text-orange-500 transition-all">
                      + Add Sub-Category
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 3. SIZES SECTION */}
          {activeSection === 'sizes' && (
            <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm">
              <div className="flex flex-wrap gap-4">
                {localOptions.sizes.map((size) => (
                  <div key={size} className="group relative">
                    <div className="w-20 h-20 bg-gray-900 text-white rounded-2xl flex items-center justify-center text-sm font-black shadow-lg transform group-hover:scale-105 transition-all">
                      {size}
                    </div>
                    <button 
                      onClick={() => setLocalOptions({...localOptions, sizes: localOptions.sizes.filter(s => s !== size)})}
                      className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-md"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
                <button 
                  onClick={() => {
                    const s = prompt("New Size (e.g. 3XL):");
                    if(s) setLocalOptions({...localOptions, sizes: [...localOptions.sizes, s]});
                  }}
                  className="w-20 h-20 border-2 border-dashed border-gray-200 rounded-2xl flex items-center justify-center text-gray-300 hover:border-black hover:text-black hover:bg-gray-50 transition-all"
                >
                  <Plus size={24} />
                </button>
              </div>
            </div>
          )}

          {/* 4. SEASONS SECTION */}
          {activeSection === 'seasons' && (
            <div className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {localOptions.seasons.map(season => (
                  <div key={season} className="p-4 bg-orange-50 rounded-2xl border border-orange-100 flex items-center justify-between group">
                    <span className="text-[10px] font-black uppercase tracking-widest text-orange-700">{season.replace('_', ' ')}</span>
                    <button className="text-orange-200 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"><X size={14}/></button>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}