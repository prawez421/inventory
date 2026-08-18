import React from 'react';

export default function PermissionsGrid({
  permissionsGrouped = {},
  selectedPermissions = [],
  onTogglePermission,
  onSelectModuleAll
}) {
  // Safe Array conversion for selectedPermissions
  const safeSelectedPermissions = Array.isArray(selectedPermissions) 
    ? selectedPermissions 
    : [];

  // Grouped permissions check
  const entries = Object.entries(permissionsGrouped || {});

  if (entries.length === 0) {
    return (
      <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg text-center text-xs text-gray-500">
        No permissions found to display.
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-md font-semibold text-gray-900 mb-3">
        Assign Module Permissions
      </h3>

      <div className="space-y-4">
        {entries.map(([moduleName, permissions]) => {
          const modulePerms = Array.isArray(permissions) ? permissions : [];
          const modulePermIds = modulePerms.map((p) => p.id);

          // Type safe checking for String vs Number IDs
          const isAllSelected =
            modulePermIds.length > 0 &&
            modulePermIds.every((id) =>
              safeSelectedPermissions.some(
                (selectedId) => String(selectedId) === String(id)
              )
            );

          return (
            <div
              key={moduleName}
              className="border border-gray-200 rounded-lg p-4 bg-gray-50/50"
            >
              {/* Module Header */}
              <div className="flex items-center justify-between border-b border-gray-200 pb-2 mb-3">
                <span className="font-semibold text-sm text-gray-800">
                  {moduleName}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectModuleAll(modulePerms)}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  {isAllSelected ? 'Deselect All' : 'Select All'}
                </button>
              </div>

              {/* Module Permissions Checkboxes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {modulePerms.map((perm) => {
                  // String matching so String "1" and Number 1 both match
                  const isChecked = safeSelectedPermissions.some(
                    (id) => String(id) === String(perm.id)
                  );

                  return (
                    <label
                      key={perm.id}
                      className={`flex items-center gap-2 p-2 rounded border text-xs cursor-pointer transition-colors ${
                        isChecked
                          ? 'bg-indigo-50 border-indigo-200 text-indigo-900 font-medium'
                          : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => onTogglePermission(perm.id)}
                        className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                      />
                      <span className="truncate">{perm.label || perm.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}