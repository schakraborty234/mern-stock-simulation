import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Stock, ChartPoint, TimeFrame } from '../../types';
import { useToast } from '../../context/ToastContext';
import {
  LineChart as LineChartIcon,
  Plus,
  Trash2,
  Save,
  Wand2,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  ArrowUp,
  ArrowDown,
  Check,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

interface EditablePoint {
  time: string;
  price: string | number;
  volume?: number;
}

interface ManageChartsPageProps {
  initialStockId?: string;
}

export const ManageChartsPage: React.FC<ManageChartsPageProps> = ({ initialStockId }) => {
  const { success, error: toastError } = useToast();

  const [stocks, setStocks] = useState<Stock[]>([]);
  const [selectedStockId, setSelectedStockId] = useState<string>(initialStockId || '');
  const [selectedTimeframe, setSelectedTimeframe] = useState<TimeFrame>('1D');
  const [points, setPoints] = useState<EditablePoint[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);

  // New point form inputs
  const [newTime, setNewTime] = useState<string>('15:30');
  const [newPrice, setNewPrice] = useState<string>('1000');

  // Quick Generator modal/drawer
  const [showGenTools, setShowGenTools] = useState<boolean>(false);
  const [genTrend, setGenTrend] = useState<'bullish' | 'bearish' | 'volatile' | 'sideways'>('bullish');
  const [genVolatility, setGenVolatility] = useState<number>(2);

  // Fetch stock list first
  useEffect(() => {
    const loadStockList = async () => {
      try {
        const res = await api.getAdminStocks();
        setStocks(res.stocks);
        if (!selectedStockId && res.stocks.length > 0) {
          setSelectedStockId(res.stocks[0]._id);
        }
      } catch (err: any) {
        toastError('Failed to load stock list');
      }
    };
    loadStockList();
  }, []);

  // Fetch chart points whenever stock or timeframe changes
  const loadChartData = async () => {
    if (!selectedStockId) return;
    try {
      setLoading(true);
      const res = await api.getStockChart(selectedStockId, selectedTimeframe);
      const loadedPoints: EditablePoint[] = (res.points || []).map((pt) => ({
        time: pt.time,
        price: pt.price,
        volume: pt.volume || 10000,
      }));
      setPoints(loadedPoints);
      setHasUnsavedChanges(false);
      const currentStock = stocks.find((s) => s._id === selectedStockId);
      if (currentStock) {
        setNewPrice(String(currentStock.price));
      }
    } catch (err: any) {
      toastError(err.message || 'Failed to load chart points');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChartData();
  }, [selectedStockId, selectedTimeframe]);

  const currentStock = stocks.find((s) => s._id === selectedStockId);

  // Add a new point to local state
  const handleAddPoint = () => {
    const parsedPrice = parseFloat(newPrice);
    if (!newTime.trim() || isNaN(parsedPrice)) {
      toastError('Please specify a valid Time and Price (numeric value).');
      return;
    }

    const newPt: EditablePoint = {
      time: newTime.trim(),
      price: parsedPrice,
      volume: 10000,
    };

    setPoints((prev) => [...prev, newPt]);
    setHasUnsavedChanges(true);
    success(`Point added (${newTime} @ ₹${parsedPrice}). Remember to click "Save Chart to Database".`);
  };

  // Update a single point price smoothly (allowing raw typing, backspace, decimals)
  const handleUpdatePointPrice = (index: number, val: string) => {
    setPoints((prev) => {
      const next = [...prev];
      next[index] = {
        ...next[index],
        price: val,
      };
      return next;
    });
    setHasUnsavedChanges(true);
  };

  // Step price by an offset (e.g. +10, -10, +50, -50)
  const handleStepPrice = (index: number, delta: number) => {
    setPoints((prev) => {
      const next = [...prev];
      const currentVal = parseFloat(String(next[index].price)) || 0;
      const newVal = Math.max(0, Math.round((currentVal + delta) * 100) / 100);
      next[index] = {
        ...next[index],
        price: newVal,
      };
      return next;
    });
    setHasUnsavedChanges(true);
  };

  // Format point price on blur
  const handleBlurPointPrice = (index: number) => {
    setPoints((prev) => {
      const next = [...prev];
      const parsed = parseFloat(String(next[index].price));
      if (!isNaN(parsed)) {
        next[index] = {
          ...next[index],
          price: parsed,
        };
      }
      return next;
    });
  };

  // Update a single point time label
  const handleUpdatePointTime = (index: number, val: string) => {
    setPoints((prev) => {
      const next = [...prev];
      next[index] = {
        ...next[index],
        time: val,
      };
      return next;
    });
    setHasUnsavedChanges(true);
  };

  // Delete a point
  const handleDeletePoint = (index: number) => {
    setPoints((prev) => prev.filter((_, i) => i !== index));
    setHasUnsavedChanges(true);
  };

  // Move point up/down
  const handleMovePoint = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === points.length - 1) return;

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    setPoints((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[targetIndex];
      next[targetIndex] = temp;
      return next;
    });
    setHasUnsavedChanges(true);
  };

  // Apply batch percentage shift to all points
  const handleBatchShift = (percent: number) => {
    setPoints((prev) =>
      prev.map((pt) => {
        const p = parseFloat(String(pt.price)) || 0;
        return {
          ...pt,
          price: Math.round(p * (1 + percent / 100) * 100) / 100,
        };
      })
    );
    setHasUnsavedChanges(true);
    success(`Applied ${percent > 0 ? '+' : ''}${percent}% to all points.`);
  };

  // Quick Automated Trend Synthesizer (Generates custom curve points)
  const handleGenerateCurve = () => {
    if (!currentStock) return;
    const base = currentStock.price;
    const timeLabels1D = ['09:15', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '15:30'];
    const timeLabelsOther = ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7', 'Day 8'];
    const labels = selectedTimeframe === '1D' ? timeLabels1D : timeLabelsOther;

    const generated: EditablePoint[] = labels.map((lbl, idx) => {
      const step = idx / (labels.length - 1);
      let factor = 1;

      if (genTrend === 'bullish') {
        factor = 1 + step * (genVolatility / 100) + (Math.random() - 0.4) * 0.005;
      } else if (genTrend === 'bearish') {
        factor = 1 - step * (genVolatility / 100) + (Math.random() - 0.4) * 0.005;
      } else if (genTrend === 'volatile') {
        factor = 1 + Math.sin(step * Math.PI * 3) * (genVolatility / 100) + (Math.random() - 0.5) * 0.004;
      } else {
        factor = 1 + (Math.random() - 0.5) * (genVolatility / 200);
      }

      return {
        time: lbl,
        price: Math.round(base * factor * 100) / 100,
        volume: Math.round(10000 + Math.random() * 50000),
      };
    });

    setPoints(generated);
    setHasUnsavedChanges(true);
    success(`Generated ${genTrend.toUpperCase()} chart curve with ${labels.length} points! Click Save to publish.`);
  };

  // Save to DB via PUT endpoint
  const handleSaveToMongoDB = async () => {
    if (!selectedStockId) return;
    try {
      setSaving(true);
      const cleanPoints = points.map((p) => ({
        time: p.time.trim(),
        price: parseFloat(String(p.price)) || 0,
      }));

      const res = await api.updateAdminChart(selectedStockId, selectedTimeframe, cleanPoints);
      success(res.message || 'Chart data published and saved successfully!');
      setPoints(
        res.points.map((pt) => ({
          time: pt.time,
          price: pt.price,
          volume: 10000,
        }))
      );
      setHasUnsavedChanges(false);

      // Refresh stock list in background to catch any updated stock market price
      api.getAdminStocks().then((sRes) => setStocks(sRes.stocks));
    } catch (err: any) {
      toastError(err.message || 'Failed to save chart to database');
    } finally {
      setSaving(false);
    }
  };

  // Chart rendering data with strictly numeric values
  const chartDataForRender = points.map((pt) => ({
    time: pt.time,
    price: parseFloat(String(pt.price)) || 0,
  }));

  const isUpTrend =
    chartDataForRender.length > 1
      ? chartDataForRender[chartDataForRender.length - 1].price >= chartDataForRender[0].price
      : true;

  const currentLivePrice =
    chartDataForRender.length > 0
      ? chartDataForRender[chartDataForRender.length - 1].price
      : currentStock?.price || 0;

  return (
    <div id="manage-charts-view" className="space-y-6 animate-in fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
            <LineChartIcon className="w-8 h-8 text-indigo-400" />
            Stock Chart Editor
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Edit and customize point-by-point Recharts stock graphs stored in the database.
          </p>
        </div>

        {/* Save Button */}
        <div className="flex items-center gap-3">
          {hasUnsavedChanges && (
            <span className="text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-xl animate-pulse">
              ● Unsaved Changes
            </span>
          )}
          <button
            id="save-chart-to-db-btn"
            onClick={handleSaveToMongoDB}
            disabled={saving}
            className={`px-5 py-2.5 rounded-xl font-extrabold text-xs shadow-lg transition-all flex items-center gap-2 self-start sm:self-auto ${
              hasUnsavedChanges
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 ring-2 ring-emerald-400/50'
                : 'bg-slate-800 hover:bg-slate-700 text-white'
            }`}
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{hasUnsavedChanges ? 'Publish & Save Changes' : 'Save Chart to Database'}</span>
          </button>
        </div>
      </div>

      {/* Stock & Timeframe Selection Bar */}
      <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-md flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Stock dropdown */}
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold uppercase text-slate-400 tracking-wider shrink-0">
            Target Stock:
          </label>
          <select
            id="admin-chart-stock-select"
            value={selectedStockId}
            onChange={(e) => setSelectedStockId(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm font-bold text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          >
            {stocks.map((stk) => (
              <option key={stk._id} value={stk._id}>
                {stk.symbol} — {stk.name} (₹{stk.price.toLocaleString('en-IN')})
              </option>
            ))}
          </select>
        </div>

        {/* Timeframe Selector Buttons */}
        <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 self-start md:self-auto">
          {(['1D', '1W', '1M', '3M', '6M', '1Y'] as TimeFrame[]).map((tf) => (
            <button
              key={tf}
              id={`tf-btn-${tf}`}
              onClick={() => setSelectedTimeframe(tf)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                selectedTimeframe === tf
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* Live Recharts Visualizer Preview */}
      <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs uppercase font-bold text-slate-400 tracking-wider">
              Live Preview & Curve Shape ({selectedTimeframe})
            </div>
            <div className="text-xl font-bold text-white mt-0.5 flex items-center gap-3">
              <span>{currentStock?.symbol || 'STOCK'}</span>
              <span className="text-emerald-400 font-mono font-bold">
                ₹{currentLivePrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
              <span className="text-[11px] text-slate-400 font-normal">
                ({points.length} nodes plotted)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Quick Shift buttons */}
            <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl p-1 gap-1">
              <span className="text-[10px] text-slate-500 uppercase font-bold px-1.5">Shift All:</span>
              <button
                onClick={() => handleBatchShift(5)}
                className="px-2 py-1 rounded bg-slate-800 hover:bg-emerald-500/20 text-emerald-400 text-xs font-bold transition-colors"
                title="Increase all point prices by 5%"
              >
                +5%
              </button>
              <button
                onClick={() => handleBatchShift(-5)}
                className="px-2 py-1 rounded bg-slate-800 hover:bg-rose-500/20 text-rose-400 text-xs font-bold transition-colors"
                title="Decrease all point prices by 5%"
              >
                -5%
              </button>
            </div>

            <button
              onClick={() => setShowGenTools(!showGenTools)}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-indigo-500/30 text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Wand2 className="w-3.5 h-3.5" />
              Pattern Generator
            </button>
          </div>
        </div>

        {/* Quick Generator Bar */}
        {showGenTools && (
          <div className="p-4 bg-slate-950 rounded-2xl border border-indigo-900/50 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 animate-in fade-in">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-xs font-bold text-indigo-300">Preset Trend:</span>
              {(['bullish', 'bearish', 'volatile', 'sideways'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setGenTrend(t)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase transition-all ${
                    genTrend === t
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-900 text-slate-400 hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}

              <div className="flex items-center gap-1.5 text-xs text-slate-400 ml-2">
                <span>Spread:</span>
                <input
                  type="number"
                  min="0.5"
                  max="20"
                  step="0.5"
                  value={genVolatility}
                  onChange={(e) => setGenVolatility(parseFloat(e.target.value) || 2)}
                  className="w-14 px-2 py-0.5 bg-slate-900 border border-slate-800 rounded font-mono text-white text-xs"
                />
                <span>%</span>
              </div>
            </div>

            <button
              onClick={handleGenerateCurve}
              className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-xs transition-colors shrink-0"
            >
              Generate Curve
            </button>
          </div>
        )}

        {/* Recharts Canvas */}
        <div className="h-64 w-full pt-2">
          {loading ? (
            <div className="h-full flex items-center justify-center text-slate-500 gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
              <span>Rendering Recharts preview...</span>
            </div>
          ) : chartDataForRender.length === 0 ? (
            <div className="h-full flex items-center justify-center text-slate-500 text-xs">
              No chart points set yet. Add points below or use the Pattern Generator.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartDataForRender} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="adminChartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={isUpTrend ? '#10b981' : '#f43f5e'} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={isUpTrend ? '#10b981' : '#f43f5e'} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  domain={['dataMin - 10', 'dataMax + 10']}
                  tickFormatter={(v) => `₹${v}`}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-slate-950 border border-slate-700 text-white px-3 py-2 rounded-xl text-xs font-mono shadow-xl">
                          <div className="text-slate-400 text-[10px]">{payload[0].payload.time}</div>
                          <div className="font-bold text-emerald-400 text-sm mt-0.5">
                            ₹{Number(payload[0].value).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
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
                  stroke={isUpTrend ? '#10b981' : '#f43f5e'}
                  strokeWidth={2.5}
                  fill="url(#adminChartGrad)"
                  dot={{ r: 3.5, fill: isUpTrend ? '#10b981' : '#f43f5e', strokeWidth: 1 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Point-by-Point Data Editor */}
      <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-md space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-white">Coordinate Price Points</h2>
            <p className="text-xs text-slate-400">
              Directly type or adjust price values for each timeline node. Click <span className="text-emerald-400 font-semibold">"Save Chart to Database"</span> when done.
            </p>
          </div>

          {/* Quick Add Node Input */}
          <div className="flex items-center gap-2 flex-wrap">
            <input
              type="text"
              placeholder="Time (e.g. 15:30)"
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              className="w-28 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-mono">₹</span>
              <input
                type="text"
                inputMode="decimal"
                placeholder="Price (₹)"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="w-32 pl-6 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
            <button
              onClick={handleAddPoint}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4" />
              Add Node
            </button>
          </div>
        </div>

        {/* Points Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4 w-12">#</th>
                <th className="py-3 px-4">Time / Label</th>
                <th className="py-3 px-4">Price Value (₹) — Click to Edit</th>
                <th className="py-3 px-4">Quick Adjustments</th>
                <th className="py-3 px-4 text-right">Node Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-medium text-slate-300">
              {points.map((pt, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 text-slate-500 font-mono">{idx + 1}</td>
                  
                  {/* Time input */}
                  <td className="py-3 px-4">
                    <input
                      type="text"
                      value={pt.time}
                      onChange={(e) => handleUpdatePointTime(idx, e.target.value)}
                      className="px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-white w-28 focus:border-indigo-500 focus:outline-none"
                    />
                  </td>

                  {/* Price input - Smooth text/decimal editing */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-400 font-bold text-sm">₹</span>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={pt.price}
                        onChange={(e) => handleUpdatePointPrice(idx, e.target.value)}
                        onBlur={() => handleBlurPointPrice(idx)}
                        className="px-3 py-1.5 bg-slate-950 border border-slate-700 hover:border-slate-500 rounded-lg text-sm font-mono font-bold text-emerald-400 w-36 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                      />
                    </div>
                  </td>

                  {/* Quick increment/decrement buttons */}
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleStepPrice(idx, 10)}
                        className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-[11px] font-mono text-emerald-400 font-bold"
                        title="Add ₹10"
                      >
                        +₹10
                      </button>
                      <button
                        onClick={() => handleStepPrice(idx, 50)}
                        className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-[11px] font-mono text-emerald-400 font-bold"
                        title="Add ₹50"
                      >
                        +₹50
                      </button>
                      <button
                        onClick={() => handleStepPrice(idx, -10)}
                        className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-[11px] font-mono text-rose-400 font-bold"
                        title="Subtract ₹10"
                      >
                        -₹10
                      </button>
                      <button
                        onClick={() => handleStepPrice(idx, -50)}
                        className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded text-[11px] font-mono text-rose-400 font-bold"
                        title="Subtract ₹50"
                      >
                        -₹50
                      </button>
                    </div>
                  </td>

                  {/* Reorder and Delete Actions */}
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => handleMovePoint(idx, 'up')}
                        disabled={idx === 0}
                        title="Move Up"
                        className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleMovePoint(idx, 'down')}
                        disabled={idx === points.length - 1}
                        title="Move Down"
                        className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeletePoint(idx)}
                        title="Delete Point"
                        className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 ml-1 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Bottom Save Bar */}
        <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-400">
            {hasUnsavedChanges ? (
              <span className="text-amber-400 font-semibold">
                ⚠️ You have unsaved price edits. Click "Save Chart to Database" to write them to the market.
              </span>
            ) : (
              <span>All chart coordinate changes are saved.</span>
            )}
          </div>

          <button
            onClick={handleSaveToMongoDB}
            disabled={saving}
            className={`px-6 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all flex items-center gap-2 ${
              hasUnsavedChanges
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold ring-2 ring-emerald-400/50'
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Chart to Database
          </button>
        </div>
      </div>
    </div>
  );
};
