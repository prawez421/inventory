import React from "react";
import { X, Package, CheckCircle2, XCircle, Tag, Layers, Scale, Image as ImageIcon } from "lucide-react";

const ProductView = ({ product, onClose }) => {
  if (!product) return null;

  const isActive = Boolean(product.status);
  const categoryName = product.category_name || product.category?.name || "Uncategorized";
  const brandName = product.brand_name || product.brand?.name || (typeof product.brand === "string" ? product.brand : "-");
  const unitName = product.unit_name || product.unit?.name || (typeof product.unit === "string" ? product.unit : "Pcs");
  const imageUrl = product.image_url || product.image;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 w-full max-w-lg overflow-hidden relative">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <span className="p-2 bg-blue-50 text-blue-600 rounded-lg">
              <Package className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-slate-800">Product Details</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Image & Main Info */}
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="w-24 h-24 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={product.product_name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ImageIcon className="w-8 h-8 text-slate-400" />
              )}
            </div>
            
            <div className="text-center sm:text-left space-y-1 flex-1">
              <h3 className="text-xl font-bold text-slate-900">
                {product.product_name || "Unnamed Product"}
              </h3>
              <div>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    isActive
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                      : "bg-rose-50 text-rose-700 border border-rose-100"
                  }`}
                >
                  {isActive ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                  {isActive ? "Active" : "Inactive"}
                </span>
              </div>
            </div>
          </div>

          {/* Key-Value Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50/80 p-4 rounded-xl border border-slate-100">
            {/* Category */}
            <div className="flex items-start gap-3">
              <span className="p-2 bg-white rounded-lg border border-slate-200 text-slate-500 shadow-xs">
                <Layers className="w-4 h-4" />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-400 uppercase">Category</p>
                <p className="text-sm font-semibold text-slate-700">{categoryName}</p>
              </div>
            </div>

            {/* Brand */}
            <div className="flex items-start gap-3">
              <span className="p-2 bg-white rounded-lg border border-slate-200 text-slate-500 shadow-xs">
                <Tag className="w-4 h-4" />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-400 uppercase">Brand</p>
                <p className="text-sm font-semibold text-slate-700">{brandName}</p>
              </div>
            </div>

            {/* Unit */}
            <div className="flex items-start gap-3">
              <span className="p-2 bg-white rounded-lg border border-slate-200 text-slate-500 shadow-xs">
                <Scale className="w-4 h-4" />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-400 uppercase">Unit</p>
                <p className="text-sm font-semibold text-slate-700">{unitName}</p>
              </div>
            </div>
          </div>

          {/* Description (If available) */}
          {product.description && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-400 uppercase">Description</p>
              <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100 leading-relaxed">
                {product.description}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-sm font-semibold rounded-xl transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductView;