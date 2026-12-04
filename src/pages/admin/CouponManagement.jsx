import React, { useState, useEffect } from 'react';
import { Tag, Plus, Trash2, RefreshCw, Copy, Check, Sparkles, Pencil, X } from 'lucide-react';
import API from '../../services/api';

export function CouponManagement() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [codeLength, setCodeLength] = useState(8);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [headerInfo, setHeaderInfo] = useState(() => {
    try {
      const saved = localStorage.getItem('coupon_page_header');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore invalid JSON
    }
    return {
      title: 'Coupons & Promo Codes',
      subtitle: 'Create universal promo codes for Package Purchases and Wallet Recharges.',
    };
  });
  const [editingHeader, setEditingHeader] = useState(false);
  const [headerDraft, setHeaderDraft] = useState(headerInfo);

  const handleSaveHeader = () => {
    const next = {
      title: headerDraft.title.trim() || 'Coupons & Promo Codes',
      subtitle: headerDraft.subtitle.trim() || 'Create universal promo codes for Package Purchases and Wallet Recharges.',
    };
    setHeaderInfo(next);
    localStorage.setItem('coupon_page_header', JSON.stringify(next));
    setEditingHeader(false);
  };
  const [form, setForm] = useState({
    code: '',
    discount_type: 'percent',
    discount_value: '',
    min_amount: '0',
    max_uses: '',
    applicable_to: 'all',
    expires_at: '',
  });

  const loadCoupons = async () => {
    setLoading(true);
    try {
      const res = await API.get('/coupons/admin');
      setCoupons(res.data?.coupons || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleGenerateCode = async () => {
    setGenerating(true);
    setCopied(false);
    try {
      const res = await API.get(`/coupons/admin/generate-code?length=${codeLength}`);
      if (res.data?.success && res.data?.code) {
        setForm((prev) => ({ ...prev, code: res.data.code }));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to generate coupon code');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopyCode = async () => {
    if (!form.code) return;
    try {
      await navigator.clipboard.writeText(form.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      alert('Failed to copy code');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.code || !/^[A-Z0-9]{8,12}$/.test(form.code)) {
      alert('Please generate a valid coupon code (8-12 characters, A-Z & 0-9) first.');
      return;
    }
    try {
      await API.post('/coupons/admin', form);
      setForm({
        code: '',
        discount_type: 'percent',
        discount_value: '',
        min_amount: '0',
        max_uses: '',
        applicable_to: 'all',
        expires_at: '',
      });
      loadCoupons();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create coupon');
    }
  };

  const handleToggle = async (id) => {
    await API.put(`/coupons/admin/${id}/toggle`);
    loadCoupons();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    await API.delete(`/coupons/admin/${id}`);
    loadCoupons();
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          {editingHeader ? (
            <div className="bg-white p-4 rounded-2xl border border-slate-300 shadow-sm space-y-2.5 max-w-2xl">
              <input
                type="text"
                value={headerDraft.title}
                onChange={(e) => setHeaderDraft({ ...headerDraft, title: e.target.value })}
                placeholder="Page Title"
                className="w-full p-2 rounded-xl border border-slate-300 bg-white text-lg font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#12544F]/20 focus:border-[#12544F]"
              />
              <input
                type="text"
                value={headerDraft.subtitle}
                onChange={(e) => setHeaderDraft({ ...headerDraft, subtitle: e.target.value })}
                placeholder="Page Subtitle"
                className="w-full p-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-600 focus:outline-none focus:ring-2 focus:ring-[#12544F]/20 focus:border-[#12544F]"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveHeader}
                  className="px-3 py-1.5 rounded-lg bg-[#12544F] text-white text-xs font-semibold hover:bg-[#0e433f] flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" /> Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHeaderDraft(headerInfo);
                    setEditingHeader(false);
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" /> Cancel
                </button>
              </div>
            </div>
          ) : (
            <div>
              <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <Tag className="w-6 h-6 text-[#12544F]" />
                {headerInfo.title}
                <button
                  type="button"
                  onClick={() => {
                    setHeaderDraft(headerInfo);
                    setEditingHeader(true);
                  }}
                  title="Edit title & subtitle"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-[#12544F] hover:bg-slate-100 cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              </h1>
              <p className="text-sm text-slate-500 mt-1">{headerInfo.subtitle}</p>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={loadCoupons}
          className="p-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      <form onSubmit={handleCreate} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="sm:col-span-2 lg:col-span-1 space-y-2">
          <label className="block text-xs font-bold text-slate-600">Coupon Code *</label>
          <div className="flex gap-2">
            <select
              value={codeLength}
              onChange={(e) => setCodeLength(Number(e.target.value))}
              aria-label="Code Length"
              className="flex-1 p-2.5 rounded-xl border border-slate-300 text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#12544F]/20 focus:border-[#12544F]"
            >
              <option value={8}>8 Characters</option>
              <option value={9}>9 Characters</option>
              <option value={10}>10 Characters</option>
              <option value={11}>11 Characters</option>
              <option value={12}>12 Characters</option>
            </select>
            <button
              type="button"
              onClick={handleGenerateCode}
              disabled={generating}
              className="px-3 py-2.5 rounded-xl bg-[#12544F] text-white text-xs font-semibold hover:bg-[#0e433f] disabled:opacity-60 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {generating ? 'Generating...' : 'Generate Code'}
            </button>
          </div>
          <div className="flex gap-2">
            <input
              required
              readOnly
              type="text"
              placeholder="Click Generate Code"
              value={form.code}
              className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono uppercase text-slate-800 cursor-default focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCopyCode}
              disabled={!form.code}
              title="Copy Code"
              className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 text-slate-700 flex items-center gap-1 text-xs font-semibold cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">Discount Type</label>
          <select
            value={form.discount_type}
            onChange={(e) => setForm({ ...form, discount_type: e.target.value })}
            className="w-full p-2.5 rounded-xl border border-slate-300 text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#12544F]/20 focus:border-[#12544F]"
          >
            <option value="percent">Percentage (%)</option>
            <option value="fixed">Fixed Amount (৳)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">Discount Value *</label>
          <input
            required
            type="number"
            min="1"
            step="0.01"
            placeholder="e.g. 20 or 100"
            value={form.discount_value}
            onChange={(e) => setForm({ ...form, discount_value: e.target.value })}
            className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#12544F]/20 focus:border-[#12544F]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">Applicable To</label>
          <select
            value={form.applicable_to}
            onChange={(e) => setForm({ ...form, applicable_to: e.target.value })}
            className="w-full p-2.5 rounded-xl border border-slate-300 text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#12544F]/20 focus:border-[#12544F]"
          >
            <option value="all">All (Package &amp; Recharge)</option>
            <option value="package">Package Purchase Only</option>
            <option value="recharge">Wallet Recharge Only</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">Min Amount (৳)</label>
          <input
            type="number"
            min="0"
            value={form.min_amount}
            onChange={(e) => setForm({ ...form, min_amount: e.target.value })}
            className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#12544F]/20 focus:border-[#12544F]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">Max Uses (optional)</label>
          <input
            type="number"
            min="1"
            placeholder="Unlimited"
            value={form.max_uses}
            onChange={(e) => setForm({ ...form, max_uses: e.target.value })}
            className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#12544F]/20 focus:border-[#12544F]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">Expires At (optional)</label>
          <input
            type="datetime-local"
            value={form.expires_at}
            onChange={(e) => setForm({ ...form, expires_at: e.target.value })}
            className="w-full p-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#12544F]/20 focus:border-[#12544F]"
          />
        </div>
        <div className="flex items-end">
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#12544F] hover:bg-[#092328] text-white text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create Coupon
          </button>
        </div>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">
              <tr>
                <th className="p-4">Code</th>
                <th className="p-4">Discount</th>
                <th className="p-4">Scope</th>
                <th className="p-4">Usage</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={6} className="p-8 text-center text-slate-400">Loading coupons...</td></tr>
              ) : coupons.length === 0 ? (
                <tr><td colSpan={6} className="p-8 text-center text-slate-400">No coupons created yet.</td></tr>
              ) : (
                coupons.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="p-4 font-mono font-black text-[#12544F]">{c.code}</td>
                    <td className="p-4 font-bold">
                      {c.discount_type === 'percent' ? `${c.discount_value}%` : `৳${c.discount_value}`}
                    </td>
                    <td className="p-4 capitalize">{c.applicable_to}</td>
                    <td className="p-4">{c.used_count} / {c.max_uses || '∞'}</td>
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => handleToggle(c.id)}
                        className={`px-2.5 py-1 rounded-full text-xs font-bold cursor-pointer ${
                          c.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {c.is_active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(c.id)}
                        className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
