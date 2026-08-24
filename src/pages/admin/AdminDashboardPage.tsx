import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { AdminStats, Order, Stock } from '../../types';
import {
  Users,
  BarChart3,
  ShoppingBag,
  TrendingUp,
  TrendingDown,
  Eye,
  ShieldCheck,
  ArrowUpRight,
  RefreshCw,
  Loader2,
  Lock,
  PlusCircle,
  LineChart,
} from 'lucide-react';

interface AdminDashboardPageProps {
  onNavigate: (tab: string, stockId?: string) => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ onNavigate }) => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [mostViewedStocks, setMostViewedStocks] = useState<Stock[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchAdminStats = async () => {
    try {
      setLoading(true);
      const res = await api.getAdminDashboard();
      setStats(res.stats);
      setRecentOrders(res.recentOrders || []);
      setMostViewedStocks(res.mostViewedStocks || []);
    } catch (err) {
      console.error('Error fetching admin dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminStats();
  }, []);

  if (loading && !stats) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        <span className="text-sm">Loading admin analytics & MongoDB telemetry...</span>
      </div>
    );
  }

  return (
    <div id="admin-dashboard-view" className="space-y-8 animate-in fade-in">
      {/* Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Admin Master Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time oversight over simulated stocks, chart configurations, users, and orders.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchAdminStats}
            title="Refresh Analytics"
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors shadow-xs"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={() => onNavigate('admin-stocks')}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            Manage Stocks
          </button>
        </div>
      </div>

      {/* Main Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Users */}
        <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Registered Users</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white tracking-tight">
            {stats?.totalUsers || 0}
          </div>
          <div className="text-xs text-slate-400 mt-1 flex items-center justify-between">
            <span className="text-emerald-400 font-semibold">{stats?.activeUsers || 0} Active</span>
            <span className="text-rose-400">{stats?.blockedUsers || 0} Suspended</span>
          </div>
        </div>

        {/* Total Stocks */}
        <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Stock Catalog</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
              <BarChart3 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white tracking-tight">
            {stats?.totalStocks || 0}
          </div>
          <div className="text-xs text-slate-400 mt-1 flex items-center justify-between">
            <span className="text-emerald-400 font-semibold">{stats?.visibleStocks || 0} Visible to Users</span>
            <span className="text-amber-400">{stats?.hiddenStocks || 0} Hidden</span>
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Simulation Orders</span>
            <div className="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white tracking-tight">
            {stats?.totalOrders || 0}
          </div>
          <div className="text-xs text-slate-400 mt-1 flex items-center justify-between">
            <span className="text-emerald-400">{stats?.buyOrders || 0} Buys</span>
            <span className="text-rose-400">{stats?.sellOrders || 0} Sells</span>
          </div>
        </div>

        {/* Simulated Platform Volume */}
        <div className="bg-slate-900 rounded-2xl p-5 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Gross Traded Volume</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-400 tracking-tight">
            ₹{(stats?.totalSimulatedVolume || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-slate-400 mt-1">Platform simulated turnover</div>
        </div>
      </div>

      {/* Grid: Most Viewed Stocks & Quick Chart Editor Access */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Most Viewed Stocks */}
        <div className="lg:col-span-2 bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Most Popular Stocks (by Views)</h2>
              <p className="text-xs text-slate-400">User interest ranking based on detail page visits</p>
            </div>
            <button
              onClick={() => onNavigate('admin-stocks')}
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              All Stocks
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Stock</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Direction</th>
                  <th className="py-3 px-4">Views</th>
                  <th className="py-3 px-4">Visibility</th>
                  <th className="py-3 px-4 text-right">Chart Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 font-medium text-slate-300">
                {mostViewedStocks.map((stk) => (
                  <tr key={stk._id} className="hover:bg-slate-800/50">
                    <td className="py-3 px-4">
                      <div className="font-bold text-white text-sm">{stk.symbol}</div>
                      <div className="text-[11px] text-slate-400 truncate max-w-xs">{stk.name}</div>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                      ₹{stk.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 uppercase font-bold text-xs">
                      <span
                        className={
                          stk.direction === 'up'
                            ? 'text-emerald-400'
                            : stk.direction === 'down'
                            ? 'text-rose-400'
                            : 'text-slate-400'
                        }
                      >
                        {stk.direction}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono">{stk.viewsCount || 0} visits</td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          stk.isVisible
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {stk.isVisible ? 'Visible' : 'Hidden'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => onNavigate('admin-charts', stk._id)}
                        className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-xs transition-colors"
                      >
                        Edit Chart
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Admin Actions & Direct Navigation */}
        <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-md flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight mb-1">Administrative Actions</h2>
            <p className="text-xs text-slate-400 mb-5">Quick access to essential master controllers</p>

            <div className="space-y-3">
              <button
                onClick={() => onNavigate('admin-stocks')}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-left transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
                    <BarChart3 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-white text-xs group-hover:text-indigo-300">
                      Manage Stock Prices &amp; Status
                    </div>
                    <div className="text-[11px] text-slate-400">Toggle visibility, edit prices &amp; direction</div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                onClick={() => onNavigate('admin-charts')}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-left transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
                    <LineChart className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-white text-xs group-hover:text-emerald-300">
                      Interactive Chart Editor
                    </div>
                    <div className="text-[11px] text-slate-400">Add, edit, or delete timeline price points</div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400" />
              </button>

              <button
                onClick={() => onNavigate('admin-users')}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-left transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-sky-600/20 text-sky-400 flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-white text-xs group-hover:text-sky-300">
                      User Management
                    </div>
                    <div className="text-[11px] text-slate-400">Block users, credit simulation balances</div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-500">
            System status: <span className="font-semibold text-emerald-400">All MongoDB Controllers Online</span>
          </div>
        </div>
      </div>

      {/* Recent Orders across platform */}
      {recentOrders.length > 0 && (
        <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Recent Platform Trades</h2>
              <p className="text-xs text-slate-400">Real-time simulation order stream across all users</p>
            </div>
            <button
              onClick={() => onNavigate('admin-orders')}
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              All Orders
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Stock</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Quantity</th>
                  <th className="py-3 px-4">Execution Price</th>
                  <th className="py-3 px-4">Total Amount</th>
                  <th className="py-3 px-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 font-medium text-slate-300">
                {recentOrders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-slate-800/50">
                    <td className="py-3 px-4">
                      <div className="font-bold text-white">{ord.userName}</div>
                      <div className="text-[11px] text-slate-400">{ord.userEmail}</div>
                    </td>
                    <td className="py-3 px-4 font-bold text-white">{ord.stockSymbol}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                          ord.type === 'BUY'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {ord.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono">{ord.quantity}</td>
                    <td className="py-3 px-4 font-mono">₹{ord.price.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-4 font-mono font-bold text-emerald-400">
                      ₹{ord.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-slate-400 font-mono">
                      {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
