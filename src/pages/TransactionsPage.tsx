import React, { useState, useEffect } from 'react';
import { Order, PortfolioSummary } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  History,
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  CheckCircle2,
  Loader2,
  CreditCard,
} from 'lucide-react';

export const TransactionsPage: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const res = await api.getOrders();
        setOrders(res.orders || []);
      } catch (err) {
        console.error('Error fetching transactions:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  return (
    <div id="transactions-view" className="space-y-6 animate-in fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Transaction Ledger
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Settlement records for simulated cash debits, credits, and stock trades.
        </p>
      </div>

      {/* Account Balance Summary Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 rounded-3xl shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Settled Cash Balance</div>
            <div className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              ₹{(user?.balance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-400 border-t sm:border-t-0 sm:border-l border-slate-700 pt-3 sm:pt-0 sm:pl-6">
          <div>Simulation Account Status: <span className="font-bold text-emerald-400">ACTIVE</span></div>
          <div className="mt-0.5">Instant Trade Settlement Enabled</div>
        </div>
      </div>

      {/* Transactions List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 font-bold text-sm text-slate-900">
          Financial Activity History
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
            <span className="text-sm">Loading financial records...</span>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 px-4">
            <CreditCard className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No transactions recorded yet</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Simulated trades will automatically create debit and credit ledger records here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {orders.map((ord) => {
              const isBuy = ord.type === 'BUY';
              return (
                <div
                  key={ord._id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isBuy
                          ? 'bg-rose-50 text-rose-600 border border-rose-200'
                          : 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                      }`}
                    >
                      {isBuy ? <ArrowDownLeft className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                        <span>{isBuy ? 'Simulated Buy Order Settlement' : 'Simulated Sell Realization'}</span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${
                            isBuy ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {ord.type}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {ord.quantity} shares of <strong className="text-slate-700">{ord.stockSymbol}</strong> @ ₹{ord.price}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                        {new Date(ord.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })} &bull; ID: {ord._id}
                      </div>
                    </div>
                  </div>

                  <div className="text-left sm:text-right pl-13 sm:pl-0">
                    <div
                      className={`text-base sm:text-lg font-black font-mono ${
                        isBuy ? 'text-rose-600' : 'text-emerald-600'
                      }`}
                    >
                      {isBuy ? '-' : '+'}₹{ord.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                    <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 mt-0.5">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      Settled Instantly
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
