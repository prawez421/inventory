import React, { useState, useEffect } from 'react';
import { X, Ruler, Edit2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { getUnitById } from '../../../api/Axios';

const ViewUnit = ({ isOpen, onClose, unitId, onEditClick }) => {
  const [unit, setUnit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    const fetchUnit = async () => {
      if (!unitId) return;
      try {
        setLoading(true);
        setErrorMsg(null);

        const response = await getUnitById(unitId);
        const fetchedData = response?.data?.data || response?.data || response;

        if (fetchedData && typeof fetchedData === 'object' && !Array.isArray(fetchedData)) {
          setUnit(fetchedData);
        } else {
          setErrorMsg('Unit details not found.');
        }
      } catch (error) {
        console.error('Error fetching unit:', error);
        setErrorMsg(error?.response?.data?.message || 'Failed to load unit details.');
        toast.error('Failed to load unit details');
      } finally {
        setLoading(false);
      }
    };

    if (isOpen && unitId) {
      fetchUnit();
    }
  }, [isOpen, unitId]);

  if (!isOpen) return null;

  const shortName = unit?.short_name || unit?.shortName || 'N/A';
  const createdAt = unit?.created_at || unit?.createdAt || '-';
  const updatedAt = unit?.updated_at || unit?.updatedAt || '-';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-slate-50">
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Ruler className="w-5 h-5 text-blue-600" /> Unit Details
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
              Loading unit details...
            </div>
          ) : errorMsg || !unit ? (
            <div className="text-center py-4">
              <p className="text-rose-600 font-medium">{errorMsg || 'No unit details available.'}</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Unit Header Badge */}
              <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
                <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-bold font-mono text-lg border border-blue-100">
                  {shortName}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-800">{unit.name || 'Unnamed Unit'}</h3>
                  <span className="text-xs text-slate-400">Measurement Unit</span>
                </div>
              </div>

              {/* Information Grid */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-xs text-slate-400 font-medium block">Short Name / Symbol</span>
                  <p className="text-slate-800 font-semibold font-mono mt-0.5">{shortName}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-400 font-medium block">Example / Usage</span>
                  <p className="text-slate-700 mt-0.5">{unit.example || 'N/A'}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-400 font-medium block">Created At</span>
                  <p className="text-slate-700 mt-0.5">{createdAt}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-400 font-medium block">Updated At</span>
                  <p className="text-slate-700 mt-0.5">{updatedAt}</p>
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
          
          {unit && onEditClick && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onEditClick(unit.id || unitId);
              }}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition flex items-center gap-2 cursor-pointer"
            >
              <Edit2 className="w-4 h-4" /> Edit Unit
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

export default ViewUnit;