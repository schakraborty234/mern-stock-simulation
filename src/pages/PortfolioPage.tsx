import React, { useState, useEffect } from 'react';
import { PortfolioSummary, Holding, Stock } from '../types';
import { api } from '../services/api';
import { TradeModal } from '../components/TradeModal';
import { useAuth } from '../context/AuthContext';
import {
  Briefcase,
  TrendingUp,
  TrendingDown,
  PieChart,
  Wallet,
  ArrowUpRight,
  Loader2,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react';

interface PortfolioPageProps {
  onNavigateToStock: (stockId: string) => void;
  onExploreMarkets: () => void;
}

export const PortfolioPage: React.FC<PortfolioPageProps> = ({
  onNavigateToStock,
  onExploreMarkets,
}) => {
  const { user } = useAuth();
  const [portfolio, setPortfolio] = useState<PortfolioSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedHoldingForSell, setSelectedHoldingForSell] = useState<Holding | null>(null);

  const fetchPortfolio = async () => {
    try {
      setLoading(true);
      const res = await api.getPortfolio();
      setPortfolio(res.portfolio);
    } catch (err) {
      console.error('Error fetching portfolio:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPortfolio();
  }, []);

  if (loading && !portfolio) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        <span className="text-sm text-slate-500">Loading your portfolio holdings...</span>
      </div>
    );
  }

  const holdings = portfolio?.holdings || [];
  const totalInvested = portfolio?.totalInvested || 0;
  const totalCurrentValue = portfolio?.totalCurrentValue || 0;
  const totalProfitLoss = portfolio?.totalProfitLoss || 0;
  const totalProfitLossPercent = portfolio?.totalProfitLossPercent || 0;
  const todayChange = portfolio?.todayTotalChange || 0;

  return (
    <div id="portfolio-view" className="space-y-6 animate-in fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Investment Portfolio
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time simulated valuation of your stock holdings and position returns.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchPortfolio}
            title="Refresh Portfolio"
            className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors shadow-xs"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={onExploreMarkets}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white font-bold text-xs shadow-xs transition-colors flex items-center gap-2"
          >
            <ShoppingBag className="w-4 h-4" />
            Trade More Stocks
          </button>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Investment */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Investment</span>
          <div className="text-2xl font-black text-slate-900 mt-1 tracking-tight">
            ₹{totalInvested.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-slate-500 mt-1">Principal capital invested</div>
        </div>

        {/* Current Value */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Current Value</span>
          <div className="text-2xl font-black text-slate-900 mt-1 tracking-tight">
            ₹{totalCurrentValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-slate-500 mt-1">{holdings.length} Active stock positions</div>
        </div>

        {/* Total Profit/Loss */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Profit / Loss</span>
          <div
            className={`text-2xl font-black mt-1 tracking-tight ${
              totalProfitLoss >= 0 ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {totalProfitLoss >= 0 ? '+' : ''}₹{totalProfitLoss.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div
            className={`text-xs font-bold mt-1 ${
              totalProfitLossPercent >= 0 ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {totalProfitLossPercent >= 0 ? '+' : ''}
            {totalProfitLossPercent.toFixed(2)}% Overall Returns
          </div>
        </div>

        {/* Today's Change */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Today's P/L</span>
          <div
            className={`text-2xl font-black mt-1 tracking-tight ${
              todayChange >= 0 ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {todayChange >= 0 ? '+' : ''}₹{todayChange.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-slate-500 mt-1">Daily mark-to-market</div>
        </div>
      </div>

      {/* Holdings Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Stock Holdings</h2>
            <p className="text-xs text-slate-500">Live breakdown of individual positions in your portfolio</p>
          </div>
          <div className="text-xs font-bold px-3 py-1 bg-slate-100 rounded-full text-slate-700">
            {holdings.length} Holdings
          </div>
        </div>

        {holdings.length === 0 ? (
          <div className="text-center py-16 px-4">
            <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">Your portfolio is currently empty</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              You have ₹{(user?.balance || 0).toLocaleString('en-IN')} available. Explore the markets and simulate your first trade.
            </p>
            <button
              onClick={onExploreMarkets}
              className="mt-4 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white font-bold text-xs shadow-xs transition-colors"
            >
              Explore Stocks Now
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-4">Stock</th>
                  <th className="py-3.5 px-4">Quantity</th>
                  <th className="py-3.5 px-4">Avg Price</th>
                  <th className="py-3.5 px-4">Current Price</th>
                  <th className="py-3.5 px-4">Invested</th>
                  <th className="py-3.5 px-4">Current Value</th>
                  <th className="py-3.5 px-4">Profit / Loss</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {holdings.map((h) => {
                  const isProfit = h.profitLoss >= 0;
                  return (
                    <tr key={h._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-4 px-4">
                        <button
                          onClick={() => onNavigateToStock(h.stockId)}
                          className="flex items-center gap-2.5 text-left group"
                        >
                          <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-xs group-hover:bg-emerald-600 transition-colors shrink-0">
                            {h.stockSymbol.slice(0, 3)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors text-sm">
                              {h.stockSymbol}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate max-w-[140px] sm:max-w-xs">
                              {h.stockName}
                            </div>
                          </div>
                        </button>
                      </td>
                      <td className="py-4 px-4 font-bold font-mono text-slate-900 text-sm">{h.quantity}</td>
                      <td className="py-4 px-4 font-mono">₹{h.averageBuyPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      <td className="py-4 px-4 font-mono font-bold text-slate-900">
                        ₹{h.currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-4 px-4 font-mono">₹{h.totalInvested.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      <td className="py-4 px-4 font-mono font-bold text-slate-900">
                        ₹{h.currentValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-4 px-4">
                        <div
                          className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded text-xs ${
                            isProfit ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                          }`}
                        >
                          {isProfit ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                          {isProfit ? '+' : ''}₹{h.profitLoss.toLocaleString('en-IN', { minimumFractionDigits: 2 })} (
                          {isProfit ? '+' : ''}
                          {h.profitLossPercent.toFixed(2)}%)
                        </div>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onNavigateToStock(h.stockId)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                            title="View Stock Chart"
                          >
                            <ArrowUpRight className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setSelectedHoldingForSell(h)}
                            className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition-colors"
                          >
                            SELL
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Trade Modal in SELL mode */}
      {selectedHoldingForSell && (
        <TradeModal
          isOpen={!!selectedHoldingForSell}
          onClose={() => setSelectedHoldingForSell(null)}
          stock={
            {
              _id: selectedHoldingForSell.stockId,
              symbol: selectedHoldingForSell.stockSymbol,
              name: selectedHoldingForSell.stockName,
              price: selectedHoldingForSell.currentPrice,
              sector: 'Portfolio',
              change: 0,
              changePercent: 0,
              direction: selectedHoldingForSell.stockDirection,
              isVisible: true,
              isActive: true,
              viewsCount: 0,
              description: '',
              createdAt: '',
              updatedAt: '',
            } as Stock
          }
          initialType="SELL"
          userHolding={selectedHoldingForSell}
          onTradeSuccess={() => fetchPortfolio()}
        />
      )}
    </div>
  );
};
