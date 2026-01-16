import React from 'react';
import { AlertTriangle, CheckCircle2, EyeOff, Package, Zap } from 'lucide-react';

/**
 * @param {number} stock - The numerical count
 * @param {string} stockStatus - 'in_stock', 'low_stock', or 'out_of_stock'
 * @param {boolean} isActive - Whether the product is live on the store
 */
export default function ProductStatus({ stock, stockStatus, isActive }) {
  
  // 1. Inventory Logic based on the Enum we calculate in ProductForm
  const getStockUI = () => {
    switch (stockStatus) {
      case 'out_of_stock':
        return {
          label: "Sold Out",
          styles: "bg-red-50 text-red-600 border-red-100",
          icon: <Package size={12} />
        };
      case 'low_stock':
        return {
          label: `${stock} Low Stock`,
          styles: "bg-orange-50 text-orange-600 border-orange-100",
          icon: <AlertTriangle size={12} />
        };
      default: // in_stock
        return {
          label: `${stock} Available`,
          styles: "bg-green-50 text-green-600 border-green-100",
          icon: <CheckCircle2 size={12} />
        };
    }
  };

  const inventory = getStockUI();

  return (
    <div className="flex flex-col gap-2">
      {/* Inventory Badge */}
      <div className={`flex items-center self-start gap-1.5 px-3 py-1 rounded-lg border text-[9px] font-black uppercase tracking-widest ${inventory.styles}`}>
        {inventory.icon}
        {inventory.label}
      </div>

      {/* Store Visibility Badge */}
      {isActive ? (
        <div className="flex items-center self-start gap-1.5 px-3 py-1 rounded-lg border border-blue-100 bg-blue-50 text-blue-600 text-[9px] font-black uppercase tracking-widest">
          <Zap size={12} fill="currentColor" />
          Live on Store
        </div>
      ) : (
        <div className="flex items-center self-start gap-1.5 px-3 py-1 rounded-lg border border-gray-200 bg-gray-100 text-gray-400 text-[9px] font-black uppercase tracking-widest">
          <EyeOff size={12} />
          Draft Mode
        </div>
      )}
    </div>
  );
}