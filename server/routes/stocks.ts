import { Router } from 'express';
import { db } from '../db';

const router = Router();

// @route   GET /api/stocks
// @desc    Get all active and visible stocks for users (Never returns hidden stocks)
// @access  Public
router.get('/', (req, res) => {
  try {
    const { search, sector, sort } = req.query;
    
    // STRICT REQUIREMENT: Only return visible and active stocks to regular users
    let stocks = db.getVisibleStocks();

    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      stocks = stocks.filter(s => 
        s.symbol.toLowerCase().includes(q) || 
        s.name.toLowerCase().includes(q) || 
        s.sector.toLowerCase().includes(q)
      );
    }

    if (sector && typeof sector === 'string' && sector !== 'ALL') {
      stocks = stocks.filter(s => s.sector.toLowerCase() === sector.toLowerCase());
    }

    if (sort && typeof sort === 'string') {
      if (sort === 'gainers') {
        stocks.sort((a, b) => b.changePercent - a.changePercent);
      } else if (sort === 'losers') {
        stocks.sort((a, b) => a.changePercent - b.changePercent);
      } else if (sort === 'price_high') {
        stocks.sort((a, b) => b.price - a.price);
      } else if (sort === 'price_low') {
        stocks.sort((a, b) => a.price - b.price);
      } else if (sort === 'views') {
        stocks.sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0));
      } else if (sort === 'name') {
        stocks.sort((a, b) => a.name.localeCompare(b.name));
      }
    }

    res.json({
      success: true,
      count: stocks.length,
      stocks,
    });
  } catch (error) {
    console.error('Error fetching stocks:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve stocks list.' });
  }
});

// @route   GET /api/stocks/sectors
// @desc    Get all unique sectors available
// @access  Public
router.get('/sectors', (req, res) => {
  try {
    const stocks = db.getVisibleStocks();
    const sectors = Array.from(new Set(stocks.map(s => s.sector))).filter(Boolean);
    res.json({ success: true, sectors });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve sectors.' });
  }
});

// @route   GET /api/stocks/:id
// @desc    Get individual stock details (increments views count)
// @access  Public
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const stock = db.findStockById(id);

    if (!stock || !stock.isVisible || !stock.isActive) {
      res.status(404).json({ success: false, message: 'Stock not found or currently unavailable in the market.' });
      return;
    }

    db.incrementStockViews(stock._id);

    res.json({
      success: true,
      stock,
    });
  } catch (error) {
    console.error('Error fetching stock details:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve stock details.' });
  }
});

// @route   GET /api/stocks/:id/chart/:timeframe
// @desc    Get chart data points for specified timeframe (1D, 1W, 1M, 3M, 6M, 1Y)
// @access  Public
router.get('/:id/chart/:timeframe', (req, res) => {
  try {
    const { id, timeframe } = req.params;
    const stock = db.findStockById(id);

    if (!stock || !stock.isVisible || !stock.isActive) {
      res.status(404).json({ success: false, message: 'Stock not found or hidden.' });
      return;
    }

    const validTimeframes = ['1D', '1W', '1M', '3M', '6M', '1Y'];
    const tf = timeframe.toUpperCase();

    if (!validTimeframes.includes(tf)) {
      res.status(400).json({
        success: false,
        message: `Invalid timeframe. Supported timeframes are: ${validTimeframes.join(', ')}`,
      });
      return;
    }

    const chart = db.getChartData(stock._id, tf);

    res.json({
      success: true,
      stockId: stock._id,
      symbol: stock.symbol,
      timeframe: tf,
      points: chart ? chart.points : [],
      updatedAt: chart?.updatedAt || stock.updatedAt,
    });
  } catch (error) {
    console.error('Error fetching chart data:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve chart data.' });
  }
});

// @route   GET /api/settings
// @desc    Get general platform notice and simulation settings
// @access  Public
router.get('/meta/settings', (req, res) => {
  res.json({
    success: true,
    settings: db.getSettings(),
  });
});

export default router;
