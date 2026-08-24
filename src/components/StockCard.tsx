import React from 'react';
import { Stock } from '../types';
import { TrendingUp, TrendingDown, Minus, ArrowUpRight } from 'lucide-react';

interface StockCardProps {
  stock: Stock;
  onTrade?: (stock: Stock) => void;
  onSelect?: (stock: Stock) => void;
}

export const StockCard: React.FC<StockCardProps> = ({ stock, onTrade, onSelect }) => {
  const isUp = stock.direction === 'up' || (stock.direction === 'neutral' && stock.change >= 0);
  const isDown = stock.direction === 'down' || (!isUp && stock.change < 0);

  return (
    <div
      id={`stock-card-${stock.symbol}`}
      className="group bg-white rounded-2xl p-5 border border-slate-200/90 hover:border-slate-300 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between"
    >
      <div>
        {/* Top Header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-sm tracking-wider group-hover:bg-emerald-600 transition-colors shrink-0">
              {stock.symbol.slice(0, 3)}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-900 text-base group-hover:text-emerald-700 transition-colors">
                  {stock.symbol}
                </span>
                <span className="text-[10px] font-semibold text-slate-500 uppercase px-1.5 py-0.5 bg-slate-100 rounded">
                  {stock.sector}
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate max-w-[180px] sm:max-w-[200px]" title={stock.name}>
                {stock.name}
              </p>
            </div>
          </div>

          <button
            onClick={() => onSelect && onSelect(stock)}
            className="text-slate-400 hover:text-slate-900 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            title="View Details"
          >
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        {/* Price & Direction */}
        <div className="mt-4 flex items-baseline justify-between">
          <div>
            <div className="text-xs text-slate-400 font-medium">Market Price</div>
            <div className="text-xl font-extrabold text-slate-900 tracking-tight">
              ₹{stock.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </div>
          </div>

          <div className="text-right">
            <div
              className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${
                isUp
                  ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                  : isDown
                  ? 'bg-rose-50 text-rose-600 border border-rose-200'
                  : 'bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              {isUp && <TrendingUp className="w-3.5 h-3.5" />}
              {isDown && <TrendingDown className="w-3.5 h-3.5" />}
              {!isUp && !isDown && <Minus className="w-3.5 h-3.5" />}
              <span>
                {stock.change >= 0 ? '+' : ''}
                {stock.change.toFixed(2)} ({stock.changePercent >= 0 ? '+' : ''}
                {stock.changePercent.toFixed(2)}%)
              </span>
            </div>
            <div className="text-[11px] text-slate-400 mt-1">
              Direction: <span className="font-semibold text-slate-600 uppercase">{stock.direction}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-5 pt-3 border-t border-slate-100 flex items-center gap-2">
        <button
          onClick={() => onSelect && onSelect(stock)}
          className="flex-1 py-2 px-3 text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors text-center"
        >
          View Chart
        </button>
        <button
          onClick={() => onTrade && onTrade(stock)}
          className="flex-1 py-2 px-3 text-xs font-bold text-white bg-slate-900 hover:bg-emerald-600 rounded-xl shadow-xs transition-colors text-center"
        >
          Trade
        </button>
      </div>
    </div>
  );
};
