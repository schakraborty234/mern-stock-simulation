import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { UserLayout } from './layouts/UserLayout';
import { AdminLayout } from './layouts/AdminLayout';

// Auth Pages
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

// User Pages
import { DashboardPage } from './pages/DashboardPage';
import { MarketsPage } from './pages/MarketsPage';
import { StockDetailPage } from './pages/StockDetailPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { OrdersPage } from './pages/OrdersPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { ProfilePage } from './pages/ProfilePage';

// Admin Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { ManageStocksPage } from './pages/admin/ManageStocksPage';
import { ManageChartsPage } from './pages/admin/ManageChartsPage';
import { ManageUsersPage } from './pages/admin/ManageUsersPage';
import { ManageOrdersPage } from './pages/admin/ManageOrdersPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

const AppContent: React.FC = () => {
  const { user, loading, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedStockId, setSelectedStockId] = useState<string>('');
  const [adminChartStockId, setAdminChartStockId] = useState<string>('');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white gap-3">
        <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-black text-2xl shadow-xl animate-pulse">
          ₹
        </div>
        <div className="text-sm font-bold text-slate-300">Initializing StockInvest Simulation Engine...</div>
      </div>
    );
  }

  // If user is not logged in, render Login / Register
  if (!user) {
    if (authMode === 'register') {
      return <RegisterPage onSwitchToLogin={() => setAuthMode('login')} />;
    }
    return <LoginPage onSwitchToRegister={() => setAuthMode('register')} />;
  }

  // Handle navigation requests
  const handleNavigate = (tab: string, stockId?: string) => {
    if (stockId) {
      if (tab === 'stock-detail') {
        setSelectedStockId(stockId);
      } else if (tab === 'admin-charts') {
        setAdminChartStockId(stockId);
      }
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Admin section routing
  const isAdminTab = activeTab.startsWith('admin-');

  if (isAdminTab && isAdmin) {
    return (
      <AdminLayout activeTab={activeTab} onTabChange={handleNavigate}>
        {activeTab === 'admin-dashboard' && <AdminDashboardPage onNavigate={handleNavigate} />}
        {activeTab === 'admin-stocks' && (
          <ManageStocksPage onNavigateToChart={(sId) => handleNavigate('admin-charts', sId)} />
        )}
        {activeTab === 'admin-charts' && <ManageChartsPage initialStockId={adminChartStockId} />}
        {activeTab === 'admin-users' && <ManageUsersPage />}
        {activeTab === 'admin-orders' && <ManageOrdersPage />}
        {activeTab === 'admin-settings' && <AdminSettingsPage />}
      </AdminLayout>
    );
  }

  // User standard app layout routing
  return (
    <UserLayout activeTab={activeTab} onTabChange={handleNavigate}>
      {activeTab === 'dashboard' && <DashboardPage onNavigate={handleNavigate} />}
      {activeTab === 'markets' && (
        <MarketsPage onSelectStock={(sId) => handleNavigate('stock-detail', sId)} />
      )}
      {activeTab === 'stock-detail' && (
        <StockDetailPage
          stockId={selectedStockId}
          onBack={() => handleNavigate('markets')}
        />
      )}
      {activeTab === 'portfolio' && (
        <PortfolioPage
          onNavigateToStock={(sId) => handleNavigate('stock-detail', sId)}
          onExploreMarkets={() => handleNavigate('markets')}
        />
      )}
      {activeTab === 'orders' && <OrdersPage />}
      {activeTab === 'transactions' && <TransactionsPage />}
      {activeTab === 'profile' && <ProfilePage />}
    </UserLayout>
  );
};

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
