import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Order } from '../../types';
import { useToast } from '../../context/ToastContext';
import {
  ShoppingBag,
  Search,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Loader2,
  Filter,
} from 'lucide-react';

export const ManageOrdersPage: React.FC = () => {
  const { error: toastError } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filterType, setFilterType] = useState<'ALL' | 'BUY' | 'SELL'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.getAdminOrders();
      setOrders(res.orders || []);
    } catch (err: any) {
      toastError(err.message || 'Failed to fetch platform orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const filteredOrders = orders.filter((ord) => {
    const matchesType = filterType === 'ALL' || ord.type === filterType;
    const matchesSearch =
      ord.stockSymbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ord.userName && ord.userName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (ord.userEmail && ord.userEmail.toLowerCase().includes(searchQuery.toLowerCase())) ||
      ord._id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const totalVolume = filteredOrders.reduce((sum, o) => sum + o.total, 0);

  return (
    <div id="manage-orders-view" className="space-y-6 animate-in fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Platform Simulation Orders
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Global ledger of simulated buy/sell trades executed across all platform accounts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchOrders}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Type Tabs */}
        <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
          {(['ALL', 'BUY', 'SELL'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filterType === type
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {type === 'ALL' ? 'All Orders' : `${type} Orders`}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by user, email, stock, or order ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-medium text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>

        {/* Total volume badge */}
        <div className="text-xs text-slate-400 font-mono">
          Filtered Volume: <strong className="text-emerald-400">₹{totalVolume.toLocaleString('en-IN')}</strong>
        </div>
      </div>

      {/* Orders Stream Table */}
      <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-md overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
            <span className="text-sm">Loading simulated transactions...</span>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <ShoppingBag className="w-12 h-12 mx-auto mb-2 text-slate-600" />
            <p className="text-sm font-semibold">No platform orders found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Order ID & Date</th>
                  <th className="py-3.5 px-4">Trader Account</th>
                  <th className="py-3.5 px-4">Stock</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Quantity</th>
                  <th className="py-3.5 px-4">Execution Price</th>
                  <th className="py-3.5 px-4">Total Amount</th>
                  <th className="py-3.5 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 font-medium text-slate-300">
                {filteredOrders.map((ord) => (
                  <tr key={ord._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-mono text-[10px] text-slate-500 uppercase">{ord._id}</div>
                      <div className="text-slate-400 text-xs mt-0.5">
                        {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white">{ord.userName || 'Trader'}</div>
                      <div className="text-[11px] text-slate-400">{ord.userEmail}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-white text-sm">{ord.stockSymbol}</span>
                      <div className="text-[11px] text-slate-400 truncate max-w-[120px]">{ord.stockName}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded text-xs ${
                          ord.type === 'BUY'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {ord.type === 'BUY' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {ord.type}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-white">{ord.quantity}</td>
                    <td className="py-3.5 px-4 font-mono">₹{ord.price.toLocaleString('en-IN')}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-400 text-sm">
                      ₹{ord.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {ord.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
