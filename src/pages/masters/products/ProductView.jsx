import React from "react";
import { Eye, X, Image as ImageIcon, Tag, Box, Building2 } from "lucide-react";

const ProductView = ({ product, onClose }) => {
  if (!product) return null;

  const isProductActive = Boolean(product.status);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-8">
        {/* Modal Header */}
        <div className="bg-blue-600 px-6 py-4 flex justify-between items-center text-white">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Eye className="w-5 h-5" /> Product Details
          </h3>
          <button
            type="button"
            className="w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition font-bold cursor-pointer"
            onClick={onClose}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Image Preview & Name */}
          <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
            <div className="w-20 h-20 bg-slate-100 rounded-xl border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
              {product.image_url || product.image ? (
                <img
                  src={product.image_url || product.image}
                  alt={product.product_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ImageIcon className="w-8 h-8 text-slate-400" />
              )}
            </div>
            <div>
              <h4 className="text-lg font-bold text-slate-900">
                {product.product_name}
              </h4>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold mt-1.5 ${
                  isProductActive
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-rose-50 text-rose-700 border border-rose-200"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isProductActive ? "bg-emerald-500" : "bg-rose-500"
                  }`}
                />
                {isProductActive ? "Active" : "Inactive"}
              </span>
            </div>
          </div>

          {/* Grid Information */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            {/* Category */}
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
              <p className="text-xs text-slate-400 font-medium flex items-center gap-1.5 mb-1">
                <Tag className="w-3.5 h-3.5 text-blue-500" /> Category
              </p>
              <p className="font-semibold text-slate-800">
                {product.category_name || product.category?.name || "Uncategorized"}
              </p>
            </div>

            {/* Brand */}
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
              <p className="text-xs text-slate-400 font-medium flex items-center gap-1.5 mb-1">
                <Building2 className="w-3.5 h-3.5 text-purple-500" /> Brand
              </p>
              <p className="font-semibold text-slate-800">
                {product.brand_name || product.brand?.name || product.brand || "N/A"}
              </p>
            </div>

            {/* Unit */}
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 col-span-2">
              <p className="text-xs text-slate-400 font-medium flex items-center gap-1.5 mb-1">
                <Box className="w-3.5 h-3.5 text-amber-500" /> Unit
              </p>
              <p className="font-semibold text-slate-800">
                {product.unit_name || product.unit || "N/A"}
              </p>
            </div>
          </div>

          {/* Description */}
          <div>
            <p className="text-xs text-slate-400 font-medium mb-1">
              Description
            </p>
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-sm text-slate-700 leading-relaxed min-h-[70px]">
              {product.description || "No description provided."}
            </div>
          </div>

          {/* Close Button */}
          <div className="pt-2 text-right border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-sm rounded-xl transition cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductView;