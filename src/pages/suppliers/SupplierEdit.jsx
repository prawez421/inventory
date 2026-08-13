import React, { useState, useEffect } from "react";
import {
  Edit3,
  Building,
  FileText,
  Phone,
  Mail,
  MapPin,
  Save,
  X,
  Loader2,
  Barcode,
  Notebook,
} from "lucide-react";
import toast from "react-hot-toast";
import { updateSupplier } from "../../api/Axios";

const locationData = {
  Jharkhand: [
    "Ranchi", "Bokaro", "Chatra", "Deoghar", "Dhanbad", "Dumka", "East Singhbhum",
    "Garhwa", "Giridih", "Godda", "Gumla", "Hazaribagh", "Jamtara", "Khunti",
    "Koderma", "Latehar", "Lohardaga", "Pakur", "Palamu", "Ramgarh", "Sahibganj",
    "Seraikela Kharsawan", "Simdega", "West Singhbhum"
  ],
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Kurnool"],
  "Arunachal Pradesh": ["Itanagar", "Tawang", "Ziro"],
  Assam: ["Guwahati", "Silchar", "Dibrugarh", "Jorhat"],
  Bihar: ["Patna", "Gaya", "Muzaffarpur", "Bhagalpur", "Darbhanga", "Purnia"],
  Chhattisgarh: ["Raipur", "Bhilai", "Bilaspur", "Korba"],
  Goa: ["North Goa", "South Goa"],
  Gujarat: ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar"],
  Haryana: ["Gurugram", "Faridabad", "Ambala", "Karnal", "Panipat"],
  "Himachal Pradesh": ["Shimla", "Kangra", "Mandi", "Solan"],
  Karnataka: ["Bengaluru Urban", "Mysuru", "Mangaluru", "Hubballi"],
  Kerala: ["Thiruvananthapuram", "Ernakulam", "Kozhikode", "Thrissur"],
  "Madhya Pradesh": ["Bhopal", "Indore", "Gwalior", "Jabalpur", "Ujjain"],
  Maharashtra: ["Mumbai City", "Pune", "Nagpur", "Thane", "Nashik"],
  Manipur: ["Imphal East", "Imphal West", "Churachandpur"],
  Meghalaya: ["East Khasi Hills", "West Garo Hills"],
  Mizoram: ["Aizawl", "Lunglei"],
  Nagaland: ["Kohima", "Dimapur"],
  Odisha: ["Khurda (Bhubaneswar)", "Cuttack", "Ganjam", "Sundargarh"],
  Punjab: ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Mohali"],
  Rajasthan: ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Bikaner"],
  Sikkim: ["Gangtok", "Namchi"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli"],
  Telangana: ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar"],
  Tripura: ["West Tripura (Agartala)", "Gomati"],
  "Uttar Pradesh": ["Varanasi", "Lucknow", "Gautam Buddha Nagar (Noida)", "Kanpur Nagar", "Agra"],
  Uttarakhand: ["Dehradun", "Haridwar", "Nainital"],
  "West Bengal": ["Kolkata", "Paschim Bardhaman", "Howrah", "North 24 Parganas"],
};

export default function SupplierEdit({ isOpen, onClose, supplierData, onUpdateSuccess }) {
  const [formData, setFormData] = useState({
    id: "",
    supplier_name: "",
    company_name: "",
    supplier_code: "",
    phone: "",
    email: "",
    gst_number: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    status: "Active",
    notes: "",
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (supplierData) {
      setFormData({
        id: supplierData.id || "",
        supplier_name: supplierData.supplier_name || "",
        company_name: supplierData.company_name || "",
        supplier_code: supplierData.supplier_code || supplierData.code || "",
        phone: supplierData.phone || supplierData.mobile || "",
        email: supplierData.email || "",
        gst_number: supplierData.gst_number || supplierData.gst || "",
        address: supplierData.address || "",
        city: supplierData.city || supplierData.district || "",
        state: supplierData.state || "",
        pincode: supplierData.pincode || "",
        status: supplierData.status || "Active",
        notes: supplierData.notes || "",
      });
    }
  }, [supplierData]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "state") {
      setFormData({
        ...formData,
        state: value,
        city: "",
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.supplier_name.trim()) {
      toast.error("Please enter supplier name!");
      return;
    }
    if (!formData.phone.trim()) {
      toast.error("Please enter phone number!");
      return;
    }

    try {
      setLoading(true);
      const res = await updateSupplier(formData.id, formData);
      toast.success(res.data?.message || "Supplier updated successfully! ✏️");

      if (onUpdateSuccess) onUpdateSuccess(res.data?.data || formData);
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update supplier!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-center items-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 w-full max-w-4xl p-6 relative animate-in fade-in zoom-in-95 duration-200 my-8">
        <div className="flex items-center justify-between pb-3 mb-6 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Edit3 className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-bold text-gray-800">Edit Supplier Details</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Supplier Name */}
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1">
              <Building className="w-3.5 h-3.5" /> Supplier Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="supplier_name"
              value={formData.supplier_name}
              required
              placeholder="Enter supplier name"
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Company Name */}
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1">
              <Building className="w-3.5 h-3.5" /> Company Name
            </label>
            <input
              type="text"
              name="company_name"
              value={formData.company_name}
              placeholder="Enter company name"
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Supplier Code */}
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1">
              <Barcode className="w-3.5 h-3.5" /> Supplier Code
            </label>
            <input
              type="text"
              name="supplier_code"
              value={formData.supplier_code}
              placeholder="Enter supplier code"
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1">
              <Phone className="w-3.5 h-3.5" /> Phone <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              required
              placeholder="Enter phone number"
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Email */}
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1">
              <Mail className="w-3.5 h-3.5" /> Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              placeholder="Enter email address"
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* GST Number */}
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5" /> GST Number
            </label>
            <input
              type="text"
              name="gst_number"
              value={formData.gst_number}
              placeholder="Enter GST number"
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Address */}
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> Address
            </label>
            <input
              type="text"
              name="address"
              value={formData.address}
              placeholder="Enter shop/street address"
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* State */}
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> State
            </label>
            <select
              name="state"
              value={formData.state}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm outline-none focus:border-blue-500 bg-white"
            >
              <option value="">Select state</option>
              {Object.keys(locationData).sort().map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* City */}
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> City
            </label>
            <select
              name="city"
              value={formData.city}
              onChange={handleChange}
              disabled={!formData.state}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm outline-none focus:border-blue-500 bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
            >
              <option value="">
                {formData.state ? "Select city" : "Select state first"}
              </option>
              {formData.state &&
                (locationData[formData.state] || []).map((ct) => (
                  <option key={ct} value={ct}>
                    {ct}
                  </option>
                ))}
            </select>
          </div>

          {/* Pincode */}
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> Pincode
            </label>
            <input
              type="text"
              name="pincode"
              value={formData.pincode}
              placeholder="Enter pincode"
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Status */}
          <div>
            <label className="text-xs font-semibold text-gray-600 mb-1 block">Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm outline-none focus:border-blue-500 bg-white"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* Notes */}
          <div className="md:col-span-2">
            <label className="text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1">
              <Notebook className="w-3.5 h-3.5" /> Notes
            </label>
            <textarea
              name="notes"
              rows={3}
              value={formData.notes}
              placeholder="Enter additional details or notes"
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="md:col-span-2 mt-2 flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-5 py-2.5 cursor-pointer rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 cursor-pointer text-white font-medium py-2.5 px-6 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-sm text-sm disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Update Supplier
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}