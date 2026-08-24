import React, { useState, useEffect } from 'react';
import { Stock, PortfolioSummary } from '../types';
import { api } from '../services/api';
import { StockCard } from '../components/StockCard';
import { TradeModal } from '../components/TradeModal';
import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  TrendingUp,
  TrendingDown,
  Minus,
  Loader2,
  Filter,
} from 'lucide-react';

interface MarketsPageProps {
  onSelectStock: (stockId: string) => void;
}

export const MarketsPage: React.FC<MarketsPageProps> = ({ onSelectStock }) => {
  const [stocks, setStocks] = useState<Stock[]>([]);
  const [sectors, setSectors] = useState<string[]>([]);
  const [selectedSector, setSelectedSector] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOption, setSortOption] = useState<string>('views');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [loading, setLoading] = useState<boolean>(true);
  const [portfolio, setPortfolio] = useState<PortfolioSummary | null>(null);
  const [selectedStockForTrade, setSelectedStockForTrade] = useState<Stock | null>(null);

  const fetchMarkets = async () => {
    try {
      setLoading(true);
      const [stocksRes, sectorsRes, portRes] = await Promise.all([
        api.getStocks({
          search: searchQuery,
          sector: selectedSector !== 'ALL' ? selectedSector : undefined,
          sort: sortOption,
        }),
        api.getSectors(),
        api.getPortfolio().catch(() => ({ portfolio: null })),
      ]);

      setStocks(stocksRes.stocks);
      setSectors(['ALL', ...sectorsRes.sectors]);
      if (portRes && portRes.portfolio) {
        setPortfolio(portRes.portfolio);
      }
    } catch (err) {
      console.error('Failed to load market stocks:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarkets();
  }, [selectedSector, sortOption]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchMarkets();
  };

  return (
    <div id="markets-view" className="space-y-6 animate-in fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Stock Markets
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Browse and trade simulated stocks controlled directly from the MongoDB engine.
          </p>
        </div>

        {/* View mode toggle */}
        <div className="flex items-center gap-2">
          <div className="bg-slate-200/70 p-1 rounded-xl flex items-center">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-all ${
                viewMode === 'grid' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-lg transition-all ${
                viewMode === 'table' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Filters & Search Controls */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="market-search-input"
              type="text"
              placeholder="Search by stock symbol, company name, or sector..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900 focus:outline-none"
            />
          </form>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              id="market-sort-select"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 focus:ring-2 focus:ring-slate-900 focus:outline-none"
            >
              <option value="views">Most Popular (Views)</option>
              <option value="gainers">Top Gainers (%)</option>
              <option value="losers">Top Losers (%)</option>
              <option value="price_high">Price (High to Low)</option>
              <option value="price_low">Price (Low to High)</option>
              <option value="name">Company Name (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Sector Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-1" />
          {sectors.map((sec) => (
            <button
              key={sec}
              onClick={() => setSelectedSector(sec)}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                selectedSector === sec
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
              }`}
            >
              {sec}
            </button>
          ))}
        </div>
      </div>

      {/* Stocks Display */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
          <span className="text-sm">Fetching real-time market quotes...</span>
        </div>
      ) : stocks.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 p-8">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800">No stocks matching your criteria</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Try adjusting your search query or choosing another sector filter.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {stocks.map((stock) => (
            <StockCard
              key={stock._id}
              stock={stock}
              onSelect={() => onSelectStock(stock._id)}
              onTrade={(stk) => setSelectedStockForTrade(stk)}
            />
          ))}
        </div>
      ) : (
        /* Table View */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-4">Symbol & Company</th>
                  <th className="py-3.5 px-4">Sector</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Change</th>
                  <th className="py-3.5 px-4">Direction</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {stocks.map((stock) => {
                  const isUp = stock.direction === 'up' || (stock.direction === 'neutral' && stock.change >= 0);
                  const isDown = stock.direction === 'down' || (!isUp && stock.change < 0);

                  return (
                    <tr key={stock._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => onSelectStock(stock._id)}
                          className="flex items-center gap-3 text-left group"
                        >
                          <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-xs group-hover:bg-emerald-600 transition-colors shrink-0">
                            {stock.symbol.slice(0, 3)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors text-sm">
                              {stock.symbol}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate max-w-xs">{stock.name}</div>
                          </div>
                        </button>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium text-[11px]">
                          {stock.sector}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900 text-sm">
                        ₹{stock.price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded text-xs ${
                            isUp
                              ? 'bg-emerald-50 text-emerald-600'
                              : isDown
                              ? 'bg-rose-50 text-rose-600'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {isUp && <TrendingUp className="w-3 h-3" />}
                          {isDown && <TrendingDown className="w-3 h-3" />}
                          {!isUp && !isDown && <Minus className="w-3 h-3" />}
                          {stock.change >= 0 ? '+' : ''}
                          {stock.change.toFixed(2)} ({stock.changePercent >= 0 ? '+' : ''}
                          {stock.changePercent.toFixed(2)}%)
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-mono text-xs uppercase font-bold text-slate-600">
                          {stock.direction === 'up' ? '↑ UP' : stock.direction === 'down' ? '↓ DOWN' : '— NEUTRAL'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => onSelectStock(stock._id)}
                            className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
                          >
                            Chart
                          </button>
                          <button
                            onClick={() => setSelectedStockForTrade(stock)}
                            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-emerald-600 text-white font-bold text-xs transition-colors"
                          >
                            Trade
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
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
          onTradeSuccess={() => fetchMarkets()}
        />
      )}
    </div>
  );
};
