import React, { useState, useEffect } from 'react';
import { Shield, Plus, UserPlus, RefreshCw } from 'lucide-react';
import API from '../../services/api';

export function UserRolesManagement() {
  const [roles, setRoles] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newRoleName, setNewRoleName] = useState('');
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'kyc_staff',
    allowed_ip: '',
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await API.get('/admin/roles');
      if (res.data?.success) {
        setRoles(res.data.roles || []);
        setStaff(res.data.staff || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateRole = async (e) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;
    try {
      await API.post('/admin/roles', { name: newRoleName.trim() });
      setNewRoleName('');
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create role');
    }
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    try {
      await API.post('/admin/staff', staffForm);
      setShowAddStaff(false);
      setStaffForm({ name: '', email: '', phone: '', password: '', role: 'kyc_staff', allowed_ip: '' });
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create staff');
    }
  };

  const handleUpdateStaff = async (id, updates) => {
    try {
      await API.put(`/admin/staff/${id}`, updates);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    }
  };

  const handleGenerateIp = async (id) => {
    try {
      const res = await API.post(`/admin/users/${id}/generate-ip-number`);
      alert(res.data?.message);
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to generate 096 IP');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Shield className="w-6 h-6 text-[#12544F]" />
            User Roles &amp; Staff Management
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage Admin, Super Admin, KYC Staff, Support Staff roles, 096 IP numbers, and allowed IPs.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddStaff(true)}
            className="inline-flex items-center gap-2 bg-[#12544F] hover:bg-[#092328] text-white text-sm font-bold px-4 py-2.5 rounded-xl cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            Add Staff / Admin
          </button>
          <button
            type="button"
            onClick={loadData}
            className="p-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Roles List + Add Role */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Available Roles</h2>
          <form onSubmit={handleCreateRole} className="flex gap-2">
            <input
              type="text"
              placeholder="New role name (e.g. Accounts)"
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Role
            </button>
          </form>
        </div>
        <div className="flex flex-wrap gap-2">
          {roles.map((r) => (
            <span
              key={r.id}
              className="px-3 py-1.5 rounded-full bg-emerald-50 text-[#12544F] border border-emerald-200 text-xs font-bold"
            >
              {r.name} ({r.slug})
            </span>
          ))}
        </div>
      </div>

      {/* Staff Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">
              <tr>
                <th className="p-4">Staff / Admin</th>
                <th className="p-4">Role</th>
                <th className="p-4">096 IP Number</th>
                <th className="p-4">Allowed IP</th>
                <th className="p-4">Visits / Last IP</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">Loading staff...</td>
                </tr>
              ) : staff.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">No staff/admin accounts found.</td>
                </tr>
              ) : (
                staff.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="p-4">
                      <div className="font-bold text-slate-900">{s.name}</div>
                      <div className="text-xs text-slate-500">{s.email}</div>
                    </td>
                    <td className="p-4">
                      <select
                        value={s.role}
                        onChange={(e) => handleUpdateStaff(s.id, { role: e.target.value, allowed_ip: s.allowed_ip })}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold bg-white"
                      >
                        {roles.map((r) => (
                          <option key={r.slug} value={r.slug}>{r.name}</option>
                        ))}
                      </select>
                    </td>
                    <td className="p-4 font-mono text-xs">
                      {s.assigned_numbers ? (
                        <span className="font-bold text-[#12544F]">{s.assigned_numbers}</span>
                      ) : (
                        <span className="text-slate-400">None</span>
                      )}
                    </td>
                    <td className="p-4">
                      <input
                        type="text"
                        defaultValue={s.allowed_ip || ''}
                        placeholder="Any IP"
                        onBlur={(e) => {
                          if (e.target.value !== (s.allowed_ip || '')) {
                            handleUpdateStaff(s.id, { role: s.role, allowed_ip: e.target.value });
                          }
                        }}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-mono w-32"
                      />
                    </td>
                    <td className="p-4 text-xs">
                      <div className="font-bold">{s.visit_count || 0} visits</div>
                      <div className="text-slate-400 font-mono">{s.last_login_ip || '—'}</div>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleGenerateIp(s.id)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-50 text-[#12544F] hover:bg-emerald-100 text-xs font-bold cursor-pointer"
                      >
                        Generate 096 IP
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAddStaff && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form onSubmit={handleCreateStaff} className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Add Staff / Admin</h2>
            <input
              required
              type="text"
              placeholder="Full Name"
              value={staffForm.name}
              onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              required
              type="email"
              placeholder="Email"
              value={staffForm.email}
              onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              placeholder="Phone (optional)"
              value={staffForm.phone}
              onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              required
              type="password"
              placeholder="Password"
              value={staffForm.password}
              onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <select
              value={staffForm.role}
              onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 text-sm"
            >
              {roles.map((r) => (
                <option key={r.slug} value={r.slug}>{r.name}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Allowed IP (optional)"
              value={staffForm.allowed_ip}
              onChange={(e) => setStaffForm({ ...staffForm, allowed_ip: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 text-sm font-mono"
            />
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddStaff(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 text-sm font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-[#12544F] text-white text-sm font-bold cursor-pointer"
              >
                Create
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
