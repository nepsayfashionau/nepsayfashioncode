import React, { useState, useEffect } from "react";
import { db, storage } from "../../../backend/Firebase";
import { collection, addDoc, updateDoc, doc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import {
  Package, Tag, Layers, Wind, ImageIcon,
  CheckCircle2, Loader2, X, AlertCircle, Globe
} from "lucide-react";
import { useProductData } from "./ProductDataCenter"; // Import your brain

export default function ProductForm({ existingProduct, onCancel }) {
  // 1. Pull dynamic data from Context
  const { attributes, convertToNPR, config } = useProductData();

  const [loading, setLoading] = useState(false);
  const [imageFiles, setImageFiles] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    productSlug: "",
    brandName: "Nepsay_fashion",
    description: "",
    category: "",
    subCategory: "",
    price: "",
    discountPrice: "",
    stockCount: "",
    lowStockThreshold: 10,
    colors: "",
    currency: "AUD", // Fixed to AUD as per your new architecture
    seasons: [],
    sizes: [],
    material: "",
    fitType: "Regular", // Default value
    keywords: "", // Will be stored as a string or converted to array
    isNew: true,
    isFeatured: false,
    isActive: true,
  });

  useEffect(() => {
    if (existingProduct) {
      setFormData({
        ...existingProduct,
        colors: existingProduct.colors?.join(", ") || "",
        // Convert Array to String for the input field
        keywords: Array.isArray(existingProduct.keywords)
          ? existingProduct.keywords.join(", ")
          : (existingProduct.keywords || "")
      });
    }
  }, [existingProduct]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const toggleArrayItem = (item, field) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(item)
        ? prev[field].filter(i => i !== item)
        : [...prev[field], item]
    }));
  };

  const uploadImages = async (productId) => {
    const urls = [];
    for (const file of imageFiles) {
      const storageRef = ref(storage, `products/${productId}/${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      urls.push(url);
    }
    return urls;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const slug = formData.productSlug || formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    // Safety check for Colors
    const colorArray = typeof formData.colors === 'string'
      ? formData.colors.split(',').map(c => c.trim()).filter(c => c !== "")
      : formData.colors;

    // Safety check for Keywords - FIXES YOUR ERROR
    const keywordsArray = typeof formData.keywords === 'string'
      ? formData.keywords.split(',').map(k => k.trim().toLowerCase()).filter(k => k !== "")
      : formData.keywords;

    const count = Number(formData.stockCount);
    const threshold = Number(formData.lowStockThreshold);
    let status = "in_stock";
    if (count <= 0) status = "out_of_stock";
    else if (count <= threshold) status = "low_stock";

    const finalData = {
      ...formData,
      productSlug: slug,
      colors: colorArray,
      keywords: keywordsArray,
      price: Number(formData.price),
      discountPrice: Number(formData.discountPrice) || 0,
      stockCount: count,
      lowStockThreshold: threshold,
      stockStatus: status,
      updatedAt: serverTimestamp(),
      exchangeRateAtTimeOfEntry: config.nprExchangeRate // Helpful for future accounting
    };

    try {
      if (existingProduct) {
        await updateDoc(doc(db, "products", existingProduct.id), finalData);
      } else {
        finalData.createdAt = serverTimestamp();
        const docRef = await addDoc(collection(db, "products"), finalData);

        if (imageFiles.length > 0) {
          const imageUrls = await uploadImages(docRef.id);
          await updateDoc(docRef, {
            images: imageUrls,
            thumbnail: imageUrls[0]
          });
        }
      }
      onCancel();
    } catch (error) {
      console.error("Firestore Error:", error);
      alert("Error saving product.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto pb-20 px-4">
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* LEFT: Main Details */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
              <header className="flex items-center gap-2 text-orange-600 font-black uppercase tracking-widest text-[10px]">
                <Package size={14} /> Product Identity
              </header>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-gray-400 ml-1">Product Name</label>
                  <input name="name" value={formData.name} onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-gray-100 focus:border-orange-500 outline-none" placeholder="Vintage Hoodie" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-gray-400 ml-1">Custom Slug</label>
                  <input name="productSlug" value={formData.productSlug} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-gray-100 focus:border-orange-500 outline-none" placeholder="auto-generated" />
                </div>
              </div>
              <textarea name="description" value={formData.description} onChange={handleChange} rows="4" className="w-full px-4 py-3 rounded-xl border border-gray-100 focus:border-orange-500 outline-none" placeholder="Product story..." />
            </div>

            {/* Classification (Using Dynamic Attributes) */}
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
              <header className="flex items-center gap-2 text-blue-600 font-black uppercase tracking-widest text-[10px]">
                <Layers size={14} /> Classification
              </header>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <select name="category" value={formData.category} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-white capitalize">
                  <option value="">Select Category</option>
                  {attributes?.categories?.list?.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
                <select name="subCategory" value={formData.subCategory} onChange={handleChange} disabled={!formData.category} className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-white">
                  <option value="">Select Sub-Category</option>
                  {attributes?.categories?.list?.find(c => c.id === formData.category)?.subs?.map(sub => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase text-gray-400">Available Sizes</label>
                  <div className="flex flex-wrap gap-2">
                    {attributes?.sizes?.list?.map(sz => (
                      <button key={sz} type="button" onClick={() => toggleArrayItem(sz, 'sizes')} className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all ${formData.sizes.includes(sz) ? 'bg-black text-white border-black' : 'border-gray-100 text-gray-400 hover:border-gray-300'}`}>{sz}</button>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase text-gray-400">Suitable Seasons</label>
                  <div className="flex flex-wrap gap-2">
                    {attributes?.seasons?.list?.map(sn => (
                      <button key={sn} type="button" onClick={() => toggleArrayItem(sn, 'seasons')} className={`px-3 py-2 rounded-lg text-[10px] font-bold border uppercase transition-all ${formData.seasons.includes(sn) ? 'bg-orange-600 text-white border-orange-600' : 'border-gray-100 text-gray-400'}`}>{sn.replace('_', ' ')}</button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
              <header className="flex items-center gap-2 text-purple-600 font-black uppercase tracking-widest text-[10px]">
                <ImageIcon size={14} /> Visual Media
              </header>
              <label className="border-2 border-dashed border-gray-100 rounded-[1.5rem] p-12 flex flex-col items-center justify-center cursor-pointer hover:border-purple-300 transition-colors">
                <input type="file" multiple accept="image/*" className="hidden" onChange={(e) => setImageFiles(Array.from(e.target.files))} />
                <ImageIcon className="text-gray-200 mb-2" size={32} />
                <span className="text-xs font-bold text-gray-400">{imageFiles.length > 0 ? `${imageFiles.length} files selected` : "Upload high-res product photos"}</span>
              </label>
            </div>
          </div>

          {/* RIGHT SIDEBAR: Pricing with Conversion Preview */}
          <div className="space-y-6">
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
              <header className="flex items-center gap-2 text-green-600 font-black uppercase tracking-widest text-[10px]">
                <Tag size={14} /> Pricing (AUD)
              </header>
              <div className="space-y-4">
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-black text-gray-400 border-r pr-3">AUD $</span>
                  <input type="number" name="price" value={formData.price} onChange={handleChange} placeholder="0.00" className="w-full pl-16 pr-4 py-3 rounded-xl border border-gray-100 font-bold" />
                </div>

                {/* Real-time NPR Preview */}
                {formData.price && (
                  <div className="flex items-center gap-2 px-3 py-2 bg-orange-50 rounded-xl border border-orange-100">
                    <Globe size={12} className="text-orange-600" />
                    <span className="text-[10px] font-black text-orange-700 uppercase">
                      Approx: रु {convertToNPR(formData.price).toLocaleString()} NPR
                    </span>
                  </div>
                )}

                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-black text-green-600 border-r pr-3">AUD $</span>
                  <input type="number" name="discountPrice" value={formData.discountPrice} onChange={handleChange} placeholder="Discount (Optional)" className="w-full pl-16 pr-4 py-3 rounded-xl border border-gray-100 bg-green-50 text-green-700 font-bold" />
                </div>

                <div className="pt-4 border-t border-gray-50 flex gap-4">
                  <div className="flex-1">
                    <label className="text-[9px] font-black text-gray-400 uppercase">Stock Count</label>
                    <input type="number" name="stockCount" value={formData.stockCount} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-gray-100 mt-1" />
                  </div>
                  <div className="flex-1">
                    <label className="text-[9px] font-black text-gray-400 uppercase">Low Alert</label>
                    <input type="number" name="lowStockThreshold" value={formData.lowStockThreshold} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-gray-100 mt-1" />
                  </div>
                </div>
                <input type="text" name="colors" value={formData.colors} onChange={handleChange} placeholder="Colors (e.g. Red, Black)" className="w-full px-4 py-3 rounded-xl border border-gray-100" />
              </div>
            </div>

            {/* --- ADDITIONAL INFO SECTION --- */}
            <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
              <header className="flex items-center gap-2 text-indigo-600 font-black uppercase tracking-widest text-[10px]">
                <Tag size={14} /> Additional Info
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Material Input */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-gray-400 ml-1">Material / Fabric</label>
                  <input
                    name="material"
                    value={formData.material}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-100 focus:border-indigo-500 outline-none transition-all"
                    placeholder="e.g. 100% Organic Cotton"
                  />
                </div>

                {/* Fit Type Dropdown */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-gray-400 ml-1">Fit Type</label>
                  <select
                    name="fitType"
                    value={formData.fitType}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-100 bg-white focus:border-indigo-500 outline-none appearance-none cursor-pointer"
                  >
                    <option value="Regular">Regular Fit</option>
                    <option value="Slim">Slim Fit</option>
                    <option value="Oversized">Oversized</option>
                    <option value="Relaxed">Relaxed</option>
                    <option value="Athletic">Athletic</option>
                  </select>
                </div>

                {/* Keywords / Tags */}
                <div className="md:col-span-2 space-y-1">
                  <label className="text-[10px] font-bold uppercase text-gray-400 ml-1">Search Keywords (Comma Separated)</label>
                  <div className="relative">
                    <input
                      name="keywords"
                      value={formData.keywords}
                      onChange={handleChange}
                      className="w-full px-4 py-3 rounded-xl border border-gray-100 focus:border-indigo-500 outline-none"
                      placeholder="vintage, streetwear, winter, essentials"
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[9px] font-black text-indigo-300 uppercase">
                      SEO Power
                    </div>
                  </div>
                  <p className="text-[9px] text-gray-300 ml-1 italic">Used for internal search and AI recommendations</p>
                </div>
              </div>
            </div>

            <div className="bg-black p-8 rounded-[2.5rem] text-white space-y-6 shadow-xl shadow-gray-200">
              <header className="flex items-center gap-2 text-orange-400 font-black uppercase tracking-widest text-[10px]">
                <Wind size={14} /> Listing Logic
              </header>
              <div className="space-y-4">
                {['isNew', 'isFeatured', 'isActive'].map(flag => (
                  <label key={flag} className="flex items-center justify-between cursor-pointer">
                    <span className="text-xs font-bold uppercase tracking-widest">{flag.replace('is', '')}</span>
                    <input type="checkbox" name={flag} checked={formData[flag]} onChange={handleChange} className="w-5 h-5 accent-orange-500" />
                  </label>
                ))}
              </div>
              <button type="submit" disabled={loading} className="w-full bg-orange-600 hover:bg-orange-500 py-4 rounded-2xl font-black uppercase text-xs tracking-[0.2em] transition-all flex items-center justify-center gap-2 disabled:bg-gray-800">
                {loading ? <Loader2 className="animate-spin" size={16} /> : <CheckCircle2 size={16} />}
                {loading ? "Syncing Cloud..." : existingProduct ? "Update Product" : "Publish Product"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}