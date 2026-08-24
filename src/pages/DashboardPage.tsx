import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Stock, PortfolioSummary, Order } from '../types';
import { StockCard } from '../components/StockCard';
import { TradeModal } from '../components/TradeModal';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Sparkles,
  PieChart as PieIcon,
  Loader2,
  RefreshCw,
  Eye,
  ShieldAlert,
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

interface DashboardPageProps {
  onNavigate: (tab: string, stockId?: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();

  const [portfolio, setPortfolio] = useState<PortfolioSummary | null>(null);
  const [topStocks, setTopStocks] = useState<Stock[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedStockForTrade, setSelectedStockForTrade] = useState<Stock | null>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [portRes, stocksRes, ordersRes] = await Promise.all([
        api.getPortfolio(),
        api.getStocks({ sort: 'views' }),
        api.getOrders(),
      ]);

      setPortfolio(portRes.portfolio);
      setTopStocks(stocksRes.stocks.slice(0, 6));
      setRecentOrders(ordersRes.orders.slice(0, 5));
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const totalPortfolioValue = portfolio ? portfolio.totalNetWorth : (user?.balance || 100000);
  const availableBalance = user?.balance || 0;
  const totalProfitLoss = portfolio?.totalProfitLoss || 0;
  const totalProfitLossPercent = portfolio?.totalProfitLossPercent || 0;
  const todayChange = portfolio?.todayTotalChange || 0;

  // Mock performance curve based on portfolio value
  const baseValue = totalPortfolioValue * 0.96;
  const portfolioHistory = [
    { time: '09:15', value: Math.round(baseValue) },
    { time: '10:30', value: Math.round(baseValue * 1.01) },
    { time: '12:00', value: Math.round(baseValue * 0.995) },
    { time: '13:30', value: Math.round(baseValue * 1.025) },
    { time: '14:45', value: Math.round(baseValue * 1.035) },
    { time: '15:30', value: Math.round(totalPortfolioValue) },
  ];

  if (loading && !portfolio) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        <span className="text-sm font-medium text-slate-500">Loading your simulated investment dashboard...</span>
      </div>
    );
  }

  return (
    <div id="user-dashboard-view" className="space-y-8 animate-in fade-in">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 text-white p-6 sm:p-8 rounded-3xl shadow-xl relative overflow-hidden">
        {/* Background ambient shape */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

        <div className="relative z-10">
          <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs tracking-wider uppercase mb-1">
            <Sparkles className="w-4 h-4" />
            <span>Simulated Investment Portfolio</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Welcome, {user?.name || 'Trader'}!
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl">
            Track your simulated stock holdings, trade blue-chips with instant order execution, and test your trading strategies.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-2">
          <button
            onClick={() => onNavigate('markets')}
            className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md transition-all flex items-center gap-2 shrink-0"
          >
            <TrendingUp className="w-4 h-4" />
            Explore Markets
          </button>
          <button
            onClick={fetchDashboardData}
            title="Refresh Market Prices"
            className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 4 Core Financial Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Total Portfolio Value */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Portfolio Value</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <PieIcon className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 tracking-tight">
            ₹{totalPortfolioValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-slate-500 mt-1 flex items-center gap-1 font-medium">
            <span>Invested: ₹{(portfolio?.totalInvested || 0).toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* Available Balance */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Available Balance</span>
            <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 tracking-tight">
            ₹{availableBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-slate-500 mt-1 flex items-center gap-1 font-medium">
            <span>Unallocated practice cash</span>
          </div>
        </div>

        {/* Today's Change */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Today's P&L</span>
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                todayChange >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
              }`}
            >
              {todayChange >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            </div>
          </div>
          <div
            className={`text-2xl font-black tracking-tight ${
              todayChange >= 0 ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {todayChange >= 0 ? '+' : ''}₹{todayChange.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-slate-500 mt-1 font-medium">
            Daily simulated market change
          </div>
        </div>

        {/* Total Profit/Loss */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Total Profit / Loss</span>
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                totalProfitLoss >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
              }`}
            >
              {totalProfitLoss >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            </div>
          </div>
          <div
            className={`text-2xl font-black tracking-tight ${
              totalProfitLoss >= 0 ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {totalProfitLoss >= 0 ? '+' : ''}₹{totalProfitLoss.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-xs font-semibold mt-1 flex items-center gap-1">
            <span className={totalProfitLossPercent >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
              {totalProfitLossPercent >= 0 ? '+' : ''}
              {totalProfitLossPercent.toFixed(2)}%
            </span>
            <span className="text-slate-400 font-normal">all-time returns</span>
          </div>
        </div>
      </div>

      {/* Portfolio Trend Performance & Holdings Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Chart */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">Simulated Portfolio Trajectory</h2>
              <p className="text-xs text-slate-500">Live aggregated performance curve</p>
            </div>
            <button
              onClick={() => onNavigate('portfolio')}
              className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
            >
              View Full Portfolio
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={portfolioHistory} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="portGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}`} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-slate-900 text-white px-3 py-2 rounded-lg text-xs font-mono">
                          <span className="text-slate-400">{payload[0].payload.time}: </span>
                          <span className="font-bold text-emerald-400">
                            ₹{Number(payload[0].value).toLocaleString('en-IN')}
                          </span>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2.5} fill="url(#portGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Current Holdings Summary */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">Active Holdings</h2>
              <span className="text-xs font-bold px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md">
                {portfolio?.holdings.length || 0} Assets
              </span>
            </div>

            {(!portfolio?.holdings || portfolio.holdings.length === 0) ? (
              <div className="text-center py-10 text-slate-400">
                <ShieldAlert className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                <p className="text-xs">No active stock holdings yet.</p>
                <button
                  onClick={() => onNavigate('markets')}
                  className="mt-3 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-emerald-600 transition-colors"
                >
                  Buy Your First Stock
                </button>
              </div>
            ) : (
              <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                {portfolio.holdings.map((h) => (
                  <div
                    key={h._id}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition-colors"
                  >
                    <div>
                      <div className="font-bold text-slate-900 text-sm">{h.stockSymbol}</div>
                      <div className="text-xs text-slate-500">{h.quantity} shares &bull; Avg ₹{h.averageBuyPrice}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-slate-900 text-sm">
                        ₹{h.currentValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </div>
                      <div
                        className={`text-xs font-semibold ${
                          h.profitLoss >= 0 ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {h.profitLoss >= 0 ? '+' : ''}₹{h.profitLoss.toFixed(2)} ({h.profitLossPercent.toFixed(1)}%)
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => onNavigate('portfolio')}
            className="w-full mt-4 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-xs transition-colors text-center"
          >
            Manage All Holdings
          </button>
        </div>
      </div>

      {/* Top Admin-Configured Stocks */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Active Market Stocks</h2>
            <p className="text-xs text-slate-500">Live prices configured directly from the admin platform</p>
          </div>
          <button
            onClick={() => onNavigate('markets')}
            className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
          >
            View All Markets
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {topStocks.map((stock) => (
            <StockCard
              key={stock._id}
              stock={stock}
              onSelect={() => onNavigate('stock-detail', stock._id)}
              onTrade={(stk) => setSelectedStockForTrade(stk)}
            />
          ))}
        </div>
      </div>

      {/* Recent Orders */}
      {recentOrders.length > 0 && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Recent Orders</h2>
            <button
              onClick={() => onNavigate('orders')}
              className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
            >
              Order Book
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Stock</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Quantity</th>
                  <th className="py-3 px-4">Execution Price</th>
                  <th className="py-3 px-4">Total Value</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {recentOrders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 text-slate-500 font-mono">
                      {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">{ord.stockSymbol}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                          ord.type === 'BUY' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                        }`}
                      >
                        {ord.type}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono">{ord.quantity}</td>
                    <td className="py-3 px-4 font-mono">₹{ord.price.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      ₹{ord.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {ord.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Trade Modal */}
      {selectedStockForTrade && (
        <TradeModal
          isOpen={!!selectedStockForTrade}
          onClose={() => setSelectedStockForTrade(null)}
          stock={selectedStockForTrade}
          userHolding={portfolio?.holdings.find((h) => h.stockId === selectedStockForTrade._id) || null}
          onTradeSuccess={() => fetchDashboardData()}
        />
      )}
    </div>
  );
};
