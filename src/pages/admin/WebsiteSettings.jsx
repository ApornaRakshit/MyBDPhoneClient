import { useState, useEffect } from 'react';
import API from '../../services/api';
import { Save, Eye, EyeOff } from 'lucide-react';

export const AdminWebsiteSettings = () => {
  const [settings, setSettings] = useState({
    site_name: 'MyBDPhone',
    hotline_phone: '+88 96*********',
    primary_096_number: '096490123756',
    support_email: 'support@mybdphone.com',
    office_address: 'Level 14, BDBL Bhaban, 12 Kazi Nazrul Islam Ave, Karwan Bazar, Dhaka-1215, Bangladesh',
    system_currency: 'BDT (৳)',
  });
  const [saving, setSaving] = useState(false);
  const [showSmtpPass, setShowSmtpPass] = useState(false);
  const [msg, setMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    API.get('/settings/admin/all')
      .then((res) => {
        if (res.data.success && Array.isArray(res.data.settings)) {
          const mapped = {};
          res.data.settings.forEach((s) => {
            if (s.setting_key) mapped[s.setting_key] = s.setting_value ?? '';
          });
          setSettings((prev) => ({ ...prev, ...mapped }));
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    setErrorMsg('');
    try {
      const res = await API.put('/settings/admin/update', { settings });
      if (res.data?.success) {
        setMsg('Website global settings updated successfully!');
        setTimeout(() => setMsg(''), 4000);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Error saving settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl pb-12">
      <div>
        <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight tracking-[-0.02em] text-[#092328]">Platform & Website Settings</h1>
        <p className="text-sm sm:text-sm text-slate-500 mt-0.5">
          Manage system identity, support contact emails, Dhaka office location, and regional currency.
        </p>
      </div>

      {msg && <div className="p-3.5 rounded-2xl bg-emerald-50 text-emerald-700 text-sm border border-emerald-200">{msg}</div>}
      {errorMsg && <div className="p-3.5 rounded-2xl bg-rose-50 text-rose-700 text-sm border border-rose-200">{errorMsg}</div>}

      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-2xs">
        <form onSubmit={handleSave} className="space-y-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-slate-700 font-bold block mb-1 text-sm">Platform Name</label>
              <input
                type="text"
                value={settings.site_name}
                onChange={(e) => setSettings({ ...settings, site_name: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#092328] focus:bg-white focus:outline-hidden focus:border-[#12544F]"
              />
            </div>

            <div>
              <label className="text-slate-700 font-bold block mb-1 text-sm">Support Hotline Phone</label>
              <input
                type="text"
                value={settings.hotline_phone}
                onChange={(e) => setSettings({ ...settings, hotline_phone: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#092328] focus:bg-white focus:outline-hidden focus:border-[#12544F]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-slate-700 font-bold block mb-1 text-sm">Primary 096 Service Number</label>
              <input
                type="text"
                value={settings.primary_096_number || ''}
                onChange={(e) => setSettings({ ...settings, primary_096_number: e.target.value })}
                placeholder="096490123756"
                className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#092328] focus:bg-white focus:outline-hidden focus:border-[#12544F]"
              />
              <p className="text-[10px] text-slate-400 mt-1">Used as the preferred number for the next IP Phone activation when that number is available in inventory.</p>
            </div>

            <div>
              <label className="text-slate-700 font-bold block mb-1 text-sm">Support Email Address</label>
              <input
                type="email"
                value={settings.support_email}
                onChange={(e) => setSettings({ ...settings, support_email: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#092328] focus:bg-white focus:outline-hidden focus:border-[#12544F]"
              />
            </div>

            <div>
              <label className="text-slate-700 font-bold block mb-1 text-sm">System Currency</label>
              <input
                type="text"
                value={settings.system_currency || 'BDT (৳)'}
                disabled
                className="w-full p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-sm text-slate-500"
              />
            </div>
          </div>

          <div>
            <label className="text-slate-700 font-bold block mb-1 text-sm">Dhaka HQ Office Address</label>
            <textarea
              rows={2}
              value={settings.office_address}
              onChange={(e) => setSettings({ ...settings, office_address: e.target.value })}
              className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#092328] focus:bg-white focus:outline-hidden focus:border-[#12544F]"
            />
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <div className="text-sm font-semibold text-[#092328]">
                Enable Bulk & Individual Delete (Trash Bin)
              </div>
              <div className="text-xs text-slate-500">
                Toggle ON to show checkboxes and delete buttons across all admin modules. Deleted items stay in Trash Bin for 30 days.
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                setSettings({
                  ...settings,
                  bulk_delete_enabled:
                    settings.bulk_delete_enabled === 'false' ? 'true' : 'false',
                })
              }
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                settings.bulk_delete_enabled !== 'false' ? 'bg-[#12544F]' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  settings.bulk_delete_enabled !== 'false' ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#092328]">Email (SMTP) Configuration</h3>
                <p className="text-xs text-slate-500">
                  Used for user registration, password reset, package/recharge purchase, verification &amp; system alerts.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="email"
                  placeholder="Test recipient email"
                  value={settings._test_email || ''}
                  onChange={(e) => setSettings({ ...settings, _test_email: e.target.value })}
                  className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-[#092328] w-48"
                />
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const res = await API.post('/settings/admin/test-email', {
                        to: settings._test_email || settings.support_email,
                      });
                      alert(res.data?.message || 'Test email sent!');
                    } catch (err) {
                      alert(err.response?.data?.message || 'Failed to send test email');
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
                >
                  Send Test Email
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">SMTP Host</label>
                <input
                  type="text"
                  placeholder="e.g. smtp.gmail.com or mail.mybdphone.com"
                  value={settings.smtp_host || ''}
                  onChange={(e) => setSettings({ ...settings, smtp_host: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-white border border-slate-200 text-sm text-[#092328]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">SMTP Port</label>
                <input
                  type="number"
                  placeholder="465 or 587"
                  value={settings.smtp_port || ''}
                  onChange={(e) => setSettings({ ...settings, smtp_port: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-white border border-slate-200 text-sm text-[#092328]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">SMTP Username / Email</label>
                <input
                  type="text"
                  placeholder="noreply@mybdphone.com"
                  value={settings.smtp_user || ''}
                  onChange={(e) => setSettings({ ...settings, smtp_user: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-white border border-slate-200 text-sm text-[#092328]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">SMTP Password / App Password</label>
                <div className="relative">
                  <input
                    type={showSmtpPass ? 'text' : 'password'}
                    placeholder="••••••••••••"
                    value={settings.smtp_pass || ''}
                    onChange={(e) => setSettings({ ...settings, smtp_pass: e.target.value })}
                    className="w-full p-2.5 pr-10 rounded-xl bg-white border border-slate-200 text-sm text-[#092328]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSmtpPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    title={showSmtpPass ? 'Hide password' : 'Show password'}
                  >
                    {showSmtpPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">From Name &amp; Email</label>
                <input
                  type="text"
                  placeholder="MyBDPhone <noreply@mybdphone.com>"
                  value={settings.mail_from || ''}
                  onChange={(e) => setSettings({ ...settings, mail_from: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-white border border-slate-200 text-sm text-[#092328]"
                />
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200">
                <div>
                  <div className="text-xs font-bold text-[#092328]">Use SSL/TLS (Port 465)</div>
                  <div className="text-[11px] text-slate-500">Turn ON for port 465, OFF for port 587 (STARTTLS)</div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      smtp_secure: settings.smtp_secure === 'true' ? 'false' : 'true',
                    })
                  }
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                    settings.smtp_secure === 'true' ? 'bg-[#12544F]' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.smtp_secure === 'true' ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl font-bold text-sm bg-[#12544F] text-white hover:bg-[#092328] shadow-xs flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Settings'}</span>
            </button>
          </div>
        </form>
      </div>

    </div>
  );
};

