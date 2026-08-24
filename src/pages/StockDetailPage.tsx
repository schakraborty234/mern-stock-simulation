import React, { useState, useEffect } from 'react';
import { Stock, Holding, PortfolioSummary } from '../types';
import { api } from '../services/api';
import { StockChart } from '../components/StockChart';
import { TradeModal } from '../components/TradeModal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Minus,
  Wallet,
  ShieldCheck,
  Building2,
  PieChart,
  BarChart2,
  Layers,
  Loader2,
} from 'lucide-react';

interface StockDetailPageProps {
  stockId: string;
  onBack: () => void;
}

export const StockDetailPage: React.FC<StockDetailPageProps> = ({ stockId, onBack }) => {
  const { user, refreshUser } = useAuth();
  const { success, error: toastError } = useToast();

  const [stock, setStock] = useState<Stock | null>(null);
  const [holding, setHolding] = useState<Holding | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [tradeModalOpen, setTradeModalOpen] = useState<boolean>(false);
  const [tradeType, setTradeType] = useState<'BUY' | 'SELL'>('BUY');

  // Quick inline trading state
  const [inlineQuantity, setInlineQuantity] = useState<number>(1);
  const [submittingTrade, setSubmittingTrade] = useState<boolean>(false);

  const fetchStockAndHolding = async () => {
    try {
      setLoading(true);
      const [stockRes, portRes] = await Promise.all([
        api.getStock(stockId),
        api.getPortfolio().catch(() => ({ portfolio: null })),
      ]);

      setStock(stockRes.stock);
      if (portRes && portRes.portfolio) {
        const found = portRes.portfolio.holdings.find((h) => h.stockId === stockRes.stock._id);
        setHolding(found || null);
      }
    } catch (err: any) {
      console.error('Error loading stock detail:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStockAndHolding();
  }, [stockId]);

  if (loading || !stock) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        <span className="text-sm text-slate-500">Loading stock profile and chart data...</span>
      </div>
    );
  }

  const isUp = stock.direction === 'up' || (stock.direction === 'neutral' && stock.change >= 0);
  const isDown = stock.direction === 'down' || (!isUp && stock.change < 0);

  const currentPrice = stock.price;
  const inlineTotal = Math.round(inlineQuantity * currentPrice * 100) / 100;
  const userBalance = user?.balance || 0;
  const holdingQty = holding?.quantity || 0;

  const handleQuickTrade = async (type: 'BUY' | 'SELL') => {
    if (inlineQuantity <= 0) return;
    try {
      setSubmittingTrade(true);
      if (type === 'BUY') {
        const res = await api.buyStock(stock._id, inlineQuantity);
        success(res.message);
      } else {
        const res = await api.sellStock(stock._id, inlineQuantity);
        success(res.message);
      }
      await refreshUser();
      await fetchStockAndHolding();
    } catch (err: any) {
      toastError(err.message);
    } finally {
      setSubmittingTrade(false);
    }
  };

  return (
    <div id={`stock-detail-${stock.symbol}`} className="space-y-6 animate-in fade-in">
      {/* Back Button & Sector */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Markets
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
            {stock.sector}
          </span>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            Simulated Benchmark
          </span>
        </div>
      </div>

      {/* Stock Hero Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center font-black text-xl tracking-wider shadow-md shrink-0">
            {stock.symbol.slice(0, 3)}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">{stock.symbol}</h1>
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                  isUp
                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                    : isDown
                    ? 'bg-rose-50 text-rose-600 border border-rose-200'
                    : 'bg-slate-100 text-slate-600 border border-slate-200'
                }`}
              >
                {isUp && <TrendingUp className="w-4 h-4" />}
                {isDown && <TrendingDown className="w-4 h-4" />}
                {!isUp && !isDown && <Minus className="w-4 h-4" />}
                <span>
                  {stock.direction === 'up'
                    ? '↑ Market is Up'
                    : stock.direction === 'down'
                    ? '↓ Market is Down'
                    : '— Market is Steady'}
                </span>
              </div>
            </div>
            <div className="text-sm font-medium text-slate-500 mt-1">{stock.name}</div>
          </div>
        </div>

        {/* Big Price Display */}
        <div className="text-left md:text-right border-t md:border-t-0 pt-4 md:pt-0 border-slate-100">
          <div className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            ₹{stock.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </div>
          <div
            className={`text-sm font-bold mt-1 inline-flex items-center gap-1 ${
              isUp ? 'text-emerald-600' : isDown ? 'text-rose-600' : 'text-slate-600'
            }`}
          >
            <span>
              {stock.change >= 0 ? '+' : ''}₹{stock.change.toFixed(2)} ({stock.changePercent >= 0 ? '+' : ''}
              {stock.changePercent.toFixed(2)}%)
            </span>
            <span className="text-slate-400 font-normal text-xs ml-1">Today</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Chart & Trading Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive Stock Chart (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <StockChart
            stockId={stock._id}
            symbol={stock.symbol}
            currentPrice={stock.price}
            direction={stock.direction}
          />

          {/* Key Fundamentals & Statistics */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-slate-500" />
              Simulated Market Statistics
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 font-medium">Day's High</span>
                <div className="text-sm font-bold text-slate-900 mt-0.5">
                  ₹{(stock.dayHigh || stock.price * 1.02).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 font-medium">Day's Low</span>
                <div className="text-sm font-bold text-slate-900 mt-0.5">
                  ₹{(stock.dayLow || stock.price * 0.98).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 font-medium">Volume</span>
                <div className="text-sm font-bold text-slate-900 mt-0.5">{stock.volume || '2.4M'}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 font-medium">Market Cap</span>
                <div className="text-sm font-bold text-slate-900 mt-0.5">{stock.marketCap || '₹10.5L Cr'}</div>
              </div>
            </div>

            {/* Description */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                Company Overview
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">{stock.description}</p>
            </div>
          </div>
        </div>

        {/* Right Column: Order Execution & Holding Status */}
        <div className="space-y-6">
          {/* Active Holding in this stock */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Your Position</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                {holdingQty > 0 ? 'Active Holding' : 'No Holding'}
              </span>
            </div>

            {holdingQty > 0 ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Shares Held:</span>
                  <span className="font-bold text-slate-900 text-sm">{holdingQty}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Average Buy Price:</span>
                  <span className="font-bold text-slate-900">₹{holding?.averageBuyPrice.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Current Value:</span>
                  <span className="font-bold text-slate-900">
                    ₹{(holding?.currentValue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                  <span className="text-slate-500">Position P&L:</span>
                  <span
                    className={`font-extrabold ${
                      (holding?.profitLoss || 0) >= 0 ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {(holding?.profitLoss || 0) >= 0 ? '+' : ''}₹{(holding?.profitLoss || 0).toFixed(2)} (
                    {(holding?.profitLossPercent || 0).toFixed(1)}%)
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-500 text-center py-4 bg-slate-50 rounded-xl">
                You do not currently hold any shares of {stock.symbol}.
              </div>
            )}
          </div>

          {/* Quick Trade Panel */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Simulate Trade</h3>
              <div className="flex items-center gap-1 text-xs text-slate-500">
                <Wallet className="w-3.5 h-3.5 text-emerald-600" />
                <span className="font-bold">₹{userBalance.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Quantity Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
                Quantity
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setInlineQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold flex items-center justify-center transition-colors"
                >
                  -
                </button>
                <input
                  type="number"
                  min="1"
                  value={inlineQuantity || ''}
                  onChange={(e) => setInlineQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="flex-1 h-10 px-3 text-center font-bold text-base bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-slate-900 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setInlineQuantity((q) => q + 1)}
                  className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold flex items-center justify-center transition-colors"
                >
                  +
                </button>
              </div>

              {/* Quick Preset Buttons */}
              <div className="flex items-center gap-1.5 mt-2">
                {[1, 5, 10, 25].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setInlineQuantity(preset)}
                    className="px-2 py-0.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-600 rounded transition-colors"
                  >
                    +{preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Cost Summary Box */}
            <div className="p-3.5 bg-slate-900 text-white rounded-xl flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-slate-400">Order Amount</span>
                <div className="text-lg font-bold text-emerald-400">
                  ₹{inlineTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
              </div>
              <div className="text-right text-[11px] text-slate-400 font-mono">
                {inlineQuantity} @ ₹{stock.price}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                disabled={submittingTrade || inlineTotal > userBalance}
                onClick={() => handleQuickTrade('BUY')}
                className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5"
              >
                {submittingTrade ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <TrendingUp className="w-3.5 h-3.5" />}
                BUY Shares
              </button>

              <button
                type="button"
                disabled={submittingTrade || holdingQty < inlineQuantity}
                onClick={() => handleQuickTrade('SELL')}
                className="py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5"
              >
                {submittingTrade ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <TrendingDown className="w-3.5 h-3.5" />}
                SELL Shares
              </button>
            </div>

            <div className="text-center">
              <button
                onClick={() => {
                  setTradeType('BUY');
                  setTradeModalOpen(true);
                }}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 underline"
              >
                Open Advanced Trade Order Window
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Trade Modal */}
      {tradeModalOpen && (
        <TradeModal
          isOpen={tradeModalOpen}
          onClose={() => setTradeModalOpen(false)}
          stock={stock}
          initialType={tradeType}
          userHolding={holding}
          onTradeSuccess={() => {
            fetchStockAndHolding();
            refreshUser();
          }}
        />
      )}
    </div>
  );
};
