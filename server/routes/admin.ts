import { Router } from 'express';
import { db, IStock } from '../db';
import { authMiddleware, adminMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();

// Apply auth and admin check to all admin routes
router.use(authMiddleware);
router.use(adminMiddleware);

// @route   GET /api/admin/dashboard
// @desc    Get comprehensive admin analytics & statistics
// @access  Admin only
router.get('/dashboard', (req, res) => {
  try {
    const users = db.getUsers();
    const stocks = db.getAllStocks();
    const orders = db.getAllOrders();

    const totalUsers = users.filter(u => u.role === 'user').length;
    const blockedUsers = users.filter(u => u.isBlocked).length;
    const activeUsers = totalUsers - blockedUsers;

    const totalStocks = stocks.length;
    const visibleStocks = stocks.filter(s => s.isVisible).length;
    const hiddenStocks = stocks.filter(s => !s.isVisible).length;
    const activeStocks = stocks.filter(s => s.isActive).length;

    const buyOrders = orders.filter(o => o.type === 'BUY').length;
    const sellOrders = orders.filter(o => o.type === 'SELL').length;
    const totalSimulatedVolume = orders.reduce((sum, o) => sum + o.total, 0);

    const recentOrders = orders.slice(0, 8).map(o => {
      const user = db.findUserById(o.userId);
      return {
        ...o,
        userName: user?.name || 'Unknown User',
        userEmail: user?.email || '',
      };
    });

    const mostViewedStocks = [...stocks]
      .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0))
      .slice(0, 5);

    res.json({
      success: true,
      stats: {
        totalUsers,
        activeUsers,
        blockedUsers,
        totalStocks,
        visibleStocks,
        hiddenStocks,
        activeStocks,
        totalOrders: orders.length,
        buyOrders,
        sellOrders,
        totalSimulatedVolume: Math.round(totalSimulatedVolume * 100) / 100,
      },
      recentOrders,
      mostViewedStocks,
    });
  } catch (error) {
    console.error('Admin dashboard stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate admin statistics.' });
  }
});

// ================= STOCKS MANAGEMENT =================

// @route   GET /api/admin/stocks
// @desc    Get all stocks (including hidden and inactive)
// @access  Admin only
router.get('/stocks', (req, res) => {
  try {
    const stocks = db.getAllStocks();
    res.json({
      success: true,
      count: stocks.length,
      stocks,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve stocks for admin.' });
  }
});

// @route   POST /api/admin/stocks
// @desc    Add a new stock with initial price, direction, and charts
// @access  Admin only
router.post('/stocks', (req, res) => {
  try {
    const {
      symbol,
      name,
      description,
      sector,
      price,
      change,
      changePercent,
      direction,
      isVisible,
      isActive,
      dayHigh,
      dayLow,
      volume,
      marketCap,
    } = req.body;

    if (!symbol || !name || price === undefined) {
      res.status(400).json({ success: false, message: 'Stock symbol, company name, and price are required.' });
      return;
    }

    const cleanSymbol = symbol.trim().toUpperCase();
    const existing = db.getAllStocks().find(s => s.symbol === cleanSymbol);
    if (existing) {
      res.status(400).json({ success: false, message: `A stock with symbol ${cleanSymbol} already exists.` });
      return;
    }

    const parsedPrice = parseFloat(price);
    const parsedChange = change !== undefined ? parseFloat(change) : 0;
    const parsedChangePercent = changePercent !== undefined ? parseFloat(changePercent) : (parsedPrice > 0 ? (parsedChange / parsedPrice) * 100 : 0);

    const newStock = db.createStock({
      symbol: cleanSymbol,
      name: name.trim(),
      description: description || `${name.trim()} company profile and business operations.`,
      sector: sector || 'General',
      price: parsedPrice,
      change: parsedChange,
      changePercent: Math.round(parsedChangePercent * 100) / 100,
      direction: direction || (parsedChange > 0 ? 'up' : parsedChange < 0 ? 'down' : 'neutral'),
      isVisible: isVisible !== undefined ? Boolean(isVisible) : true,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      dayHigh: dayHigh ? parseFloat(dayHigh) : Math.round(parsedPrice * 1.02 * 100) / 100,
      dayLow: dayLow ? parseFloat(dayLow) : Math.round(parsedPrice * 0.98 * 100) / 100,
      volume: volume || '1.0M',
      marketCap: marketCap || '₹1.0L Cr',
    });

    res.status(201).json({
      success: true,
      message: `Stock ${newStock.symbol} added successfully.`,
      stock: newStock,
    });
  } catch (error) {
    console.error('Error adding stock:', error);
    res.status(500).json({ success: false, message: 'Failed to add stock.' });
  }
});

// @route   PUT /api/admin/stocks/:id
// @desc    Update stock info, price, direction, sector, visibility
// @access  Admin only
router.put('/stocks/:id', (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (updates.symbol) {
      updates.symbol = updates.symbol.trim().toUpperCase();
    }
    if (updates.price !== undefined) {
      updates.price = parseFloat(updates.price);
    }
    if (updates.change !== undefined) {
      updates.change = parseFloat(updates.change);
    }
    if (updates.changePercent !== undefined) {
      updates.changePercent = parseFloat(updates.changePercent);
    }

    const updated = db.updateStock(id, updates);
    if (!updated) {
      res.status(404).json({ success: false, message: 'Stock not found.' });
      return;
    }

    res.json({
      success: true,
      message: `Stock ${updated.symbol} updated successfully.`,
      stock: updated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update stock.' });
  }
});

// @route   PATCH /api/admin/stocks/:id/visibility
// @desc    Toggle stock visibility (visible/hidden for users)
// @access  Admin only
router.patch('/stocks/:id/visibility', (req, res) => {
  try {
    const { id } = req.params;
    const stock = db.findStockById(id);
    if (!stock) {
      res.status(404).json({ success: false, message: 'Stock not found.' });
      return;
    }

    const newVisibility = req.body.isVisible !== undefined ? Boolean(req.body.isVisible) : !stock.isVisible;
    const updated = db.updateStock(stock._id, { isVisible: newVisibility });

    res.json({
      success: true,
      message: `Stock ${stock.symbol} is now ${newVisibility ? 'VISIBLE' : 'HIDDEN'} to users.`,
      stock: updated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update stock visibility.' });
  }
});

// @route   PATCH /api/admin/stocks/:id/status
// @desc    Toggle stock active status
// @access  Admin only
router.patch('/stocks/:id/status', (req, res) => {
  try {
    const { id } = req.params;
    const stock = db.findStockById(id);
    if (!stock) {
      res.status(404).json({ success: false, message: 'Stock not found.' });
      return;
    }

    const newStatus = req.body.isActive !== undefined ? Boolean(req.body.isActive) : !stock.isActive;
    const updated = db.updateStock(stock._id, { isActive: newStatus });

    res.json({
      success: true,
      message: `Stock ${stock.symbol} is now ${newStatus ? 'ACTIVE' : 'INACTIVE'}.`,
      stock: updated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update stock status.' });
  }
});

// @route   PATCH /api/admin/stocks/:id/direction
// @desc    Set UP / DOWN / NEUTRAL market direction
// @access  Admin only
router.patch('/stocks/:id/direction', (req, res) => {
  try {
    const { id } = req.params;
    const { direction } = req.body;

    if (!['up', 'down', 'neutral'].includes(direction)) {
      res.status(400).json({ success: false, message: 'Direction must be "up", "down", or "neutral".' });
      return;
    }

    const stock = db.findStockById(id);
    if (!stock) {
      res.status(404).json({ success: false, message: 'Stock not found.' });
      return;
    }

    const updated = db.updateStock(stock._id, { direction });
    res.json({
      success: true,
      message: `Stock ${stock.symbol} direction set to ${direction.toUpperCase()}.`,
      stock: updated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update stock direction.' });
  }
});

// @route   PATCH /api/admin/stocks/:id/price
// @desc    Quick adjust price, change, and percentage
// @access  Admin only
router.patch('/stocks/:id/price', (req, res) => {
  try {
    const { id } = req.params;
    const { price, change, changePercent, direction } = req.body;

    const stock = db.findStockById(id);
    if (!stock) {
      res.status(404).json({ success: false, message: 'Stock not found.' });
      return;
    }

    const updates: Partial<IStock> = {};
    if (price !== undefined) updates.price = parseFloat(price);
    if (change !== undefined) updates.change = parseFloat(change);
    if (changePercent !== undefined) updates.changePercent = parseFloat(changePercent);
    if (direction) updates.direction = direction;

    const updated = db.updateStock(stock._id, updates);
    res.json({
      success: true,
      message: `Price for ${stock.symbol} updated to ₹${updated?.price}.`,
      stock: updated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update stock price.' });
  }
});

// @route   DELETE /api/admin/stocks/:id
// @desc    Delete a stock and its chart data
// @access  Admin only
router.delete('/stocks/:id', (req, res) => {
  try {
    const { id } = req.params;
    const stock = db.findStockById(id);
    if (!stock) {
      res.status(404).json({ success: false, message: 'Stock not found.' });
      return;
    }

    db.deleteStock(stock._id);
    res.json({
      success: true,
      message: `Stock ${stock.symbol} and its chart history were deleted.`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete stock.' });
  }
});

// ================= CHART MANAGEMENT =================

// @route   GET /api/admin/stocks/:id/charts
// @desc    Get all timeframe chart sets for a stock
// @access  Admin only
router.get('/stocks/:id/charts', (req, res) => {
  try {
    const { id } = req.params;
    const stock = db.findStockById(id);
    if (!stock) {
      res.status(404).json({ success: false, message: 'Stock not found.' });
      return;
    }

    const charts = db.getAllChartsForStock(stock._id);
    res.json({
      success: true,
      stock,
      charts,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve stock charts.' });
  }
});

// @route   PUT /api/admin/stocks/:id/chart
// @desc    Save/overwrite entire points array for a timeframe
// @access  Admin only
router.put('/stocks/:id/chart', (req, res) => {
  try {
    const { id } = req.params;
    const { timeframe, points } = req.body;

    const validTimeframes = ['1D', '1W', '1M', '3M', '6M', '1Y'];
    const tf = (timeframe || '').toUpperCase();

    if (!validTimeframes.includes(tf)) {
      res.status(400).json({ success: false, message: `Invalid timeframe. Choose from: ${validTimeframes.join(', ')}` });
      return;
    }

    if (!Array.isArray(points)) {
      res.status(400).json({ success: false, message: 'Points must be an array of { time, price }.' });
      return;
    }

    const stock = db.findStockById(id);
    if (!stock) {
      res.status(404).json({ success: false, message: 'Stock not found.' });
      return;
    }

    const cleanedPoints = points.map(p => ({
      time: String(p.time || '').trim(),
      price: parseFloat(p.price) || 0,
    }));

    const savedChart = db.saveChartData(stock._id, tf as any, cleanedPoints);

    // If 1D timeframe, optionally synchronize the latest point price to current stock price
    if (tf === '1D' && cleanedPoints.length > 0) {
      const latestPoint = cleanedPoints[cleanedPoints.length - 1];
      const firstPoint = cleanedPoints[0];
      const newChange = Math.round((latestPoint.price - firstPoint.price) * 100) / 100;
      const newChangePercent = firstPoint.price > 0 ? Math.round((newChange / firstPoint.price) * 10000) / 100 : 0;
      const newDirection = newChange > 0 ? 'up' : newChange < 0 ? 'down' : 'neutral';

      db.updateStock(stock._id, {
        price: latestPoint.price,
        change: newChange,
        changePercent: newChangePercent,
        direction: newDirection,
      });
    }

    res.json({
      success: true,
      message: `Chart data for ${stock.symbol} (${tf}) saved successfully (${cleanedPoints.length} points).`,
      chart: savedChart,
    });
  } catch (error) {
    console.error('Error saving chart:', error);
    res.status(500).json({ success: false, message: 'Failed to save chart points.' });
  }
});

// ================= USER MANAGEMENT =================

// @route   GET /api/admin/users
// @desc    Get all registered users with their balance, role, and activity
// @access  Admin only
router.get('/users', (req, res) => {
  try {
    const users = db.getUsers().map(u => {
      const orders = db.getOrdersByUser(u._id);
      const holdings = db.getHoldingsByUser(u._id);
      return {
        _id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        balance: u.balance,
        isBlocked: u.isBlocked,
        ordersCount: orders.length,
        holdingsCount: holdings.length,
        createdAt: u.createdAt,
      };
    });

    res.json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve users.' });
  }
});

// @route   PATCH /api/admin/users/:id/block
// @desc    Toggle block/unblock user
// @access  Admin only
router.patch('/users/:id/block', (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const currentAdmin = req.user!;

    if (id === currentAdmin._id) {
      res.status(400).json({ success: false, message: 'You cannot block your own admin account.' });
      return;
    }

    const targetUser = db.findUserById(id);
    if (!targetUser) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    const newBlockedState = req.body.isBlocked !== undefined ? Boolean(req.body.isBlocked) : !targetUser.isBlocked;
    const updated = db.updateUser(targetUser._id, { isBlocked: newBlockedState });

    res.json({
      success: true,
      message: `User ${targetUser.name} is now ${newBlockedState ? 'BLOCKED' : 'ACTIVE'}.`,
      user: {
        _id: updated?._id,
        name: updated?.name,
        email: updated?.email,
        isBlocked: updated?.isBlocked,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update user block status.' });
  }
});

// @route   PATCH /api/admin/users/:id/balance
// @desc    Admin adjust user simulated balance
// @access  Admin only
router.patch('/users/:id/balance', (req, res) => {
  try {
    const { id } = req.params;
    const { balance } = req.body;

    const parsedBalance = parseFloat(balance);
    if (isNaN(parsedBalance) || parsedBalance < 0) {
      res.status(400).json({ success: false, message: 'Please provide a valid non-negative balance.' });
      return;
    }

    const targetUser = db.findUserById(id);
    if (!targetUser) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    const updated = db.updateUser(targetUser._id, { balance: parsedBalance });
    res.json({
      success: true,
      message: `Balance for ${targetUser.name} updated to ₹${parsedBalance.toLocaleString('en-IN')}.`,
      user: updated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update user balance.' });
  }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete user account
// @access  Admin only
router.delete('/users/:id', (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    if (id === req.user!._id) {
      res.status(400).json({ success: false, message: 'You cannot delete your own active admin account.' });
      return;
    }

    const user = db.findUserById(id);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    db.deleteUser(id);
    res.json({
      success: true,
      message: `User ${user.name} and associated records deleted.`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete user.' });
  }
});

// ================= ORDERS & SETTINGS =================

// @route   GET /api/admin/orders
// @desc    Get all orders across all users with user metadata
// @access  Admin only
router.get('/orders', (req, res) => {
  try {
    const orders = db.getAllOrders().map(o => {
      const user = db.findUserById(o.userId);
      return {
        ...o,
        userName: user?.name || 'Deleted User',
        userEmail: user?.email || 'N/A',
      };
    });

    res.json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve orders list.' });
  }
});

// @route   PUT /api/admin/settings
// @desc    Update platform settings & notice banner
// @access  Admin only
router.put('/settings', (req, res) => {
  try {
    const updated = db.updateSettings(req.body);
    res.json({
      success: true,
      message: 'Platform settings updated successfully.',
      settings: updated,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update platform settings.' });
  }
});

// @route   POST /api/admin/seed-reset
// @desc    Reset all stocks, charts, orders, and demo users to initial clean state
// @access  Admin only
router.post('/seed-reset', async (req, res) => {
  try {
    await db.seedDefaultDataIfNeeded(true);
    res.json({
      success: true,
      message: 'Platform dataset has been reset to default stock benchmarks and demo data.',
    });
  } catch (error) {
    console.error('Reset error:', error);
    res.status(500).json({ success: false, message: 'Failed to reset demo dataset.' });
  }
});

export default router;
