import React from 'react';
import { Trash2, X } from 'lucide-react';

export function BulkActionBar({ selectedCount, onDelete, onClear, deleting = false, extraActions = null }) {
  if (!selectedCount || selectedCount <= 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-bottom-4 duration-200">
      <div className="bg-[#0f172a] text-white rounded-full shadow-2xl border border-slate-700/80 px-5 py-2.5 flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm font-medium pr-2 border-r border-slate-700">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
          <span>{selectedCount} selected</span>
        </div>

        {extraActions}

        <button
          type="button"
          onClick={onDelete}
          disabled={deleting}
          className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-sm font-semibold px-4 py-1.5 rounded-full transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
          {deleting ? 'Deleting...' : 'Delete'}
        </button>

        <button
          type="button"
          onClick={onClear}
          title="Clear selection"
          className="text-slate-400 hover:text-white p-1 rounded-full transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
