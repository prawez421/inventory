import React, { useState, useEffect } from "react";
import { Upload, Image as ImageIcon, Check, X } from "lucide-react";
import { createProduct, getCategories, getBrands, getUnits } from "../../../api/Axios";

const AddProduct = ({ onClose, onSuccess }) => {
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [units, setUnits] = useState([]);

  const [formData, setFormData] = useState({
    product_name: "",
    category_id: "",
    brand_id: "",
    unit_id: "",
    description: "",
    status: true,
    image: null,
  });

  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState({});

  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [savedProductData, setSavedProductData] = useState(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const [categoriesRes, brandsRes, unitsRes] = await Promise.all([
        getCategories(),
        getBrands(),
        getUnits(),
      ]);

      const categoryList = Array.isArray(categoriesRes.data)
        ? categoriesRes.data
        : categoriesRes.data?.data || [];
      setCategories(categoryList);

      const brandList = Array.isArray(brandsRes.data)
        ? brandsRes.data
        : brandsRes.data?.data || [];
      setBrands(brandList);

      const unitList = Array.isArray(unitsRes.data)
        ? unitsRes.data
        : unitsRes.data?.data || [];
      setUnits(unitList);
    } catch (err) {
      console.error("Data fetch karne me error aaya:", err);
      setCategories([]);
      setBrands([]);
      setUnits([]);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({ ...prev, image: file }));
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleClose = () => {
    if (typeof onClose === "function") {
      onClose();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setValidationErrors({});

    const payload = new FormData();

    // Append text & select fields EXCEPT image
    Object.keys(formData).forEach((key) => {
      if (key !== "image" && formData[key] !== null && formData[key] !== undefined) {
        payload.append(key, formData[key]);
      }
    });

    // Append image only if it's a valid File object
    if (formData.image instanceof File) {
      payload.append("image", formData.image);
    }

    try {
      const res = await createProduct(payload);
      setSavedProductData(res.data);
      setShowSuccessPopup(true);
    } catch (err) {
      if (err.response && err.response.status === 422) {
        setValidationErrors(err.response.data.errors || {});
      } else {
        setError(
          err.response?.data?.message || "Product add karne me error aaya!"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePopupConfirm = () => {
    setShowSuccessPopup(false);
    if (typeof onSuccess === "function") {
      onSuccess(savedProductData);
    }
    handleClose();
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
        <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200 my-8">
          <div className="bg-blue-600 px-6 py-4 flex justify-between items-center text-white">
            <h3 className="text-lg font-semibold">Add New Product</h3>
            <button
              type="button"
              className="w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition text-lg font-bold cursor-pointer"
              onClick={handleClose}
            >
              ✕
            </button>
          </div>

          <div className="p-6 max-h-[80vh] overflow-y-auto">
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-3.5 mb-5 rounded text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Product Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Product Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="product_name"
                  className={`w-full px-3.5 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 transition ${
                    validationErrors.product_name
                      ? "border-red-500 focus:ring-red-200"
                      : "border-gray-300 focus:ring-blue-500 focus:border-transparent"
                  }`}
                  value={formData.product_name}
                  onChange={handleChange}
                  placeholder="Enter product name"
                  required
                />
                {validationErrors.product_name && (
                  <p className="mt-1 text-xs text-red-600">
                    {validationErrors.product_name[0]}
                  </p>
                )}
              </div>

              {/* Category & Brand Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Category ID Dropdown */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="category_id"
                    required
                    className={`w-full px-3.5 py-2 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 transition ${
                      validationErrors.category_id
                        ? "border-red-500 focus:ring-red-200"
                        : "border-gray-300 focus:ring-blue-500 focus:border-transparent"
                    }`}
                    value={formData.category_id}
                    onChange={handleChange}
                  >
                    <option value="">Select Category</option>
                    {Array.isArray(categories) &&
                      categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                  </select>
                  {validationErrors.category_id && (
                    <p className="mt-1 text-xs text-red-600">
                      {validationErrors.category_id[0]}
                    </p>
                  )}
                </div>

                {/* Brand ID Dropdown */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Brand
                  </label>
                  <select
                    name="brand_id"
                    className={`w-full px-3.5 py-2 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 transition ${
                      validationErrors.brand_id
                        ? "border-red-500 focus:ring-red-200"
                        : "border-gray-300 focus:ring-blue-500 focus:border-transparent"
                    }`}
                    value={formData.brand_id}
                    onChange={handleChange}
                  >
                    <option value="">Select Brand</option>
                    {Array.isArray(brands) &&
                      brands.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                  </select>
                  {validationErrors.brand_id && (
                    <p className="mt-1 text-xs text-red-600">
                      {validationErrors.brand_id[0]}
                    </p>
                  )}
                </div>
              </div>

              {/* Unit ID Dropdown */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Unit <span className="text-red-500">*</span>
                </label>
                <select
                  name="unit_id"
                  required
                  className={`w-full px-3.5 py-2 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 transition ${
                    validationErrors.unit_id
                      ? "border-red-500 focus:ring-red-200"
                      : "border-gray-300 focus:ring-blue-500 focus:border-transparent"
                  }`}
                  value={formData.unit_id}
                  onChange={handleChange}
                >
                  <option value="">Select Unit</option>
                  {Array.isArray(units) &&
                    units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name || u.unit_name}
                      </option>
                    ))}
                </select>
                {validationErrors.unit_id && (
                  <p className="mt-1 text-xs text-red-600">
                    {validationErrors.unit_id[0]}
                  </p>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  name="description"
                  rows="3"
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter product description or specifications..."
                ></textarea>
              </div>

              {/* Product Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Product Image
                </label>
                <div className="flex items-center gap-4">
                  <div className="relative w-16 h-16 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50 overflow-hidden shrink-0">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-gray-400" />
                    )}
                  </div>
                  <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition">
                    <Upload className="w-4 h-4" />
                    Upload Image
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Status Switch */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Product Availability Status
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, status: true })}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                      formData.status
                        ? "bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-500/20 shadow-sm"
                        : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          formData.status ? "bg-emerald-500" : "bg-gray-300"
                        }`}
                      />
                      <div className="text-left">
                        <p className="text-xs font-semibold">Active</p>
                        <p className="text-[11px] opacity-75">Visible in catalog</p>
                      </div>
                    </div>
                    {formData.status && (
                      <Check className="w-4 h-4 text-emerald-600" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, status: false })}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                      !formData.status
                        ? "bg-rose-50 border-rose-500 text-rose-900 ring-2 ring-rose-500/20 shadow-sm"
                        : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          !formData.status ? "bg-rose-500" : "bg-gray-300"
                        }`}
                      />
                      <div className="text-left">
                        <p className="text-xs font-semibold">Inactive</p>
                        <p className="text-[11px] opacity-75">Hidden from catalog</p>
                      </div>
                    </div>
                    {!formData.status && (
                      <X className="w-4 h-4 text-rose-600" />
                    )}
                  </button>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  className="px-5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium text-sm rounded-lg transition cursor-pointer"
                  onClick={handleClose}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg shadow-sm transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {loading ? "Saving..." : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {showSuccessPopup && (
        <div className="fixed top-6 right-6 z-[100] max-w-sm w-full animate-in slide-in-from-top-5 duration-300">
          <div className="bg-white border border-emerald-100 rounded-xl shadow-2xl p-4 flex items-start gap-4">
            <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center shrink-0 font-bold text-lg">
              ✓
            </div>
            <div className="flex-1 pt-0.5">
              <h4 className="text-base font-bold text-gray-800">Success!</h4>
              <p className="text-xs text-gray-600 mt-0.5">
                Product successfully add ho gaya hai.
              </p>
              <button
                type="button"
                onClick={handlePopupConfirm}
                className="mt-3 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition cursor-pointer"
              >
                OK / Continue
              </button>
            </div>
            <button
              type="button"
              onClick={handlePopupConfirm}
              className="text-gray-400 hover:text-gray-600 text-sm font-bold cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default AddProduct;