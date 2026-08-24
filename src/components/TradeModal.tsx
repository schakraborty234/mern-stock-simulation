import React, { useState, useEffect } from 'react';
import { Stock, Holding } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { X, TrendingUp, TrendingDown, Wallet, ShieldCheck, Loader2 } from 'lucide-react';

interface TradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  stock: Stock;
  initialType?: 'BUY' | 'SELL';
  userHolding?: Holding | null;
  onTradeSuccess?: () => void;
}

export const TradeModal: React.FC<TradeModalProps> = ({
  isOpen,
  onClose,
  stock,
  initialType = 'BUY',
  userHolding,
  onTradeSuccess,
}) => {
  const { user, refreshUser } = useAuth();
  const { success, error: toastError } = useToast();

  const [tradeType, setTradeType] = useState<'BUY' | 'SELL'>(initialType);
  const [quantity, setQuantity] = useState<number>(1);
  const [submitting, setSubmitting] = useState<boolean>(false);

  useEffect(() => {
    setTradeType(initialType);
    setQuantity(1);
  }, [initialType, isOpen]);

  if (!isOpen) return null;

  const currentPrice = stock.price;
  const totalCost = Math.round(quantity * currentPrice * 100) / 100;
  const userBalance = user?.balance || 0;
  const holdingQty = userHolding?.quantity || 0;

  // Max calculations
  const maxAffordableBuy = currentPrice > 0 ? Math.floor(userBalance / currentPrice) : 0;
  const maxSellQty = holdingQty;

  const canExecute = tradeType === 'BUY'
    ? (quantity > 0 && totalCost <= userBalance)
    : (quantity > 0 && quantity <= holdingQty);

  const handleExecuteTrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canExecute || submitting) return;

    try {
      setSubmitting(true);
      if (tradeType === 'BUY') {
        const res = await api.buyStock(stock._id, quantity);
        success(res.message || `Successfully purchased ${quantity} shares of ${stock.symbol}!`);
      } else {
        const res = await api.sellStock(stock._id, quantity);
        success(res.message || `Successfully sold ${quantity} shares of ${stock.symbol}!`);
      }

      await refreshUser();
      if (onTradeSuccess) {
        onTradeSuccess();
      }
      onClose();
    } catch (err: any) {
      toastError(err.message || `Failed to execute ${tradeType} order.`);
    } finally {
      setSubmitting(false);
    }
  };

  const setPresetQuantity = (qty: number) => {
    if (qty > 0) setQuantity(qty);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div
        id="trade-modal"
        className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
              {stock.symbol.slice(0, 3)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-base">{stock.symbol}</span>
                <span className="text-xs text-slate-500 font-medium px-2 py-0.5 bg-slate-200/60 rounded-md">
                  {stock.sector}
                </span>
              </div>
              <div className="text-xs text-slate-500 truncate max-w-xs">{stock.name}</div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Buttons (BUY / SELL) */}
        <div className="p-6">
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl mb-6">
            <button
              type="button"
              id="trade-tab-buy"
              onClick={() => setTradeType('BUY')}
              className={`py-2.5 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${
                tradeType === 'BUY'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              BUY {stock.symbol}
            </button>
            <button
              type="button"
              id="trade-tab-sell"
              onClick={() => setTradeType('SELL')}
              className={`py-2.5 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${
                tradeType === 'SELL'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TrendingDown className="w-4 h-4" />
              SELL {stock.symbol}
            </button>
          </div>

          <form onSubmit={handleExecuteTrade} className="space-y-4">
            {/* Price & Balance Info */}
            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div>
                <span className="text-xs text-slate-400 font-medium">Market Execution Price</span>
                <div className="text-lg font-bold text-slate-900 mt-0.5">
                  ₹{currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
              </div>
              <div>
                <span className="text-xs text-slate-400 font-medium">
                  {tradeType === 'BUY' ? 'Available Balance' : 'Current Holdings'}
                </span>
                <div className="text-lg font-bold text-slate-900 mt-0.5 flex items-center gap-1.5">
                  {tradeType === 'BUY' ? (
                    <>
                      <Wallet className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>₹{userBalance.toLocaleString('en-IN')}</span>
                    </>
                  ) : (
                    <span>{holdingQty} Shares</span>
                  )}
                </div>
              </div>
            </div>

            {/* Quantity Input */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Shares Quantity
                </label>
                {tradeType === 'BUY' ? (
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, maxAffordableBuy))}
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                  >
                    Max Buy ({maxAffordableBuy})
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, maxSellQty))}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-700"
                  >
                    Max Sell ({maxSellQty})
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-11 h-11 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-lg transition-colors"
                >
                  -
                </button>
                <input
                  id="trade-quantity-input"
                  type="number"
                  min="1"
                  max={tradeType === 'BUY' ? maxAffordableBuy || 1 : holdingQty || 1}
                  value={quantity || ''}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="flex-1 h-11 px-4 text-center font-bold text-lg text-slate-900 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-slate-900 focus:outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-11 h-11 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-lg transition-colors"
                >
                  +
                </button>
              </div>

              {/* Quick Presets */}
              <div className="flex items-center gap-2 mt-2">
                {[1, 5, 10, 25, 50].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setPresetQuantity(preset)}
                    className="px-2.5 py-1 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-md transition-colors"
                  >
                    +{preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Total Calculation */}
            <div className="p-4 rounded-xl bg-slate-900 text-white flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-400">Estimated Total Order Value</div>
                <div className="text-xl font-bold tracking-tight text-emerald-400 mt-0.5">
                  ₹{totalCost.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
              </div>
              <div className="text-right text-xs text-slate-400 font-mono">
                {quantity} × ₹{currentPrice}
              </div>
            </div>

            {/* Validation Notice */}
            {tradeType === 'BUY' && totalCost > userBalance && (
              <div className="text-xs text-rose-600 font-medium bg-rose-50 p-3 rounded-lg border border-rose-200">
                Insufficient practice balance. You need ₹{(totalCost - userBalance).toLocaleString('en-IN')} more to place this order.
              </div>
            )}
            {tradeType === 'SELL' && quantity > holdingQty && (
              <div className="text-xs text-rose-600 font-medium bg-rose-50 p-3 rounded-lg border border-rose-200">
                You only hold {holdingQty} shares in your portfolio.
              </div>
            )}

            {/* Submit Button */}
            <button
              id="execute-trade-submit"
              type="submit"
              disabled={!canExecute || submitting}
              className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 ${
                tradeType === 'BUY'
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none'
                  : 'bg-rose-600 hover:bg-rose-700 text-white disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none'
              }`}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Executing Simulation Trade...
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  Confirm Simulated {tradeType} Order
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
