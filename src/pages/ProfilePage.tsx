import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  User as UserIcon,
  Shield,
  Wallet,
  RotateCcw,
  Key,
  Mail,
  Calendar,
  CheckCircle2,
  Lock,
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, resetBalance } = useAuth();
  const [resetting, setResetting] = useState(false);

  const handleResetBalance = async () => {
    setResetting(true);
    await resetBalance();
    setResetting(false);
  };

  return (
    <div id="profile-view" className="max-w-4xl mx-auto space-y-6 animate-in fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Account Profile & Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Manage your simulated investment account credentials and practice funds.
        </p>
      </div>

      {/* User Info Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-slate-100">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-700 text-white flex items-center justify-center font-black text-2xl shadow-md">
            {user?.name ? user.name.slice(0, 2).toUpperCase() : 'US'}
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-bold text-slate-900">{user?.name}</h2>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full uppercase ${
                  user?.role === 'admin'
                    ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}
              >
                {user?.role === 'admin' ? 'Super Administrator' : 'Demo Trader'}
              </span>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500 mt-1.5 flex-wrap">
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                {user?.email}
              </span>
              <span className="flex items-center gap-1 font-mono">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                Joined: {new Date(user?.createdAt || Date.now()).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
              </span>
            </div>
          </div>
        </div>

        {/* Account Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-6 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
            <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Current Simulated Balance</span>
            <div className="text-2xl font-black text-slate-900 tracking-tight">
              ₹{(user?.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-[11px] text-slate-500">Unrestricted practice paper trading capital.</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
            <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Security Status</span>
            <div className="text-base font-bold text-emerald-600 flex items-center gap-1.5 pt-1">
              <CheckCircle2 className="w-4 h-4" />
              JWT Session Active & Verified
            </div>
            <p className="text-[11px] text-slate-500">Secured via HTTP-only token authorization.</p>
          </div>
        </div>
      </div>

      {/* Practice Funds Reset Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-emerald-600" />
            <h3 className="text-base font-bold text-slate-900">Refill Practice Balance</h3>
          </div>
          <p className="text-xs text-slate-500 mt-1 max-w-lg">
            Need more funds for paper trading? Instantly reset your simulated cash balance back to the default <strong className="text-slate-700">₹1,00,000</strong> without deleting your existing stock holdings.
          </p>
        </div>

        <button
          onClick={handleResetBalance}
          disabled={resetting}
          className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2 shrink-0"
        >
          <RotateCcw className={`w-4 h-4 ${resetting ? 'animate-spin' : ''}`} />
          {resetting ? 'Refilling...' : 'Reset to ₹1,00,000'}
        </button>
      </div>

      {/* Demo Platform Information */}
      <div className="bg-slate-100 p-6 rounded-3xl border border-slate-200 text-xs text-slate-600 space-y-2">
        <div className="font-bold text-slate-800 flex items-center gap-1.5">
          <Shield className="w-4 h-4 text-slate-700" />
          MERN Educational Simulation Environment
        </div>
        <p className="leading-relaxed">
          This full-stack platform uses MongoDB and Express to run a self-contained simulated trading engine. All stock updates, price changes, and chart lines are controlled via the Admin Panel. No external market APIs are called.
        </p>
      </div>
    </div>
  );
};
