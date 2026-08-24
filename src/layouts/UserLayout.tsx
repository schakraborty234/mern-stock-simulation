import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { SimulationNotice } from '../components/SimulationNotice';
import {
  LayoutDashboard,
  TrendingUp,
  Briefcase,
  Layers,
  History,
  User as UserIcon,
  LogOut,
  ShieldCheck,
  Menu,
  X,
  Wallet,
  RotateCcw,
} from 'lucide-react';

interface UserLayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onOpenTrade?: () => void;
}

export const UserLayout: React.FC<UserLayoutProps> = ({
  children,
  activeTab,
  onTabChange,
}) => {
  const { user, isAdmin, logout, resetBalance } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'markets', label: 'Markets', icon: TrendingUp },
    { id: 'portfolio', label: 'Portfolio', icon: Briefcase },
    { id: 'orders', label: 'Orders', icon: Layers },
    { id: 'transactions', label: 'Transactions', icon: History },
    { id: 'profile', label: 'Profile', icon: UserIcon },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800 antialiased">
      {/* Top Simulation Disclaimer Header */}
      <SimulationNotice />

      {/* Main Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo & Brand */}
            <div className="flex items-center gap-6">
              <button
                onClick={() => onTabChange('dashboard')}
                className="flex items-center gap-2.5 text-left group"
              >
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white flex items-center justify-center font-black text-lg shadow-sm group-hover:scale-105 transition-transform">
                  ₹
                </div>
                <div>
                  <span className="text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-1.5">
                    StockInvest
                    <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded">
                      Sim
                    </span>
                  </span>
                  <div className="text-[10px] font-medium text-slate-400 -mt-0.5">Admin-Controlled Market</div>
                </div>
              </button>

              {/* Desktop Nav Links */}
              <nav className="hidden md:flex items-center gap-1">
                {navigationItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      id={`nav-link-${item.id}`}
                      onClick={() => onTabChange(item.id)}
                      className={`px-3.5 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
                        isActive
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Right Side Info & Actions */}
            <div className="hidden sm:flex items-center gap-3">
              {/* Practice Balance Pill */}
              <div className="flex items-center gap-2 px-3.5 py-1.5 bg-slate-100 border border-slate-200/80 rounded-xl">
                <Wallet className="w-4 h-4 text-emerald-600" />
                <div className="text-left">
                  <div className="text-[10px] font-bold text-slate-500 uppercase leading-none">Available Funds</div>
                  <div className="text-sm font-bold text-slate-900 leading-tight">
                    ₹{(user?.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <button
                  onClick={() => resetBalance()}
                  title="Reset demo practice balance to ₹1,00,000"
                  className="ml-1 text-slate-400 hover:text-emerald-600 transition-colors p-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Switch to Admin Mode if admin */}
              {isAdmin && (
                <button
                  id="switch-to-admin-btn"
                  onClick={() => onTabChange('admin-dashboard')}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 rounded-xl transition-all shadow-xs"
                >
                  <ShieldCheck className="w-4 h-4 text-indigo-600" />
                  Admin Panel
                </button>
              )}

              {/* User Dropdown / Logout */}
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <button
                  onClick={() => onTabChange('profile')}
                  className="flex items-center gap-2 text-left p-1 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-700 font-bold flex items-center justify-center text-xs">
                    {user?.name ? user.name.slice(0, 2).toUpperCase() : 'US'}
                  </div>
                  <div className="hidden lg:block text-xs">
                    <div className="font-bold text-slate-800 truncate max-w-[100px]">{user?.name}</div>
                    <div className="text-[10px] text-slate-400 capitalize">{user?.role}</div>
                  </div>
                </button>

                <button
                  id="user-logout-btn"
                  onClick={() => logout()}
                  title="Logout"
                  className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <div className="flex items-center gap-2 md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 animate-in slide-in-from-top-2">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl mb-3">
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-emerald-600" />
                <span className="text-xs text-slate-500 font-bold">Balance:</span>
                <span className="text-sm font-extrabold text-slate-900">
                  ₹{(user?.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
              <button
                onClick={() => {
                  resetBalance();
                  setMobileMenuOpen(false);
                }}
                className="text-xs text-emerald-600 font-bold hover:underline"
              >
                Reset ₹1L
              </button>
            </div>

            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onTabChange(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                    isActive ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </button>
              );
            })}

            {isAdmin && (
              <button
                onClick={() => {
                  onTabChange('admin-dashboard');
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 mt-2"
              >
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
                Admin Panel
              </button>
            )}

            <button
              onClick={() => {
                logout();
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold text-rose-600 hover:bg-rose-50 mt-4 border-t border-slate-100"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {children}
      </main>

      {/* Footer */}
      {/* Footer */}
<footer className="bg-white border-t border-slate-200 mt-auto py-6">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between text-xs text-slate-500">
    <div>&copy; {new Date().getFullYear()} StockInvest. All rights reserved.</div>
    <div className="flex items-center gap-4">
      <a href="#" className="hover:text-slate-800">Privacy Policy</a>
      <a href="#" className="hover:text-slate-800">Terms of Service</a>
    </div>
  </div>
</footer>
    </div>
  );
};
