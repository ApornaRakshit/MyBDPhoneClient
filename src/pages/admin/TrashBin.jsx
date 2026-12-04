import React, { useState, useEffect, useCallback } from 'react';
import { Trash2, RotateCcw, AlertTriangle, CheckSquare, Square } from 'lucide-react';
import api from '../../services/api';
import { BulkActionBar } from '../../components/admin/BulkActionBar';

export function TrashBin() {
  const [items, setItems] = useState([]);
  const [modules, setModules] = useState([]);
  const [filterModule, setFilterModule] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState([]); // array of "module:id"
  const [processing, setProcessing] = useState(false);

  const fetchTrash = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/trash', {
        params: filterModule ? { module: filterModule } : {},
      });
      setItems(res.data?.items || []);
      setModules(res.data?.modules || []);
      setSelected([]);
    } catch (err) {
      console.error('Failed to load trash:', err);
    } finally {
      setLoading(false);
    }
  }, [filterModule]);

  useEffect(() => {
    fetchTrash();
  }, [fetchTrash]);

  const keyOf = (item) => `${item.module}:${item.id}`;

  const toggleSelect = (item) => {
    const k = keyOf(item);
    setSelected((prev) =>
      prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]
    );
  };

  const toggleSelectAll = () => {
    if (selected.length === items.length && items.length > 0) {
      setSelected([]);
    } else {
      setSelected(items.map(keyOf));
    }
  };

  const parseSelected = () =>
    selected.map((k) => {
      const [module, id] = k.split(':');
      return { module, id: Number(id) };
    });

  const handleRestore = async (targetItems) => {
    if (!targetItems.length) return;
    setProcessing(true);
    try {
      await api.post('/admin/trash/restore', { items: targetItems });
      await fetchTrash();
    } catch (err) {
      alert(err.response?.data?.message || 'Restore failed');
    } finally {
      setProcessing(false);
    }
  };

  const handlePermanentDelete = async (targetItems) => {
    if (!targetItems.length) return;
    if (
      !window.confirm(
        `Permanently delete ${targetItems.length} item(s)? This cannot be undone.`
      )
    ) {
      return;
    }
    setProcessing(true);
    try {
      await api.delete('/admin/trash/permanent', { data: { items: targetItems } });
      await fetchTrash();
    } catch (err) {
      alert(err.response?.data?.message || 'Permanent delete failed');
    } finally {
      setProcessing(false);
    }
  };

  const handleEmptyTrash = async () => {
    if (items.length === 0) return;
    if (
      !window.confirm(
        'Permanently delete ALL items in the Trash Bin? This cannot be undone.'
      )
    ) {
      return;
    }
    setProcessing(true);
    try {
      await api.delete('/admin/trash/empty', {
        params: filterModule ? { module: filterModule } : {},
      });
      await fetchTrash();
    } catch (err) {
      alert(err.response?.data?.message || 'Empty trash failed');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Trash2 className="w-6 h-6 text-red-600" />
            Trash Bin (30-Day Retention)
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Deleted items are stored here for 30 days before automatic permanent removal.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={filterModule}
            onChange={(e) => setFilterModule(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white"
          >
            <option value="">All Modules</option>
            {modules.map((m) => (
              <option key={m.key} value={m.key}>
                {m.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleEmptyTrash}
            disabled={processing || items.length === 0}
            className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer"
          >
            <AlertTriangle className="w-4 h-4" />
            Empty Trash
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                <th className="p-4 w-12">
                  <button
                    type="button"
                    onClick={toggleSelectAll}
                    className="text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    {selected.length === items.length && items.length > 0 ? (
                      <CheckSquare className="w-5 h-5 text-emerald-700" />
                    ) : (
                      <Square className="w-5 h-5" />
                    )}
                  </button>
                </th>
                <th className="p-4">Item</th>
                <th className="p-4">Module</th>
                <th className="p-4">Deleted At</th>
                <th className="p-4">Auto-Delete In</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    Loading Trash Bin...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    Trash Bin is empty.
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const isSelected = selected.includes(keyOf(item));
                  return (
                    <tr
                      key={keyOf(item)}
                      className={`hover:bg-slate-50 ${isSelected ? 'bg-emerald-50/40' : ''}`}
                    >
                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() => toggleSelect(item)}
                          className="text-slate-500 hover:text-slate-800 cursor-pointer"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-5 h-5 text-emerald-700" />
                          ) : (
                            <Square className="w-5 h-5" />
                          )}
                        </button>
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-slate-900">{item.title}</div>
                        {item.subtitle && (
                          <div className="text-xs text-slate-500 truncate max-w-md">
                            {item.subtitle}
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                          {item.module_label}
                        </span>
                      </td>
                      <td className="p-4 text-slate-600">
                        {new Date(item.deleted_at).toLocaleString()}
                      </td>
                      <td className="p-4">
                        <span className="text-amber-700 font-medium">
                          {item.days_left} days left
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => handleRestore([{ module: item.module, id: item.id }])}
                          disabled={processing}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Restore
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handlePermanentDelete([{ module: item.module, id: item.id }])
                          }
                          disabled={processing}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <BulkActionBar
        selectedCount={selected.length}
        onDelete={() => handlePermanentDelete(parseSelected())}
        onClear={() => setSelected([])}
        deleting={processing}
        extraActions={
          <button
            type="button"
            onClick={() => handleRestore(parseSelected())}
            disabled={processing}
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold px-4 py-1.5 rounded-full transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Restore
          </button>
        }
      />
    </div>
  );
}
