import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

export function useBulkDelete(moduleName, onRefresh) {
  const [enabled, setEnabled] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let mounted = true;
    api
      .get('/settings/public')
      .then((res) => {
        if (!mounted) return;
        const val = res.data?.settings?.bulk_delete_enabled;
        setEnabled(val === undefined ? true : val === 'true' || val === true);
      })
      .catch(() => {
        if (mounted) setEnabled(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const toggleSelect = useCallback((id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const toggleSelectAll = useCallback((allIds) => {
    setSelectedIds((prev) =>
      prev.length === allIds.length && allIds.length > 0 ? [] : [...allIds]
    );
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedIds([]);
  }, []);

  const softDeleteIds = useCallback(
    async (ids) => {
      if (!ids || ids.length === 0) return;
      if (
        !window.confirm(
          `Move ${ids.length} item(s) to Trash Bin? They will be stored for 30 days before permanent deletion.`
        )
      ) {
        return;
      }
      setDeleting(true);
      try {
        await api.post('/admin/trash/soft-delete', {
          module: moduleName,
          ids,
        });
        setSelectedIds((prev) => prev.filter((id) => !ids.includes(id)));
        if (onRefresh) onRefresh();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to move items to Trash Bin');
      } finally {
        setDeleting(false);
      }
    },
    [moduleName, onRefresh]
  );

  const handleBulkDelete = useCallback(() => {
    return softDeleteIds(selectedIds);
  }, [softDeleteIds, selectedIds]);

  const handleSingleDelete = useCallback(
    (id) => {
      return softDeleteIds([id]);
    },
    [softDeleteIds]
  );

  return {
    enabled,
    selectedIds,
    deleting,
    toggleSelect,
    toggleSelectAll,
    clearSelection,
    handleBulkDelete,
    handleSingleDelete,
  };
}
