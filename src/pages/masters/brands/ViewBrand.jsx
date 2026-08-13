import React, { useState, useEffect } from 'react';
import { X, Tag, Edit2, Image, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import { getBrandById } from '../../../api/Axios';

const ViewBrand = ({ isOpen, onClose, brandId, onEditClick }) => {
  const [brand, setBrand] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    const fetchBrand = async () => {
      if (!brandId) return;
      try {
        setLoading(true);
        setErrorMsg(null);

        const response = await getBrandById(brandId);
        const fetchedData = response?.data?.data || response?.data || response;

        if (fetchedData && typeof fetchedData === 'object') {
          setBrand(fetchedData);
        } else {
          setErrorMsg('Brand details not found.');
        }
      } catch (error) {
        console.error('Error fetching brand details:', error);
        setErrorMsg(error?.response?.data?.message || 'Failed to load brand details.');
        toast.error('Failed to load brand details');
      } finally {
        setLoading(false);
      }
    };

    if (isOpen && brandId) {
      fetchBrand();
    }
  }, [isOpen, brandId]);

  if (!isOpen) return null;

  const createdAt = brand?.created_at || brand?.createdAt || '-';
  const updatedAt = brand?.updated_at || brand?.updatedAt || '-';
  const isActive = brand?.status === 'Active' || brand?.status === 1 || brand?.status === true;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Tag className="w-5 h-5 text-blue-600" /> Brand Details
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6">
          {loading ? (
            <div className="flex items-center justify-center py-8 gap-2 text-slate-600 font-medium">
              <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              Loading brand details...
            </div>
          ) : errorMsg || !brand ? (
            <div className="text-center py-4">
              <p className="text-rose-600 font-medium">{errorMsg || 'No brand details available.'}</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Brand Profile Header */}
              <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
                {brand.logo ? (
                  <img
                    src={brand.logo}
                    alt={brand.name}
                    className="w-16 h-16 rounded-xl border border-slate-200 object-cover bg-white"
                  />
                ) : (
                  <div className="w-16 h-16 bg-slate-100 border border-slate-200 rounded-xl flex items-center justify-center text-slate-400">
                    <Image className="w-8 h-8" />
                  </div>
                )}
                <div>
                  <h3 className="text-xl font-bold text-slate-800">{brand.name || 'Unnamed Brand'}</h3>
                  <span
                    className={`inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      isActive
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {isActive ? (
                      <>
                        <CheckCircle className="w-3.5 h-3.5" /> Active
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" /> Inactive
                      </>
                    )}
                  </span>
                </div>
              </div>

              {/* Information Grid */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="col-span-2">
                  <span className="text-xs text-slate-400 font-medium block">Description</span>
                  <p className="text-slate-700 mt-1 leading-relaxed">
                    {brand.description || 'N/A'}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-slate-400 font-medium block">Created At</span>
                  <p className="text-slate-700 mt-1">{createdAt}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-400 font-medium block">Updated At</span>
                  <p className="text-slate-700 mt-1">{updatedAt}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-3 p-4 border-t border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border rounded-lg text-sm text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            Close
          </button>
          
          {brand && onEditClick && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEditClick(brand.id || brandId);
              }}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition flex items-center gap-2 cursor-pointer"
            >
              <Edit2 className="w-4 h-4" /> Edit Brand
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

export default ViewBrand;