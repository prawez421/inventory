import React, { useState, useEffect } from "react";
import { getProducts, deleteProduct } from "../../../api/Axios";
import { 
  Plus, 
  Package, 
  Edit3, 
  Trash2, 
  Search, 
  CheckCircle2, 
  XCircle,
  Layers,
  Eye,
  Image as ImageIcon,
  Boxes
} from "lucide-react";
import AddProduct from "./AddProductModal";
import EditProduct from "./EditProduct";
import ProductView from "./ProductView";

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [viewingProduct, setViewingProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    fetchProducts();
  }, []);

  const isProductActive = (product) => {
    return Boolean(product.status);
  };

  useEffect(() => {
    let result = [...products];

    // Search Filter
    if (searchTerm.trim() !== "") {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (p) =>
          p.product_name?.toLowerCase().includes(term) ||
          (p.category_name || p.category?.name)?.toLowerCase().includes(term) ||
          (p.brand_name || p.brand?.name)?.toLowerCase().includes(term) ||
          (p.unit_name || p.unit?.name)?.toLowerCase().includes(term)
      );
    }

    // Status Filter (All / Active / Inactive)
    if (statusFilter === "Active") {
      result = result.filter((p) => isProductActive(p));
    } else if (statusFilter === "Inactive") {
      result = result.filter((p) => !isProductActive(p));
    }

    setFilteredProducts(result);
  }, [searchTerm, statusFilter, products]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await getProducts();
      const productData = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setProducts(productData);
      setFilteredProducts(productData);
    } catch (err) {
      console.error("Fetch products error:", err);
      setProducts([]);
      setFilteredProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await deleteProduct(id);
        fetchProducts();
      } catch (err) {
        alert("Failed to delete the product. Please try again.");
      }
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
  };

  const handleView = (product) => {
    setViewingProduct(product);
  };

  const handleAddNew = () => {
    setShowAddForm(true);
  };

  const handleSuccess = () => {
    setShowAddForm(false);
    setEditingProduct(null);
    fetchProducts();
  };

  return (
    <div className="max-w-7xl mx-auto my-8 px-4 sm:px-6 lg:px-8 font-sans">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <span className="p-2.5 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-500/30">
              <Package className="w-6 h-6" />
            </span>
            Product Management
          </h1>
          <p className="text-sm text-slate-500 mt-1.5 ml-0.5">
            Manage your store items, stock quantities, categories, and active status.
          </p>
        </div>

        <button
          onClick={handleAddNew}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-semibold rounded-xl text-sm transition-all duration-200 shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30 cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Stats Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        {/* Total Items */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Products</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{products.length}</p>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        {/* Active Items */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Status</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">
              {products.filter((p) => isProductActive(p)).length}
            </p>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        {/* Inactive Items */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Inactive Status</p>
            <p className="text-2xl font-bold text-rose-600 mt-1">
              {products.filter((p) => !isProductActive(p)).length}
            </p>
          </div>
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
            <XCircle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* ADD PRODUCT MODAL */}
      {showAddForm && (
        <AddProduct
          onSuccess={handleSuccess}
          onClose={() => setShowAddForm(false)}
        />
      )}

      {/* EDIT PRODUCT MODAL */}
      {editingProduct && (
        <EditProduct
          product={editingProduct}
          onSuccess={handleSuccess}
          onClose={() => setEditingProduct(null)}
        />
      )}

      {/* VIEW PRODUCT DETAIL MODAL */}
      {viewingProduct && (
        <ProductView
          product={viewingProduct}
          onClose={() => setViewingProduct(null)}
        />
      )}

      {/* Table Card Container */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
        {/* Controls Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto flex-1">
            {/* Search Input */}
            <div className="relative w-full sm:max-w-xs">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search name, category, brand..."
                className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Status Filter */}
            <div className="relative w-full sm:w-auto">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full sm:w-auto px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition cursor-pointer"
              >
                <option value="All">All Status</option>
                <option value="Active">Active Products</option>
                <option value="Inactive">Inactive Products</option>
              </select>
            </div>
          </div>

          <span className="text-xs text-slate-500 font-medium self-end sm:self-center whitespace-nowrap">
            Showing {filteredProducts.length} entries
          </span>
        </div>

        {loading ? (
          <div className="flex flex-col justify-center items-center py-16">
            <div className="animate-spin rounded-full h-9 w-9 border-3 border-blue-600 border-t-transparent"></div>
            <span className="mt-3 text-sm text-slate-500 font-medium">
              Loading products...
            </span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600 border-collapse">
              <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-semibold text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-4">Image</th>
                  <th className="px-5 py-4">Product Name</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Brand</th>
                  <th className="px-5 py-4">Unit</th>
                  <th className="px-5 py-4 text-center">Available Stock</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredProducts.length > 0 ? (
                  filteredProducts.map((item) => {
                    const active = isProductActive(item);
                    const stock = parseFloat(item.quantity || 0);
                    const unitName = item.unit_name || item.unit?.name || (typeof item.unit === "string" ? item.unit : "Pcs");

                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-blue-50/30 transition-colors duration-150"
                      >
                        {/* Image Thumbnail */}
                        <td className="px-5 py-3.5">
                          <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                            {item.image_url || item.image ? (
                              <img
                                src={item.image_url || item.image}
                                alt={item.product_name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <ImageIcon className="w-5 h-5 text-slate-400" />
                            )}
                          </div>
                        </td>

                        {/* Product Name */}
                        <td className="px-5 py-3.5 font-semibold text-slate-800">
                          {item.product_name}
                        </td>

                        {/* Category Name */}
                        <td className="px-5 py-3.5">
                          <span className="inline-flex items-center px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded-md">
                            {item.category_name || item.category?.name || "Uncategorized"}
                          </span>
                        </td>

                        {/* Brand Name */}
                        <td className="px-5 py-3.5 text-slate-700 font-medium">
                          {item.brand_name || item.brand?.name || (typeof item.brand === "string" ? item.brand : "-")}
                        </td>

                        {/* Unit Name */}
                        <td className="px-5 py-3.5 text-slate-700 font-medium">
                          {unitName}
                        </td>

                        {/* Available Stock Quantity */}
                        <td className="px-5 py-3.5 text-center whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                              stock > 10
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : stock > 0
                                ? "bg-amber-50 text-amber-700 border-amber-200"
                                : "bg-rose-50 text-rose-700 border-rose-200"
                            }`}
                          >
                            <Boxes className="w-3.5 h-3.5" />
                            {stock > 0 ? `${stock} ${unitName}` : "Out of Stock"}
                          </span>
                        </td>

                        {/* Status Badge */}
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                              active
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                : "bg-rose-50 text-rose-700 border border-rose-100"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                active ? "bg-emerald-500" : "bg-rose-500"
                              }`}
                            ></span>
                            {active ? "Active" : "Inactive"}
                          </span>
                        </td>

                        {/* Action Buttons */}
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-center gap-2">
                            {/* View Icon Button */}
                            <button
                              title="View Details"
                              className="p-1.5 hover:bg-blue-50 text-blue-600 hover:text-blue-700 rounded-lg transition border border-transparent hover:border-blue-200 cursor-pointer"
                              onClick={() => handleView(item)}
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {/* Edit Button */}
                            <button
                              title="Edit Product"
                              className="p-1.5 hover:bg-amber-50 text-amber-600 hover:text-amber-700 rounded-lg transition border border-transparent hover:border-amber-200 cursor-pointer"
                              onClick={() => handleEdit(item)}
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>

                            {/* Delete Button */}
                            <button
                              title="Delete Product"
                              className="p-1.5 hover:bg-rose-50 text-rose-600 hover:text-rose-700 rounded-lg transition border border-transparent hover:border-rose-200 cursor-pointer"
                              onClick={() => handleDelete(item.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="8" className="px-4 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <Package className="w-10 h-10 text-slate-300 mb-2" />
                        <p className="text-slate-500 font-medium text-sm">
                          No products found.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductList;