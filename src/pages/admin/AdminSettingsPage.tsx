import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { PlatformSettings } from '../../types';
import { useToast } from '../../context/ToastContext';
import {
  Settings,
  Bell,
  Save,
  RotateCcw,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  Loader2,
} from 'lucide-react';

export const AdminSettingsPage: React.FC = () => {
  const { success, error: toastError } = useToast();

  const [settings, setSettings] = useState<PlatformSettings>({
    platformNotice: 'Simulated Paper Trading Environment. All stock prices & chart graphs are controlled by the Admin.',
    isNoticeActive: true,
    allowRegistration: true,
    defaultStartingBalance: 100000,
  });

  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [resetting, setResetting] = useState<boolean>(false);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await api.getAdminSettings();
      if (res.settings) {
        setSettings(res.settings);
      }
    } catch (err: any) {
      toastError(err.message || 'Failed to load platform settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await api.updateAdminSettings(settings);
      success(res.message || 'Platform settings updated successfully!');
      if (res.settings) setSettings(res.settings);
    } catch (err: any) {
      toastError(err.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDatabase = async () => {
    if (
      !window.confirm(
        'WARNING: This will reset all stocks, chart curves, orders, holdings, and users back to default initial seed data. Are you sure?'
      )
    ) {
      return;
    }

    try {
      setResetting(true);
      const res = await api.resetDatabase();
      success(res.message || 'Database reset to initial demo state!');
      window.location.reload();
    } catch (err: any) {
      toastError(err.message || 'Failed to reset database');
    } finally {
      setResetting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-slate-400 gap-2">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        <span className="text-sm">Loading system settings...</span>
      </div>
    );
  }

  return (
    <div id="admin-settings-view" className="max-w-4xl mx-auto space-y-6 animate-in fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Platform Configuration
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Customize platform notices, user registration rules, and simulation parameters.
        </p>
      </div>

      {/* Main Settings Form */}
      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Notice Banner Editor */}
        <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-md space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-800">
            <Bell className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-bold text-white">Broadcast Simulation Notice Banner</h2>
          </div>

          <p className="text-xs text-slate-400">
            This disclaimer message is displayed prominently at the top of every trader's screen to ensure transparent educational simulation disclosure.
          </p>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
              Notice Text Content
            </label>
            <textarea
              rows={3}
              value={settings.platformNotice}
              onChange={(e) => setSettings({ ...settings, platformNotice: e.target.value })}
              className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer text-xs font-bold text-slate-300">
            <input
              type="checkbox"
              checked={settings.isNoticeActive}
              onChange={(e) => setSettings({ ...settings, isNoticeActive: e.target.checked })}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-950 border-slate-800"
            />
            <span>Enable Announcement Banner on Trader Interface</span>
          </label>
        </div>

        {/* Account & Cash Defaults */}
        <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-md space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-800">
            <Settings className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-bold text-white">Simulation Defaults</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                Default Starting Balance for New Traders (₹)
              </label>
              <input
                type="number"
                step="1000"
                value={settings.defaultStartingBalance}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    defaultStartingBalance: parseFloat(e.target.value) || 100000,
                  })
                }
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl font-mono text-sm text-emerald-400 font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center pt-6">
              <label className="flex items-center gap-2.5 cursor-pointer text-xs font-bold text-slate-300">
                <input
                  type="checkbox"
                  checked={settings.allowRegistration}
                  onChange={(e) => setSettings({ ...settings, allowRegistration: e.target.checked })}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-950 border-slate-800"
                />
                <span>Allow Public Trader Registrations</span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end pt-4 border-t border-slate-800">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md transition-all flex items-center gap-2"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Platform Settings
            </button>
          </div>
        </div>
      </form>

      {/* Danger Zone: Reset Database */}
      <div className="bg-rose-950/30 rounded-3xl p-6 sm:p-8 border border-rose-900/50 shadow-md space-y-4">
        <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
          <ShieldAlert className="w-5 h-5" />
          <span>Danger Zone: Database Reset</span>
        </div>

        <p className="text-xs text-rose-200/80 leading-relaxed">
          Restore all 8 stock blue-chip models (TCS, INFY, RELIANCE, HDFCBANK, ICICIBANK, TATAMOTORS, HINDUNILVR, LT), reconstruct all default Recharts coordinate timelines, and restore default practice balances.
        </p>

        <button
          onClick={handleResetDatabase}
          disabled={resetting}
          className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 disabled:opacity-50"
        >
          {resetting ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />}
          Reset All Data to Demo Benchmarks
        </button>
      </div>
    </div>
  );
};
