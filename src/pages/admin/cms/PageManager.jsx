import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../../../services/api';
import { getPageConfig } from '../../../config/pageManagerConfigs';
import {
  Save,
  Eye,
  EyeOff,
  ExternalLink,
  Plus,
  Pencil,
  Trash2,
  GripVertical,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Layers,
} from 'lucide-react';

const API_ROOT = String(import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
const absUrl = (v) => {
  if (!v) return '';
  if (/^(https?:\/\/|data:|blob:)/i.test(v)) return v;
  if (v.startsWith('/uploads/')) return `${API_ROOT}${v}`;
  return v;
};

const parseJson = (v, fallback = {}) => {
  if (!v) return fallback;
  if (typeof v === 'object') return v;
  try {
    return JSON.parse(v);
  } catch {
    return fallback;
  }
};

export const PageManager = () => {
  const { '*': splatSlug, slug: paramSlug } = useParams();
  const rawSlug = splatSlug || paramSlug || 'about';
  const config = useMemo(() => getPageConfig(rawSlug), [rawSlug]);

  const [activeTab, setActiveTab] = useState('page_info');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ type: '', text: '' });

  // Central CMS Page Record
  const [pageRecord, setPageRecord] = useState({
    id: null,
    title: config.title,
    slug: config.slug,
    seo_description: '',
    featured_image: '',
    status: 'published',
    is_active: 1,
  });

  // Page Sections (keyed by section_key)
  const [sectionsMap, setSectionsMap] = useState({});
  const [sectionOrder, setSectionOrder] = useState([]);

  // Collection Items (keyed by collection name)
  const [collectionsMap, setCollectionsMap] = useState({});
  const [editingItem, setEditingItem] = useState(null);
  const [itemForm, setItemForm] = useState({});
  const [dragIndex, setDragIndex] = useState(null);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast({ type: '', text: '' }), 3500);
  };

  // Load Page, Sections, and Collections
  useEffect(() => {
    let active = true;
    setLoading(true);
    setActiveTab(config.tabs?.[0]?.id || 'page_info');
    setEditingItem(null);
    setItemForm({});

    const loadAll = async () => {
      try {
        const pagesRes = await API.get('/cms/admin/pages');
        const allPages = pagesRes.data?.pages || pagesRes.data || [];
        const matched = allPages.find(
          (p) => String(p.slug || '').replace(/^\/+|\/+$/g, '') === config.slug
        );

        if (!active) return;

        if (matched) {
          setPageRecord({
            id: matched.id,
            title: matched.title || config.title,
            slug: matched.slug || config.slug,
            seo_description: matched.seo_description || '',
            featured_image: matched.featured_image || '',
            status: matched.status || 'published',
            is_active: matched.is_active ?? 1,
          });

          const secRes = await API.get(`/cms/admin/pages/${matched.id}/sections`);
          const secs = secRes.data?.sections || secRes.data || [];
          const map = {};
          secs.forEach((s) => {
            const key = s.section_key || s.section_type || s.type || `sec_${s.id}`;
            const rawPayload = parseJson(s.payload || s.settings || s.custom_settings, {});
            map[key] = {
              ...s,
              payload: {
                ...rawPayload,
                heading: rawPayload.heading ?? s.title ?? '',
                description: rawPayload.description ?? s.subtitle ?? s.content_html ?? '',
                image_url: rawPayload.image_url ?? s.image_url ?? matched.featured_image ?? '',
              },
            };
          });
          if (active) {
            setSectionsMap(map);
            setSectionOrder(secs.map((s) => s.section_key || s.type || `sec_${s.id}`));
          }
        } else {
          setPageRecord({
            id: null,
            title: config.title,
            slug: config.slug,
            seo_description: '',
            featured_image: '',
            status: 'published',
            is_active: 1,
          });
          setSectionsMap({});
          setSectionOrder([]);
        }

        // Load collections for all collection tabs
        const colTabs = (config.tabs || []).filter((t) => t.type === 'collection');
        const colResults = {};
        await Promise.all(
          colTabs.map(async (t) => {
            try {
              const res = await API.get(`/cms/admin/items/${encodeURIComponent(t.collection)}`);
              colResults[t.collection] = res.data?.items || res.data || [];
            } catch {
              colResults[t.collection] = [];
            }
          })
        );
        if (active) setCollectionsMap(colResults);
      } catch (err) {
        if (active) showToast('error', err.response?.data?.message || 'Failed to load page data');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadAll();
    return () => {
      active = false;
    };
  }, [config]);

  const handleImageUpload = async (file, onSuccess) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await API.post('/cms/admin/media/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const url = res.data?.url || res.data?.file_url || res.data?.media?.url || '';
      if (url) {
        onSuccess(url);
        showToast('success', 'Image uploaded');
      }
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Image upload failed');
    }
  };

  // Save Page Info & Current Section Form
  const handleSaveChanges = async () => {
    setSaving(true);
    try {
      let pageId = pageRecord.id;
      const pagePayload = {
        title: pageRecord.title,
        slug: pageRecord.slug,
        seo_description: pageRecord.seo_description,
        featured_image: pageRecord.featured_image,
        status: pageRecord.status,
        is_active: pageRecord.status === 'published' ? 1 : 0,
      };

      if (pageId) {
        await API.put(`/cms/admin/pages/${pageId}`, pagePayload);
      } else {
        const created = await API.post('/cms/admin/pages', pagePayload);
        pageId = created.data?.page?.id || created.data?.id;
        setPageRecord((prev) => ({ ...prev, id: pageId }));
      }

      // Save all modified sections (both section_form and collection visibility)
      const allTabs = config.tabs || [];
      for (let i = 0; i < allTabs.length; i++) {
        const t = allTabs[i];
        const sKey = t.sectionKey || t.id;
        const sec = sectionsMap[sKey];
        if (!sec) continue;
        const secPayload = {
          section_key: sKey,
          type: sKey,
          title: sec.payload?.heading || sec.title || t.label,
          subtitle: sec.payload?.description || sec.subtitle || '',
          sort_order: sec.sort_order ?? i + 1,
          is_visible: sec.is_visible ?? 1,
          payload: JSON.stringify(sec.payload || {}),
        };
        if (sec.id) {
          await API.put(`/cms/admin/sections/${sec.id}`, secPayload);
        } else if (pageId) {
          const createdSec = await API.post(`/cms/admin/pages/${pageId}/sections`, secPayload);
          const newId = createdSec.data?.section?.id || createdSec.data?.id;
          setSectionsMap((prev) => ({
            ...prev,
            [sKey]: { ...prev[sKey], id: newId },
          }));
        }
      }

      showToast('success', 'Changes saved and synced with All Pages');
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async () => {
    const nextStatus = pageRecord.status === 'published' ? 'draft' : 'published';
    setPageRecord((prev) => ({
      ...prev,
      status: nextStatus,
      is_active: nextStatus === 'published' ? 1 : 0,
    }));
    if (pageRecord.id) {
      try {
        await API.put(`/cms/admin/pages/${pageRecord.id}/toggle`);
        showToast('success', nextStatus === 'published' ? 'Page published' : 'Page hidden from public website');
      } catch (err) {
        showToast('error', 'Failed to toggle page status');
      }
    }
  };

  // Collection Item CRUD
  const handleSaveItem = async (e, collection) => {
    e.preventDefault();
    try {
      const payload = {
        collection,
        title: itemForm.title || '',
        description: itemForm.description || '',
        image_url: itemForm.image_url || '',
        icon: itemForm.icon || '',
        link_url: itemForm.link_url || '',
        meta: itemForm.meta || '',
        status: itemForm.status || 'active',
      };
      if (editingItem) {
        const res = await API.put(`/cms/admin/items/${editingItem.id}`, payload);
        const updated = res.data?.item || { ...editingItem, ...payload };
        setCollectionsMap((prev) => ({
          ...prev,
          [collection]: (prev[collection] || []).map((it) => (it.id === editingItem.id ? updated : it)),
        }));
        showToast('success', 'Item updated');
      } else {
        const res = await API.post('/cms/admin/items', payload);
        const created = res.data?.item || { id: Date.now(), ...payload };
        setCollectionsMap((prev) => ({
          ...prev,
          [collection]: [...(prev[collection] || []), created],
        }));
        showToast('success', 'Item added');
      }
      setEditingItem(null);
      setItemForm({});
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to save item');
    }
  };

  const handleToggleItem = async (collection, item) => {
    try {
      await API.put(`/cms/admin/items/${item.id}/toggle`);
      setCollectionsMap((prev) => ({
        ...prev,
        [collection]: (prev[collection] || []).map((it) =>
          it.id === item.id ? { ...it, status: it.status === 'active' ? 'hidden' : 'active' } : it
        ),
      }));
    } catch {
      showToast('error', 'Failed to toggle visibility');
    }
  };

  const handleDeleteItem = async (collection, id) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      await API.delete(`/cms/admin/items/${id}`);
      setCollectionsMap((prev) => ({
        ...prev,
        [collection]: (prev[collection] || []).filter((it) => it.id !== id),
      }));
      showToast('success', 'Item deleted');
    } catch {
      showToast('error', 'Failed to delete item');
    }
  };

  const handleDropItem = async (collection, dropIdx) => {
    if (dragIndex === null || dragIndex === dropIdx) return;
    const list = [...(collectionsMap[collection] || [])];
    const [moved] = list.splice(dragIndex, 1);
    list.splice(dropIdx, 0, moved);
    setDragIndex(null);
    setCollectionsMap((prev) => ({ ...prev, [collection]: list }));
    try {
      await API.put('/cms/admin/items/reorder', {
        collection,
        ids: list.map((it) => it.id),
      });
    } catch {
      // ignore if backend reorder endpoint expects different shape
    }
  };

  const currentTabConfig = (config.tabs || []).find((t) => t.id === activeTab);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[50vh] text-slate-500 text-sm">
        <div className="w-5 h-5 border-2 border-[#12544F] border-t-transparent rounded-full animate-spin mr-3" />
        Loading {config.title} Manager...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast.text && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-semibold text-white ${
            toast.type === 'error' ? 'bg-red-600' : 'bg-[#12544F]'
          }`}
        >
          {toast.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          {toast.text}
        </div>
      )}

      {/* Top Header Bar (AI Workspace Style + MyBDPhone Green/Teal Theme) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-1">
            <Link to="/admin/cms/pages" className="hover:text-[#12544F] flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> All Pages
            </Link>
            <span>/</span>
            <span className="text-[#12544F]">{config.title}</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900">{config.title} Manager</h1>
          <p className="text-sm text-slate-500 mt-0.5">{config.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={config.publicUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
            Live Preview
          </a>

          <button
            type="button"
            onClick={handleTogglePublish}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-sm font-semibold transition-colors ${
              pageRecord.status === 'published'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                : 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
            }`}
          >
            {pageRecord.status === 'published' ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            {pageRecord.status === 'published' ? 'Published' : 'Hidden'}
          </button>

          <button
            type="button"
            onClick={handleSaveChanges}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#12544F] hover:bg-[#0e423e] text-white text-sm font-bold shadow-sm transition-colors disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Main Split Layout: Left Section Tabs + Right Content Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Vertical Tabs */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-2.5 shadow-sm space-y-1">
          {(config.tabs || []).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setActiveTab(t.id);
                setEditingItem(null);
                setItemForm({});
              }}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                activeTab === t.id
                  ? 'bg-[#12544F] text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {t.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setActiveTab('page_info')}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
              activeTab === 'page_info'
                ? 'bg-[#12544F] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            Page Information & SEO
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('visibility')}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors flex items-center justify-between ${
              activeTab === 'visibility'
                ? 'bg-[#12544F] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <span>Section Visibility</span>
            <Layers className="w-4 h-4 opacity-75" />
          </button>
        </div>

        {/* Right Content Panel */}
        <div className="lg:col-span-9 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          {/* 1. Page Information & SEO */}
          {activeTab === 'page_info' && (
            <div className="space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-lg font-bold text-slate-900">Page Information & SEO</h2>
                <p className="text-xs text-slate-500">Synced directly with All Pages inventory.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Page Title</label>
                  <input
                    type="text"
                    value={pageRecord.title}
                    onChange={(e) => setPageRecord({ ...pageRecord, title: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#12544F] focus:outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">URL Slug</label>
                  <input
                    type="text"
                    value={pageRecord.slug}
                    onChange={(e) => setPageRecord({ ...pageRecord, slug: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#12544F] focus:outline-none text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">SEO Meta Description</label>
                <textarea
                  rows={3}
                  value={pageRecord.seo_description}
                  onChange={(e) => setPageRecord({ ...pageRecord, seo_description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#12544F] focus:outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Featured / Banner Image</label>
                <div className="flex items-center gap-4">
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-sm font-semibold text-slate-700 cursor-pointer">
                    <UploadCloud className="w-4 h-4 text-[#12544F]" />
                    Choose Image
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleImageUpload(e.target.files?.[0], (url) =>
                          setPageRecord((prev) => ({ ...prev, featured_image: url }))
                        )
                      }
                    />
                  </label>
                  {pageRecord.featured_image && (
                    <div className="flex items-center gap-2">
                      <img
                        src={absUrl(pageRecord.featured_image)}
                        alt="Featured"
                        className="h-12 w-20 object-cover rounded-lg border border-slate-200"
                      />
                      <button
                        type="button"
                        onClick={() => setPageRecord((prev) => ({ ...prev, featured_image: '' }))}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold"
                        title="Remove Image"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 2. Section Visibility */}
          {activeTab === 'visibility' && (
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-lg font-bold text-slate-900">Page Section Visibility</h2>
                <p className="text-xs text-slate-500">Show or hide individual sections on this page.</p>
              </div>
              <div className="divide-y divide-slate-100">
                {(config.tabs || []).map((t) => {
                  const sKey = t.sectionKey || t.id;
                  const sec = sectionsMap[sKey] || { is_visible: 1, payload: {} };
                  const visible = sec.is_visible !== 0;
                  return (
                    <div key={t.id} className="py-3 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-slate-800">{t.label}</p>
                        <p className="text-xs text-slate-400">Section key: {sKey}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setSectionsMap((prev) => ({
                            ...prev,
                            [sKey]: {
                              ...(prev[sKey] || { payload: {} }),
                              is_visible: visible ? 0 : 1,
                            },
                          }))
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                          visible
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-500 border border-slate-200'
                        }`}
                      >
                        {visible ? 'Visible' : 'Hidden'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Section Form Tab */}
          {currentTabConfig?.type === 'section_form' && (
            <div className="space-y-5">
              <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{currentTabConfig.label}</h2>
                  <p className="text-xs text-slate-500">Edit content for this section and click Save Changes.</p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={(sectionsMap[currentTabConfig.sectionKey]?.is_visible ?? 1) !== 0}
                    onChange={(e) =>
                      setSectionsMap((prev) => ({
                        ...prev,
                        [currentTabConfig.sectionKey]: {
                          ...(prev[currentTabConfig.sectionKey] || { payload: {} }),
                          is_visible: e.target.checked ? 1 : 0,
                        },
                      }))
                    }
                    className="rounded text-[#12544F] focus:ring-[#12544F]"
                  />
                  Show Section
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {currentTabConfig.fields.map((f) => {
                  const val = sectionsMap[currentTabConfig.sectionKey]?.payload?.[f.name] ?? '';
                  const updateField = (nextVal) =>
                    setSectionsMap((prev) => ({
                      ...prev,
                      [currentTabConfig.sectionKey]: {
                        ...(prev[currentTabConfig.sectionKey] || {}),
                        payload: {
                          ...(prev[currentTabConfig.sectionKey]?.payload || {}),
                          [f.name]: nextVal,
                        },
                      },
                    }));

                  if (f.type === 'textarea') {
                    return (
                      <div key={f.name} className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">{f.label}</label>
                        <textarea
                          rows={f.rows || 3}
                          placeholder={f.placeholder || ''}
                          value={val}
                          onChange={(e) => updateField(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#12544F] focus:outline-none text-sm"
                        />
                      </div>
                    );
                  }

                  if (f.type === 'image') {
                    return (
                      <div key={f.name} className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">{f.label}</label>
                        <div className="flex items-center gap-4">
                          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-sm font-semibold text-slate-700 cursor-pointer">
                            <UploadCloud className="w-4 h-4 text-[#12544F]" />
                            Upload Image
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleImageUpload(e.target.files?.[0], updateField)}
                            />
                          </label>
                          {val && (
                            <div className="flex items-center gap-2">
                              <img
                                src={absUrl(val)}
                                alt={f.label}
                                className="h-12 w-20 object-cover rounded-lg border border-slate-200"
                              />
                              <button
                                type="button"
                                onClick={() => updateField('')}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold"
                                title="Remove Image"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Remove
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={f.name}>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">{f.label}</label>
                      <input
                        type="text"
                        placeholder={f.placeholder || ''}
                        value={val}
                        onChange={(e) => updateField(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-[#12544F] focus:outline-none text-sm"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. Collection List Tab (Add / Edit / Delete / Hide / Drag & Drop Reorder) */}
          {currentTabConfig?.type === 'collection' && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{currentTabConfig.label}</h2>
                  {currentTabConfig.sharedNote && (
                    <span className="inline-block mt-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-[#12544F] border border-teal-200">
                      {currentTabConfig.sharedNote}
                    </span>
                  )}
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={(sectionsMap[currentTabConfig.sectionKey || currentTabConfig.id]?.is_visible ?? 1) !== 0}
                    onChange={(e) => {
                      const sKey = currentTabConfig.sectionKey || currentTabConfig.id;
                      setSectionsMap((prev) => ({
                        ...prev,
                        [sKey]: {
                          ...(prev[sKey] || { payload: {} }),
                          is_visible: e.target.checked ? 1 : 0,
                        },
                      }));
                    }}
                    className="rounded text-[#12544F] focus:ring-[#12544F]"
                  />
                  Show Section
                </label>
              </div>

              {/* Add / Edit Form */}
              <form
                onSubmit={(e) => handleSaveItem(e, currentTabConfig.collection)}
                className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-4"
              >
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-[#12544F]" />
                  {editingItem ? `Edit ${currentTabConfig.itemLabel}` : `Add New ${currentTabConfig.itemLabel}`}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentTabConfig.fields.map((f) => {
                    if (f.type === 'textarea') {
                      return (
                        <div key={f.name} className="sm:col-span-2">
                          <label className="block text-xs font-bold text-slate-700 mb-1">{f.label}</label>
                          <textarea
                            rows={f.rows || 2}
                            required={f.required}
                            placeholder={f.placeholder || ''}
                            value={itemForm[f.name] || ''}
                            onChange={(e) => setItemForm({ ...itemForm, [f.name]: e.target.value })}
                            className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#12544F]"
                          />
                        </div>
                      );
                    }
                    if (f.type === 'image') {
                      return (
                        <div key={f.name} className="sm:col-span-2">
                          <label className="block text-xs font-bold text-slate-700 mb-1">{f.label}</label>
                          <div className="flex items-center gap-3">
                            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer">
                              <UploadCloud className="w-4 h-4 text-[#12544F]" />
                              Upload
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) =>
                                  handleImageUpload(e.target.files?.[0], (url) =>
                                    setItemForm((prev) => ({ ...prev, [f.name]: url }))
                                  )
                                }
                              />
                            </label>
                            {itemForm[f.name] && (
                              <div className="flex items-center gap-2">
                                <img
                                  src={absUrl(itemForm[f.name])}
                                  alt="Preview"
                                  className="h-10 w-16 object-contain rounded border border-slate-200 bg-white"
                                />
                                <button
                                  type="button"
                                  onClick={() => setItemForm((prev) => ({ ...prev, [f.name]: '' }))}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold"
                                  title="Remove Image"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  Remove
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    }
                    return (
                      <div key={f.name}>
                        <label className="block text-xs font-bold text-slate-700 mb-1">{f.label}</label>
                        <input
                          type="text"
                          required={f.required}
                          placeholder={f.placeholder || ''}
                          value={itemForm[f.name] || ''}
                          onChange={(e) => setItemForm({ ...itemForm, [f.name]: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:border-[#12544F]"
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#12544F] hover:bg-[#0e423e] text-white text-xs font-bold"
                  >
                    {editingItem ? 'Update Item' : `Add ${currentTabConfig.itemLabel}`}
                  </button>
                  {editingItem && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItem(null);
                        setItemForm({});
                      }}
                      className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              {/* Existing Content List (Drag & Drop Reorderable) */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Existing {currentTabConfig.label} ({(collectionsMap[currentTabConfig.collection] || []).length})
                </h3>
                {(collectionsMap[currentTabConfig.collection] || []).length === 0 ? (
                  <p className="text-sm text-slate-400 py-6 text-center border border-dashed border-slate-200 rounded-xl">
                    No items yet. Use the form above to add one.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                    {(collectionsMap[currentTabConfig.collection] || []).map((item, idx) => (
                      <div
                        key={item.id || idx}
                        draggable
                        onDragStart={() => setDragIndex(idx)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => handleDropItem(currentTabConfig.collection, idx)}
                        className="flex items-center justify-between gap-3 p-3.5 bg-white hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <GripVertical className="w-4 h-4 text-slate-300 cursor-grab shrink-0" />
                          {item.image_url && (
                            <img
                              src={absUrl(item.image_url)}
                              alt={item.title}
                              className="w-10 h-10 object-contain rounded-lg border border-slate-200 bg-white shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-800 truncate">{item.title || 'Untitled'}</p>
                            {(item.meta || item.description) && (
                              <p className="text-xs text-slate-500 truncate">{item.meta || item.description}</p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleItem(currentTabConfig.collection, item)}
                            title={item.status === 'active' ? 'Hide' : 'Show'}
                            className={`p-1.5 rounded-lg border text-xs ${
                              item.status === 'active'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-slate-200 bg-slate-100 text-slate-400'
                            }`}
                          >
                            {item.status === 'active' ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingItem(item);
                              setItemForm(item);
                            }}
                            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(currentTabConfig.collection, item.id)}
                            className="p-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
