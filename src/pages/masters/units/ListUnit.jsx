import React, { useState, useEffect } from 'react';
import { Ruler, Plus, Search, Eye, Edit2, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { getUnits, deleteUnit } from '../../../api/Axios';

import AddUnit from './AddUnit';
import ViewUnit from './ViewUnit';
import EditUnit from './EditUnit';

const ListUnit = () => {
  const [units, setUnits] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedUnitId, setSelectedUnitId] = useState(null);

  const fetchUnits = async () => {
    try {
      setLoading(true);
      const response = await getUnits();
      setUnits(response?.data?.data || response?.data || []);
    } catch (error) {
      console.error('Error fetching units:', error);
      toast.error('Failed to load units');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUnits();
  }, []);

  // Handler for opening View Modal
  const handleOpenView = (id) => {
    setSelectedUnitId(id);
    setIsViewModalOpen(true);
  };

  // Handler for opening Edit Modal
  const handleOpenEdit = (id) => {
    setSelectedUnitId(id);
    setIsEditModalOpen(true);
  };

  // Callback when a unit is added
  const handleUnitAdded = (newUnitObj) => {
    setUnits((prev) => [newUnitObj, ...prev]);
  };

  // Callback when a unit is updated
  const handleUnitUpdated = (updatedUnitObj) => {
    setUnits((prev) =>
      prev.map((item) => (item.id === updatedUnitObj.id ? { ...item, ...updatedUnitObj } : item))
    );
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete unit "${name}"?`)) {
      try {
        await deleteUnit(id);
        toast.success('Unit deleted successfully!');
        setUnits((prev) => prev.filter((u) => u.id !== id));
      } catch (error) {
        console.error('Error deleting unit:', error);
        toast.error('Failed to delete unit.');
      }
    }
  };

  const filteredUnits = units.filter((u) => {
    const unitName = u.name ? u.name.toLowerCase() : '';
    const shortName = (u.shortName || u.short_name || '').toLowerCase();
    const query = searchTerm.toLowerCase();

    return unitName.includes(query) || shortName.includes(query);
  });

  return (
    <div className="p-6 bg-slate-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <Ruler className="w-6 h-6 text-blue-600" /> Units List
          </h1>
          <p className="text-sm text-slate-500">Manage all measurement units for inventory</p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg flex items-center gap-2 transition w-fit cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add New Unit
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex items-center gap-3">
        <Search className="w-5 h-5 text-slate-400" />
        <input
          type="text"
          placeholder="Search by Unit Name or Short Name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full text-sm outline-none bg-transparent"
        />
      </div>

      {/* Units Table */}
      <div className="bg-white rounded-xl shadow border border-slate-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100 text-slate-700 text-xs font-semibold uppercase tracking-wider border-b">
              <th className="p-4">#</th>
              <th className="p-4">Unit Name</th>
              <th className="p-4">Short Name</th>
              <th className="p-4">Example / Usage</th>
              <th className="p-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-sm">
            {loading ? (
              <tr>
                <td colSpan="5" className="text-center p-8 text-slate-500">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    Loading units...
                  </div>
                </td>
              </tr>
            ) : filteredUnits.length > 0 ? (
              filteredUnits.map((unit, index) => (
                <tr key={unit.id} className="hover:bg-slate-50 transition">
                  <td className="p-4 text-slate-400 font-medium">{index + 1}</td>
                  <td className="p-4 font-semibold text-slate-800">{unit.name}</td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 bg-slate-100 text-slate-700 border border-slate-200 rounded-md font-mono text-xs font-semibold">
                      {unit.shortName || unit.short_name}
                    </span>
                  </td>
                  <td className="p-4 text-slate-600">{unit.example || '-'}</td>
                  <td className="p-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenView(unit.id)}
                        className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-lg transition cursor-pointer"
                        title="View Unit"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenEdit(unit.id)}
                        className="p-1.5 hover:bg-slate-100 text-blue-600 rounded-lg transition cursor-pointer"
                        title="Edit Unit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(unit.id, unit.name)}
                        className="p-1.5 hover:bg-slate-100 text-rose-600 rounded-lg transition cursor-pointer"
                        title="Delete Unit"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center p-8 text-slate-500">
                  No units found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modals */}
      <AddUnit
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onUnitAdded={handleUnitAdded}
      />

      <ViewUnit
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        unitId={selectedUnitId}
        onEditClick={(id) => handleOpenEdit(id)}
      />

      <EditUnit
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        unitId={selectedUnitId}
        onUnitUpdated={handleUnitUpdated}
      />
    </div>
  );
};

export default ListUnit;