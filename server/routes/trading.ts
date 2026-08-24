import { Router } from 'express';
import { db } from '../db';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();

// Apply authentication to all trading routes
router.use(authMiddleware);

// @route   POST /api/orders/buy
// @desc    Simulate buying stocks
// @access  Private
router.post('/buy', (req: AuthRequest, res) => {
  try {
    const user = req.user!;
    const { stockId, quantity } = req.body;

    const qty = parseInt(quantity, 10);
    if (!stockId || isNaN(qty) || qty <= 0) {
      res.status(400).json({ success: false, message: 'Please provide a valid stock and positive quantity to buy.' });
      return;
    }

    const stock = db.findStockById(stockId);
    if (!stock || !stock.isVisible || !stock.isActive) {
      res.status(404).json({ success: false, message: 'Stock is currently unavailable for trading.' });
      return;
    }

    const totalCost = Math.round(qty * stock.price * 100) / 100;

    if (user.balance < totalCost) {
      res.status(400).json({
        success: false,
        message: `Insufficient funds. Required: ₹${totalCost.toLocaleString('en-IN')}, Available: ₹${user.balance.toLocaleString('en-IN')}`,
      });
      return;
    }

    // Deduct user balance
    const newBalance = Math.round((user.balance - totalCost) * 100) / 100;
    db.updateUser(user._id, { balance: newBalance });

    // Update holdings
    const updatedHolding = db.updateHolding(user._id, stock._id, qty, stock.price, true);

    // Record order
    const order = db.createOrder({
      userId: user._id,
      stockId: stock._id,
      stockSymbol: stock.symbol,
      stockName: stock.name,
      type: 'BUY',
      quantity: qty,
      price: stock.price,
      total: totalCost,
      status: 'COMPLETED',
    });

    res.status(201).json({
      success: true,
      message: `Successfully purchased ${qty} shares of ${stock.symbol} at ₹${stock.price.toLocaleString('en-IN')} each.`,
      order,
      holding: updatedHolding,
      newBalance,
    });
  } catch (error) {
    console.error('Buy order error:', error);
    res.status(500).json({ success: false, message: 'Internal server error while executing buy order.' });
  }
});

// @route   POST /api/orders/sell
// @desc    Simulate selling stocks
// @access  Private
router.post('/sell', (req: AuthRequest, res) => {
  try {
    const user = req.user!;
    const { stockId, quantity } = req.body;

    const qty = parseInt(quantity, 10);
    if (!stockId || isNaN(qty) || qty <= 0) {
      res.status(400).json({ success: false, message: 'Please provide a valid stock and positive quantity to sell.' });
      return;
    }

    const stock = db.findStockById(stockId);
    if (!stock) {
      res.status(404).json({ success: false, message: 'Stock not found.' });
      return;
    }

    const currentHolding = db.findHolding(user._id, stock._id);
    if (!currentHolding || currentHolding.quantity < qty) {
      res.status(400).json({
        success: false,
        message: `Insufficient shares in portfolio. You hold ${currentHolding?.quantity || 0} shares, but tried to sell ${qty}.`,
      });
      return;
    }

    const totalRevenue = Math.round(qty * stock.price * 100) / 100;

    // Credit user balance
    const newBalance = Math.round((user.balance + totalRevenue) * 100) / 100;
    db.updateUser(user._id, { balance: newBalance });

    // Update holdings
    const updatedHolding = db.updateHolding(user._id, stock._id, qty, stock.price, false);

    // Record order
    const order = db.createOrder({
      userId: user._id,
      stockId: stock._id,
      stockSymbol: stock.symbol,
      stockName: stock.name,
      type: 'SELL',
      quantity: qty,
      price: stock.price,
      total: totalRevenue,
      status: 'COMPLETED',
    });

    res.status(201).json({
      success: true,
      message: `Successfully sold ${qty} shares of ${stock.symbol} for ₹${totalRevenue.toLocaleString('en-IN')}.`,
      order,
      holding: updatedHolding,
      newBalance,
    });
  } catch (error) {
    console.error('Sell order error:', error);
    res.status(500).json({ success: false, message: 'Internal server error while executing sell order.' });
  }
});

// @route   GET /api/orders
// @desc    Get user order history
// @access  Private
router.get('/', (req: AuthRequest, res) => {
  try {
    const orders = db.getOrdersByUser(req.user!._id);
    res.json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve orders.' });
  }
});

// @route   GET /api/portfolio
// @desc    Get current user portfolio, holdings and performance stats
// @access  Private
router.get('/summary', (req: AuthRequest, res) => {
  try {
    const user = db.findUserById(req.user!._id) || req.user!;
    const rawHoldings = db.getHoldingsByUser(user._id);

    let totalInvested = 0;
    let totalCurrentValue = 0;
    let todayTotalChange = 0;

    const detailedHoldings = rawHoldings.map(h => {
      const stock = db.findStockById(h.stockId);
      const currentPrice = stock ? stock.price : h.averageBuyPrice;
      const stockName = stock ? stock.name : 'Unknown Stock';
      const stockSymbol = stock ? stock.symbol : 'UNK';
      const isVisible = stock ? stock.isVisible : false;
      const isActive = stock ? stock.isActive : false;

      const currentValue = Math.round(h.quantity * currentPrice * 100) / 100;
      const profitLoss = Math.round((currentValue - h.totalInvested) * 100) / 100;
      const profitLossPercent = h.totalInvested > 0 ? Math.round(((currentValue - h.totalInvested) / h.totalInvested) * 10000) / 100 : 0;
      const todayChange = stock ? Math.round(h.quantity * stock.change * 100) / 100 : 0;

      totalInvested += h.totalInvested;
      totalCurrentValue += currentValue;
      todayTotalChange += todayChange;

      return {
        _id: h._id,
        stockId: h.stockId,
        stockSymbol,
        stockName,
        quantity: h.quantity,
        averageBuyPrice: Math.round(h.averageBuyPrice * 100) / 100,
        currentPrice: Math.round(currentPrice * 100) / 100,
        totalInvested: Math.round(h.totalInvested * 100) / 100,
        currentValue,
        profitLoss,
        profitLossPercent,
        todayChange,
        stockDirection: stock?.direction || 'neutral',
        isVisible,
        isActive,
      };
    });

    const totalProfitLoss = Math.round((totalCurrentValue - totalInvested) * 100) / 100;
    const totalProfitLossPercent = totalInvested > 0 ? Math.round((totalProfitLoss / totalInvested) * 10000) / 100 : 0;
    const totalNetWorth = Math.round((user.balance + totalCurrentValue) * 100) / 100;

    res.json({
      success: true,
      portfolio: {
        balance: user.balance,
        totalInvested: Math.round(totalInvested * 100) / 100,
        totalCurrentValue: Math.round(totalCurrentValue * 100) / 100,
        totalNetWorth,
        totalProfitLoss,
        totalProfitLossPercent,
        todayTotalChange: Math.round(todayTotalChange * 100) / 100,
        holdingsCount: detailedHoldings.length,
        holdings: detailedHoldings,
      },
    });
  } catch (error) {
    console.error('Portfolio fetch error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve portfolio summary.' });
  }
});

export default router;
