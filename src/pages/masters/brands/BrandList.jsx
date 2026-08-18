import React, { useState, useEffect  } from 'react';
import { Tag, Plus, Search, Eye, Edit2, Trash2, Image, CheckCircle, XCircle } from 'lucide-react';
import { toast  } from 'react-toastify';

// Import API Methods & Modals
import { getBrands, deleteBrand } from '../../../api/Axios';
import AddBrand from './AddBrand';
import ViewBrand from './ViewBrand';
import EditBrand from './EditBrand';

const BrandList = () => {
  const [brands, setBrands] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedBrandId, setSelectedBrandId] = useState(null);

  // 1. Fetch Brands from Backend API
  const fetchBrands = async () => {
    try {
      setLoading(true);
      const response = await getBrands();
      // Laravel JSON Resource response: response.data.data
      setBrands(response?.data?.data || response?.data || []);
    } catch (error) {
      console.error('Error fetching brands:', error);
      toast.error('Failed to load brands from server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  // Handlers for Modals
  const handleOpenView = (id) => {
    setSelectedBrandId(id);
    setIsViewModalOpen(true);
  };

  const handleOpenEdit = (id) => {
    setSelectedBrandId(id);
    setIsEditModalOpen(true);
  };

  // 2. Handle Newly Added Brand
  const handleBrandAdded = (newBrandObj) => {
    setBrands((prevBrands) => [newBrandObj, ...prevBrands]);
  };

  // 3. Handle Updated Brand
  const handleBrandUpdated = (updatedBrandObj) => {
    setBrands((prevBrands) =>
      prevBrands.map((item) =>
        item.id === updatedBrandObj.id ? { ...item, ...updatedBrandObj } : item
      )
    );
  };

  // 4. Handle Delete Brand
  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        await deleteBrand(id);
        toast.success('Brand deleted successfully!');
        setBrands((prev) => prev.filter((brand) => brand.id !== id));
      } catch (error) {
        console.error('Error deleting brand:', error);
        toast.error('Failed to delete brand. Please try again!');
      }
    }
  };

  // Filter Brands based on Search Input
  const filteredBrands = brands.filter((brand) =>
    (brand?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 bg-slate-50 min-h-screen">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Tag className="w-6 h-6 text-blue-600" /> Brands List
          </h1>
          <p className="text-sm text-slate-500">Manage all hardware brands & manufacturers</p>
        </div>

        {/* Open Add Modal Button */}
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg flex items-center gap-2 transition w-fit cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add New Brand
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex items-center gap-3">
        <Search className="w-5 h-5 text-slate-400" />
        <input
          type="text"
          placeholder="Search brand by name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full text-sm outline-none bg-transparent"
        />
      </div>

      {/* Brands Table */}
      <div className="bg-white rounded-xl shadow border border-slate-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100 text-slate-700 text-xs font-semibold uppercase tracking-wider border-b">
              <th className="p-4">Logo</th>
              <th className="p-4">Brand Name</th>
              <th className="p-4">Description</th>
              <th className="p-4">Status</th>
              <th className="p-4">Created At</th>
              <th className="p-4">Updated At</th>
              <th className="p-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-sm">
            {loading ? (
              <tr>
                <td colSpan="7" className="text-center p-8 text-slate-500">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    Loading brands...
                  </div>
                </td>
              </tr>
            ) : filteredBrands.length > 0 ? (
              filteredBrands.map((brand) => (
                <tr key={brand.id} className="hover:bg-slate-50 transition">
                  <td className="p-4">
                    {brand.logo ? (
                      <img
                        src={brand.logo}
                        alt={brand.name}
                        className="w-10 h-10 object-cover rounded-lg border bg-white"
                      />
                    ) : (
                      <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                        <Image className="w-5 h-5" />
                      </div>
                    )}
                  </td>
                  <td className="p-4 font-semibold text-slate-800">{brand.name}</td>
                  <td className="p-4 text-slate-600 max-w-xs truncate">
                    {brand.description || '-'}
                  </td>
                  <td className="p-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                        brand.status === 'Active' || brand.status === 1 || brand.status === true
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {brand.status === 'Active' || brand.status === 1 || brand.status === true ? (
                        <><CheckCircle className="w-3.5 h-3.5" /> Active</>
                      ) : (
                        <><XCircle className="w-3.5 h-3.5" /> Inactive</>
                      )}
                    </span>
                  </td>
                  <td className="p-4 text-slate-500 text-xs">{brand.createdAt || brand.created_at || '-'}</td>
                  <td className="p-4 text-slate-500 text-xs">{brand.updatedAt || brand.updated_at || '-'}</td>
                  <td className="p-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenView(brand.id)}
                        className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-lg transition cursor-pointer"
                        title="View Brand"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenEdit(brand.id)}
                        className="p-1.5 hover:bg-slate-100 text-blue-600 rounded-lg transition cursor-pointer"
                        title="Edit Brand"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(brand.id, brand.name)}
                        className="p-1.5 hover:bg-slate-100 text-rose-600 rounded-lg transition cursor-pointer"
                        title="Delete Brand"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="text-center p-8 text-slate-500">
                  No brands found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modals */}
      <AddBrand
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onBrandAdded={handleBrandAdded}
      />

      <ViewBrand
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        brandId={selectedBrandId}
        onEditClick={handleOpenEdit} // Opens Edit modal directly from View modal
      />

      <EditBrand
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        brandId={selectedBrandId}
        onBrandUpdated={handleBrandUpdated} // Updates table in real-time
      />
    </div>
  );
};

export default BrandList;