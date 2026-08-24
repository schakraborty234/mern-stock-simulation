import React, { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { ChartTimeframe, ChartPoint, StockDirection } from '../types';
import { api } from '../services/api';
import { Loader2, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StockChartProps {
  stockId: string;
  symbol: string;
  currentPrice: number;
  direction?: StockDirection;
  onTimeframeChange?: (tf: ChartTimeframe) => void;
  overridePoints?: ChartPoint[];
  compact?: boolean;
}

const timeframes: ChartTimeframe[] = ['1D', '1W', '1M', '3M', '6M', '1Y'];

export const StockChart: React.FC<StockChartProps> = ({
  stockId,
  symbol,
  currentPrice,
  direction = 'neutral',
  onTimeframeChange,
  overridePoints,
  compact = false,
}) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState<ChartTimeframe>('1D');
  const [points, setPoints] = useState<ChartPoint[]>(overridePoints || []);
  const [loading, setLoading] = useState<boolean>(!overridePoints);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (overridePoints) {
      setPoints(overridePoints);
      setLoading(false);
      return;
    }

    let isMounted = true;
    const fetchChart = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.getChartData(stockId, selectedTimeframe);
        if (isMounted) {
          setPoints(res.points || []);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err.message || 'Failed to load chart points');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchChart();

    return () => {
      isMounted = false;
    };
  }, [stockId, selectedTimeframe, overridePoints]);

  const handleSelectTimeframe = (tf: ChartTimeframe) => {
    setSelectedTimeframe(tf);
    if (onTimeframeChange) {
      onTimeframeChange(tf);
    }
  };

  // Determine chart trend color
  const firstPrice = points.length > 0 ? points[0].price : currentPrice;
  const lastPrice = points.length > 0 ? points[points.length - 1].price : currentPrice;
  const isPositive = lastPrice >= firstPrice;
  
  const strokeColor = direction === 'up' || (direction === 'neutral' && isPositive)
    ? '#10b981' // emerald-500
    : direction === 'down' || (!isPositive)
    ? '#f43f5e' // rose-500
    : '#0ea5e9'; // sky-500

  const gradientId = `chartGrad_${stockId}_${selectedTimeframe}`;

  // Min and Max calculation for nice y-axis scaling
  const prices = points.map((p) => p.price);
  const minPrice = prices.length ? Math.min(...prices) : currentPrice;
  const maxPrice = prices.length ? Math.max(...prices) : currentPrice;
  const padding = (maxPrice - minPrice) * 0.1 || (currentPrice * 0.02) || 1;
  const yDomain = [Math.floor(minPrice - padding), Math.ceil(maxPrice + padding)];

  return (
    <div id={`stock-chart-${symbol}`} className="flex flex-col w-full bg-white rounded-2xl p-4 sm:p-6 border border-slate-200 shadow-sm">
      {/* Chart Header & Timeframe Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Simulated Price Chart ({selectedTimeframe})
          </div>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-2xl font-bold text-slate-900 tracking-tight">
              ₹{lastPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </span>
            {direction === 'up' && (
              <span className="inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
                <TrendingUp className="w-3.5 h-3.5 mr-1" /> Upward
              </span>
            )}
            {direction === 'down' && (
              <span className="inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200">
                <TrendingDown className="w-3.5 h-3.5 mr-1" /> Downward
              </span>
            )}
            {direction === 'neutral' && (
              <span className="inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                <Minus className="w-3.5 h-3.5 mr-1" /> Steady
              </span>
            )}
          </div>
        </div>

        {/* Timeframe Buttons */}
        {!compact && (
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80">
            {timeframes.map((tf) => (
              <button
                key={tf}
                id={`timeframe-btn-${tf.toLowerCase()}`}
                type="button"
                onClick={() => handleSelectTimeframe(tf)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  selectedTimeframe === tf
                    ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Chart Canvas Area */}
      <div className="w-full h-64 sm:h-80 relative flex items-center justify-center">
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-2 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-600" />
            <span className="text-xs">Loading admin-controlled chart data...</span>
          </div>
        ) : error ? (
          <div className="text-center p-6 text-rose-600 text-sm">
            {error}
          </div>
        ) : points.length === 0 ? (
          <div className="text-center p-6 text-slate-400 text-sm">
            No chart data points configured for timeframe <span className="font-semibold">{selectedTimeframe}</span>.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={points} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={strokeColor} stopOpacity={0.25} />
                  <stop offset="95%" stopColor={strokeColor} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis
                dataKey="time"
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                dy={8}
              />
              <YAxis
                domain={yDomain}
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `₹${val}`}
                dx={-5}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload as ChartPoint;
                    return (
                      <div className="bg-slate-900 text-white px-3 py-2 rounded-lg shadow-xl text-xs font-mono border border-slate-700">
                        <div className="text-slate-400 text-[10px] mb-0.5">{data.time}</div>
                        <div className="font-bold text-emerald-400 text-sm">
                          ₹{data.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Area
                type="monotone"
                dataKey="price"
                stroke={strokeColor}
                strokeWidth={2.5}
                fillOpacity={1}
                fill={`url(#${gradientId})`}
                dot={{ r: 3, fill: strokeColor, stroke: '#ffffff', strokeWidth: 1.5 }}
                activeDot={{ r: 6, fill: strokeColor, stroke: '#ffffff', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Chart Footer Indicator */}
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500">
        <div>Points in sequence: <span className="font-semibold text-slate-700">{points.length}</span></div>
        <div className="font-mono text-slate-400">Database Source: Admin Stock Engine</div>
      </div>
    </div>
  );
};
