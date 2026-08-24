import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Stock } from '../../types';
import { useToast } from '../../context/ToastContext';
import {
  BarChart3,
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  LineChart,
  Search,
  CheckCircle2,
  XCircle,
  TrendingUp,
  TrendingDown,
  Minus,
  Loader2,
  X,
} from 'lucide-react';

interface ManageStocksPageProps {
  onNavigateToChart: (stockId: string) => void;
}

export const ManageStocksPage: React.FC<ManageStocksPageProps> = ({ onNavigateToChart }) => {
  const { success, error: toastError } = useToast();
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modal states
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [editingStock, setEditingStock] = useState<any | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Quick Price Modal state
  const [quickPriceStock, setQuickPriceStock] = useState<Stock | null>(null);
  const [quickPriceVal, setQuickPriceVal] = useState<string>('');
  const [quickChangeVal, setQuickChangeVal] = useState<string>('');
  const [quickChangePercentVal, setQuickChangePercentVal] = useState<string>('');
  const [quickDirection, setQuickDirection] = useState<'up' | 'down' | 'neutral'>('up');
  const [savingQuickPrice, setSavingQuickPrice] = useState<boolean>(false);

  const fetchStocks = async () => {
    try {
      setLoading(true);
      const res = await api.getAdminStocks();
      setStocks(res.stocks || []);
    } catch (err: any) {
      toastError(err.message || 'Failed to fetch admin stocks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStocks();
  }, []);

  const handleOpenQuickPrice = (stock: Stock) => {
    setQuickPriceStock(stock);
    setQuickPriceVal(String(stock.price));
    setQuickChangeVal(String(stock.change));
    setQuickChangePercentVal(String(stock.changePercent));
    setQuickDirection(stock.direction);
  };

  const handleSaveQuickPrice = async () => {
    if (!quickPriceStock) return;
    const priceNum = parseFloat(quickPriceVal);
    if (isNaN(priceNum) || priceNum <= 0) {
      toastError('Please enter a valid positive price.');
      return;
    }

    try {
      setSavingQuickPrice(true);
      const res = await api.updateStockPrice(quickPriceStock._id, {
        price: priceNum,
        change: parseFloat(quickChangeVal) || 0,
        changePercent: parseFloat(quickChangePercentVal) || 0,
        direction: quickDirection,
      });

      success(`Price for ${res.stock.symbol} updated to ₹${res.stock.price.toLocaleString('en-IN')}`);
      setStocks((prev) => prev.map((s) => (s._id === quickPriceStock._id ? res.stock : s)));
      setQuickPriceStock(null);
    } catch (err: any) {
      toastError(err.message || 'Failed to update stock price');
    } finally {
      setSavingQuickPrice(false);
    }
  };

  const handleToggleVisibility = async (stock: Stock) => {
    try {
      const updated = await api.updateAdminStock(stock._id, { isVisible: !stock.isVisible });
      success(`Visibility updated: ${stock.symbol} is now ${updated.stock.isVisible ? 'Visible' : 'Hidden'}`);
      setStocks((prev) => prev.map((s) => (s._id === stock._id ? updated.stock : s)));
    } catch (err: any) {
      toastError(err.message);
    }
  };

  const handleToggleActive = async (stock: Stock) => {
    try {
      const updated = await api.updateAdminStock(stock._id, { isActive: !stock.isActive });
      success(`Trading status updated: ${stock.symbol} is now ${updated.stock.isActive ? 'Active' : 'Halted'}`);
      setStocks((prev) => prev.map((s) => (s._id === stock._id ? updated.stock : s)));
    } catch (err: any) {
      toastError(err.message);
    }
  };

  const handleDirectionChange = async (stock: Stock, direction: 'up' | 'down' | 'neutral') => {
    try {
      const updated = await api.updateAdminStock(stock._id, { direction });
      success(`Direction indicator changed to ${direction.toUpperCase()} for ${stock.symbol}`);
      setStocks((prev) => prev.map((s) => (s._id === stock._id ? updated.stock : s)));
    } catch (err: any) {
      toastError(err.message);
    }
  };

  const handleOpenCreateModal = () => {
    setIsCreatingNew(true);
    setEditingStock({
      symbol: '',
      name: '',
      sector: 'Information Technology',
      price: 1000,
      change: 15.5,
      changePercent: 1.55,
      direction: 'up',
      volume: '1.5M',
      marketCap: '₹5.0L Cr',
      dayHigh: 1020,
      dayLow: 990,
      description: 'Leader in technology and digital transformation services.',
      isVisible: true,
      isActive: true,
    });
    setIsEditModalOpen(true);
  };

  const handleOpenEditModal = (stock: Stock) => {
    setIsCreatingNew(false);
    setEditingStock({ ...stock });
    setIsEditModalOpen(true);
  };

  const handleSaveStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStock || !editingStock.symbol || !editingStock.name || !editingStock.price) {
      toastError('Please fill in all required stock fields.');
      return;
    }

    try {
      setSubmitting(true);
      if (isCreatingNew) {
        const res = await api.createAdminStock(editingStock);
        success(`Stock ${res.stock.symbol} created successfully!`);
        setIsEditModalOpen(false);
        fetchStocks();
      } else if (editingStock._id) {
        const res = await api.updateAdminStock(editingStock._id, editingStock);
        success(`Stock ${res.stock.symbol} updated successfully!`);
        setIsEditModalOpen(false);
        setStocks((prev) => prev.map((s) => (s._id === editingStock._id ? res.stock : s)));
      }
    } catch (err: any) {
      toastError(err.message || 'Failed to save stock');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteStock = async (stock: Stock) => {
    if (!window.confirm(`Are you sure you want to delete ${stock.symbol}? This will permanently remove its chart points and market records.`)) {
      return;
    }

    try {
      await api.deleteAdminStock(stock._id);
      success(`Stock ${stock.symbol} was deleted.`);
      setStocks((prev) => prev.filter((s) => s._id !== stock._id));
    } catch (err: any) {
      toastError(err.message);
    }
  };

  const filteredStocks = stocks.filter(
    (s) =>
      s.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.sector.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div id="manage-stocks-view" className="space-y-6 animate-in fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Stock Catalog Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Complete administrative power over stock pricing, visibility, direction indicators, and status.
          </p>
        </div>

        <button
          id="add-new-stock-btn"
          onClick={handleOpenCreateModal}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add New Stock
        </button>
      </div>

      {/* Search & Stats Bar */}
      <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="admin-stock-search"
            type="text"
            placeholder="Search stock symbol, name, sector..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-medium text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            {stocks.filter((s) => s.isVisible).length} Visible
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            {stocks.filter((s) => !s.isVisible).length} Hidden
          </span>
          <span className="text-slate-500">| Total: {stocks.length}</span>
        </div>
      </div>

      {/* Stocks Master Table */}
      <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-md overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
            <span className="text-sm">Loading stock database...</span>
          </div>
        ) : filteredStocks.length === 0 ? (
          <div className="text-center py-16 text-slate-400">
            <BarChart3 className="w-12 h-12 mx-auto mb-2 text-slate-600" />
            <p className="text-sm font-semibold">No stocks found matching your search</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Symbol & Name</th>
                  <th className="py-3.5 px-4">Sector</th>
                  <th className="py-3.5 px-4">Price (₹)</th>
                  <th className="py-3.5 px-4">Change / %</th>
                  <th className="py-3.5 px-4">Direction</th>
                  <th className="py-3.5 px-4">Visibility</th>
                  <th className="py-3.5 px-4">Trading Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 font-medium text-slate-300">
                {filteredStocks.map((stock) => (
                  <tr key={stock._id} className="hover:bg-slate-800/50 transition-colors">
                    {/* Symbol & Name */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white text-sm">{stock.symbol}</div>
                      <div className="text-[11px] text-slate-400 truncate max-w-xs">{stock.name}</div>
                    </td>

                    {/* Sector */}
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[11px]">
                        {stock.sector}
                      </span>
                    </td>

                    {/* Price */}
                    <td className="py-3.5 px-4 font-mono font-bold text-white text-sm">
                      <button
                        onClick={() => handleOpenQuickPrice(stock)}
                        title="Click to Quick Edit Live Price"
                        className="group flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-800 hover:border-emerald-500/50 hover:bg-emerald-500/10 text-emerald-400 font-bold transition-all text-left"
                      >
                        <span>₹{stock.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                        <Edit2 className="w-3 h-3 text-slate-500 group-hover:text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    </td>

                    {/* Change */}
                    <td className="py-3.5 px-4 font-mono">
                      <span
                        className={`font-bold ${
                          stock.change >= 0 ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {stock.change >= 0 ? '+' : ''}₹{stock.change.toFixed(2)} (
                        {stock.changePercent >= 0 ? '+' : ''}
                        {stock.changePercent.toFixed(2)}%)
                      </span>
                    </td>

                    {/* Direction Quick Switch */}
                    <td className="py-3.5 px-4">
                      <select
                        value={stock.direction}
                        onChange={(e) =>
                          handleDirectionChange(stock, e.target.value as 'up' | 'down' | 'neutral')
                        }
                        className={`px-2 py-1 rounded text-xs font-bold bg-slate-950 border border-slate-800 focus:outline-none ${
                          stock.direction === 'up'
                            ? 'text-emerald-400 border-emerald-500/30'
                            : stock.direction === 'down'
                            ? 'text-rose-400 border-rose-500/30'
                            : 'text-slate-400'
                        }`}
                      >
                        <option value="up">↑ UP</option>
                        <option value="down">↓ DOWN</option>
                        <option value="neutral">— NEUTRAL</option>
                      </select>
                    </td>

                    {/* Visibility Toggle Button */}
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleVisibility(stock)}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                          stock.isVisible
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20'
                            : 'bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700'
                        }`}
                      >
                        {stock.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        {stock.isVisible ? 'Visible' : 'Hidden'}
                      </button>
                    </td>

                    {/* Active/Halted Status Toggle Button */}
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleActive(stock)}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                          stock.isActive
                            ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-rose-500/20'
                        }`}
                      >
                        {stock.isActive ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        {stock.isActive ? 'Active' : 'Halted'}
                      </button>
                    </td>

                    {/* Action buttons */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onNavigateToChart(stock._id)}
                          title="Edit Custom Recharts Curve"
                          className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 transition-colors"
                        >
                          <LineChart className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEditModal(stock)}
                          title="Edit Stock Details"
                          className="p-1.5 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteStock(stock)}
                          title="Delete Stock"
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit / Create Stock Modal */}
      {isEditModalOpen && editingStock && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-5 text-white shadow-2xl animate-in zoom-in-95 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-lg font-bold text-white">
                {isCreatingNew ? 'Add New Simulated Stock' : `Edit Stock: ${editingStock.symbol}`}
              </h2>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStock} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                    Symbol (e.g. TCS) *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingStock.symbol || ''}
                    onChange={(e) =>
                      setEditingStock({ ...editingStock, symbol: e.target.value.toUpperCase() })
                    }
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm font-bold text-white uppercase focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingStock.name || ''}
                    onChange={(e) => setEditingStock({ ...editingStock, name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm font-medium text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                    Sector
                  </label>
                  <select
                    value={editingStock.sector || 'Information Technology'}
                    onChange={(e) => setEditingStock({ ...editingStock, sector: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-bold text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="Information Technology">Information Technology</option>
                    <option value="Banking & Finance">Banking & Finance</option>
                    <option value="Energy & Retail">Energy & Retail</option>
                    <option value="FMCG">FMCG</option>
                    <option value="Automobile">Automobile</option>
                    <option value="Infrastructure">Infrastructure</option>
                    <option value="Pharmaceuticals">Pharmaceuticals</option>
                    <option value="Metals & Mining">Metals & Mining</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                    Current Price (₹) *
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    required
                    value={editingStock.price ?? ''}
                    onChange={(e) =>
                      setEditingStock({ ...editingStock, price: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm font-mono font-bold text-emerald-400 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                    Price Change (₹)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={editingStock.change ?? ''}
                    onChange={(e) =>
                      setEditingStock({ ...editingStock, change: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm font-mono text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                    Price Change (%)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={editingStock.changePercent ?? ''}
                    onChange={(e) =>
                      setEditingStock({
                        ...editingStock,
                        changePercent: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm font-mono text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                    Direction
                  </label>
                  <select
                    value={editingStock.direction || 'up'}
                    onChange={(e) =>
                      setEditingStock({
                        ...editingStock,
                        direction: e.target.value as 'up' | 'down' | 'neutral',
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-bold text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="up">↑ UP</option>
                    <option value="down">↓ DOWN</option>
                    <option value="neutral">— NEUTRAL</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                    Volume
                  </label>
                  <input
                    type="text"
                    value={editingStock.volume || ''}
                    onChange={(e) => setEditingStock({ ...editingStock, volume: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                    Day's High (₹)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    value={editingStock.dayHigh ?? ''}
                    onChange={(e) =>
                      setEditingStock({ ...editingStock, dayHigh: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                    Day's Low (₹)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    value={editingStock.dayLow ?? ''}
                    onChange={(e) =>
                      setEditingStock({ ...editingStock, dayLow: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editingStock.description || ''}
                  onChange={(e) => setEditingStock({ ...editingStock, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              {/* Toggles */}
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-300">
                  <input
                    type="checkbox"
                    checked={editingStock.isVisible ?? true}
                    onChange={(e) => setEditingStock({ ...editingStock, isVisible: e.target.checked })}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-950 border-slate-800"
                  />
                  <span>Visible to Users in Market Catalog</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-300">
                  <input
                    type="checkbox"
                    checked={editingStock.isActive ?? true}
                    onChange={(e) => setEditingStock({ ...editingStock, isActive: e.target.checked })}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-950 border-slate-800"
                  />
                  <span>Allow Simulated Orders (Active)</span>
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md transition-all flex items-center gap-2"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {isCreatingNew ? 'Create Stock in MongoDB' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Quick Price Override Modal */}
      {quickPriceStock && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-5 text-white shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <span>Quick Price Override</span>
                </h3>
                <p className="text-xs text-slate-400">
                  {quickPriceStock.symbol} — {quickPriceStock.name}
                </p>
              </div>
              <button
                onClick={() => setQuickPriceStock(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Target Price input */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">
                  Market Price (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={quickPriceVal}
                    onChange={(e) => setQuickPriceVal(e.target.value)}
                    className="w-full pl-8 pr-4 py-2.5 bg-slate-950 border border-slate-700 hover:border-slate-500 rounded-xl text-lg font-mono font-bold text-emerald-400 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    placeholder="0.00"
                  />
                </div>
              </div>

              {/* Quick adjustment increment buttons */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] font-bold text-slate-500 mr-1">Quick:</span>
                {[
                  { label: '+₹10', delta: 10 },
                  { label: '+₹50', delta: 50 },
                  { label: '+₹100', delta: 100 },
                  { label: '-₹10', delta: -10 },
                  { label: '-₹50', delta: -50 },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => {
                      const cur = parseFloat(quickPriceVal) || 0;
                      const updated = Math.max(0, Math.round((cur + btn.delta) * 100) / 100);
                      setQuickPriceVal(String(updated));
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-colors ${
                      btn.delta > 0
                        ? 'bg-slate-800 hover:bg-emerald-500/20 text-emerald-400'
                        : 'bg-slate-800 hover:bg-rose-500/20 text-rose-400'
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Change */}
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                    Change (₹)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={quickChangeVal}
                    onChange={(e) => setQuickChangeVal(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                {/* Change % */}
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                    Change (%)
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={quickChangePercentVal}
                    onChange={(e) => setQuickChangePercentVal(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Direction */}
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">
                  Trend Indicator
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['up', 'down', 'neutral'] as const).map((dir) => (
                    <button
                      key={dir}
                      type="button"
                      onClick={() => setQuickDirection(dir)}
                      className={`py-2 rounded-xl text-xs font-bold uppercase transition-all flex items-center justify-center gap-1 ${
                        quickDirection === dir
                          ? dir === 'up'
                            ? 'bg-emerald-600 text-white font-extrabold shadow-sm'
                            : dir === 'down'
                            ? 'bg-rose-600 text-white font-extrabold shadow-sm'
                            : 'bg-slate-700 text-white font-extrabold shadow-sm'
                          : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      {dir === 'up' && <TrendingUp className="w-3.5 h-3.5" />}
                      {dir === 'down' && <TrendingDown className="w-3.5 h-3.5" />}
                      {dir === 'neutral' && <Minus className="w-3.5 h-3.5" />}
                      <span>{dir}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setQuickPriceStock(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveQuickPrice}
                disabled={savingQuickPrice}
                className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs shadow-md transition-all flex items-center gap-2"
              >
                {savingQuickPrice ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                <span>Update Stock Price</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
