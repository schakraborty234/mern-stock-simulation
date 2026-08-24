import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

// Types
export interface IStock {
  _id: string;
  symbol: string;
  name: string;
  description: string;
  sector: string;
  logo?: string;
  price: number;
  change: number;
  changePercent: number;
  direction: 'up' | 'down' | 'neutral';
  isVisible: boolean;
  isActive: boolean;
  viewsCount: number;
  dayHigh?: number;
  dayLow?: number;
  volume?: string;
  marketCap?: string;
  createdAt: string;
  updatedAt: string;
}

export interface IChartPoint {
  time: string;
  price: number;
}

export interface IChartData {
  _id: string;
  stockId: string;
  timeframe: '1D' | '1W' | '1M' | '3M' | '6M' | '1Y';
  points: IChartPoint[];
  updatedAt: string;
}

export interface IUser {
  _id: string;
  name: string;
  email: string;
  password: string; // bcrypt hash
  role: 'user' | 'admin';
  balance: number;
  isBlocked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IOrder {
  _id: string;
  userId: string;
  stockId: string;
  stockSymbol: string;
  stockName: string;
  type: 'BUY' | 'SELL';
  quantity: number;
  price: number;
  total: number;
  status: 'COMPLETED' | 'CANCELLED';
  createdAt: string;
}

export interface IHolding {
  _id: string;
  userId: string;
  stockId: string;
  quantity: number;
  averageBuyPrice: number;
  totalInvested: number;
  updatedAt: string;
}

export interface IAppSettings {
  marketNotice: string;
  platformNoticeActive: boolean;
  simulationDisclaimer: string;
  maintenanceMode: boolean;
}

export interface IDatabaseSchema {
  users: IUser[];
  stocks: IStock[];
  charts: IChartData[];
  orders: IOrder[];
  holdings: IHolding[];
  settings: IAppSettings;
}

// Database Manager with disk persistence
class DatabaseManager {
  private dbPath: string;
  private data: IDatabaseSchema;
  private isInitialized = false;

  constructor() {
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      try {
        fs.mkdirSync(dataDir, { recursive: true });
      } catch {
        // ignore
      }
    }
    this.dbPath = path.join(dataDir, 'db.json');
    this.data = {
      users: [],
      stocks: [],
      charts: [],
      orders: [],
      holdings: [],
      settings: {
        marketNotice: 'Simulated Market: All prices, charts, and orders are controlled in real-time by the Admin panel.',
        platformNoticeActive: true,
        simulationDisclaimer: 'StockInvest is a simulation platform for educational purposes. No real money or stock brokerage involved.',
        maintenanceMode: false,
      }
    };
  }

  public async init(): Promise<void> {
    if (this.isInitialized) return;
    try {
      if (fs.existsSync(this.dbPath)) {
        const fileContent = fs.readFileSync(this.dbPath, 'utf-8');
        this.data = JSON.parse(fileContent);
      }
    } catch (err) {
      console.error('Error loading db.json, re-initializing fresh dataset', err);
    }

    await this.seedDefaultDataIfNeeded();
    this.isInitialized = true;
  }

  private save(): void {
    try {
      const dataDir = path.dirname(this.dbPath);
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      fs.writeFileSync(this.dbPath, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to write database to disk:', err);
    }
  }

  public generateId(): string {
    return Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
  }

  // Seeding
  public async seedDefaultDataIfNeeded(forceReset = false): Promise<void> {
    if (forceReset || !this.data.users || this.data.users.length === 0 || !this.data.stocks || this.data.stocks.length === 0) {
      console.log('Seeding initial stock investment database...');
      
      const adminPasswordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD || 'adminpassword123', 10);
      const userPasswordHash = await bcrypt.hash('trader123', 10);

      const adminUser: IUser = {
        _id: 'usr_admin_001',
        name: 'Platform Administrator',
        email: process.env.ADMIN_EMAIL || 'admin@stockinvest.com',
        password: adminPasswordHash,
        role: 'admin',
        balance: 1000000,
        isBlocked: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const demoUser: IUser = {
        _id: 'usr_demo_001',
        name: 'Rahul Sharma (Demo Trader)',
        email: 'trader@stockinvest.com',
        password: userPasswordHash,
        role: 'user',
        balance: 100000, // ₹100,000 default balance
        isBlocked: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      this.data.users = [adminUser, demoUser];

      // Seed 10 Indian Blue-chip Stocks
      const defaultStocksData: Omit<IStock, '_id' | 'createdAt' | 'updatedAt' | 'viewsCount'>[] = [
        {
          symbol: 'TCS',
          name: 'Tata Consultancy Services Ltd.',
          description: 'A global leader in IT services, consulting & business solutions with vast global delivery capabilities.',
          sector: 'Information Technology',
          price: 3520.50,
          change: 85.00,
          changePercent: 2.47,
          direction: 'up',
          isVisible: true,
          isActive: true,
          dayHigh: 3560.00,
          dayLow: 3440.00,
          volume: '2.4M',
          marketCap: '₹12.8L Cr',
        },
        {
          symbol: 'INFY',
          name: 'Infosys Limited',
          description: 'Next-generation digital services and consulting leader driving enterprise cloud transformation.',
          sector: 'Information Technology',
          price: 1720.00,
          change: 30.75,
          changePercent: 1.82,
          direction: 'up',
          isVisible: true,
          isActive: true,
          dayHigh: 1735.00,
          dayLow: 1690.00,
          volume: '4.1M',
          marketCap: '₹7.1L Cr',
        },
        {
          symbol: 'RELIANCE',
          name: 'Reliance Industries Ltd.',
          description: 'Conglomerate spanning energy, petrochemicals, telecommunications (Jio), and retail.',
          sector: 'Energy & Retail',
          price: 2850.00,
          change: -36.00,
          changePercent: -1.25,
          direction: 'down',
          isVisible: true,
          isActive: true,
          dayHigh: 2895.00,
          dayLow: 2835.00,
          volume: '6.8M',
          marketCap: '₹19.3L Cr',
        },
        {
          symbol: 'HDFCBANK',
          name: 'HDFC Bank Limited',
          description: 'India’s premier private sector bank offering banking, loans, credit cards and wealth solutions.',
          sector: 'Banking & Finance',
          price: 1645.20,
          change: 14.80,
          changePercent: 0.91,
          direction: 'up',
          isVisible: true,
          isActive: true,
          dayHigh: 1660.00,
          dayLow: 1630.00,
          volume: '5.2M',
          marketCap: '₹12.5L Cr',
        },
        {
          symbol: 'ICICIBANK',
          name: 'ICICI Bank Limited',
          description: 'Leading multinational banking and financial services company with diversified retail franchise.',
          sector: 'Banking & Finance',
          price: 1180.50,
          change: -8.20,
          changePercent: -0.69,
          direction: 'down',
          isVisible: true,
          isActive: true,
          dayHigh: 1198.00,
          dayLow: 1175.00,
          volume: '3.9M',
          marketCap: '₹8.3L Cr',
        },
        {
          symbol: 'ITC',
          name: 'ITC Limited',
          description: 'Diversified conglomerate spanning FMCG, Hotels, Paperboards & Packaging, Agri Business.',
          sector: 'FMCG',
          price: 495.00,
          change: 0.00,
          changePercent: 0.00,
          direction: 'neutral',
          isVisible: true,
          isActive: true,
          dayHigh: 498.00,
          dayLow: 492.00,
          volume: '8.4M',
          marketCap: '₹6.2L Cr',
        },
        {
          symbol: 'SBIN',
          name: 'State Bank of India',
          description: 'Largest public sector bank and financial services statutory body in India.',
          sector: 'Banking & Finance',
          price: 812.30,
          change: 18.50,
          changePercent: 2.33,
          direction: 'up',
          isVisible: true,
          isActive: true,
          dayHigh: 818.00,
          dayLow: 795.00,
          volume: '11.2M',
          marketCap: '₹7.2L Cr',
        },
        {
          symbol: 'WIPRO',
          name: 'Wipro Limited',
          description: 'Leading technology services and consulting company focused on building innovative solutions.',
          sector: 'Information Technology',
          price: 540.00,
          change: -12.40,
          changePercent: -2.24,
          direction: 'down',
          isVisible: true,
          isActive: true,
          dayHigh: 556.00,
          dayLow: 538.00,
          volume: '2.9M',
          marketCap: '₹2.8L Cr',
        },
        {
          symbol: 'LT',
          name: 'Larsen & Toubro Ltd.',
          description: 'Indian multinational conglomerate in EPC projects, manufacturing, defence and engineering.',
          sector: 'Infrastructure & Engineering',
          price: 3620.00,
          change: 45.00,
          changePercent: 1.26,
          direction: 'up',
          isVisible: true,
          isActive: true,
          dayHigh: 3650.00,
          dayLow: 3580.00,
          volume: '1.7M',
          marketCap: '₹4.9L Cr',
        },
        {
          symbol: 'MARUTI',
          name: 'Maruti Suzuki India Ltd.',
          description: 'Market leader in passenger vehicles in India, combining Japanese quality with Indian scale.',
          sector: 'Automobile',
          price: 12450.00,
          change: 210.00,
          changePercent: 1.72,
          direction: 'up',
          isVisible: true,
          isActive: true,
          dayHigh: 12550.00,
          dayLow: 12280.00,
          volume: '450K',
          marketCap: '₹3.9L Cr',
        },
      ];

      const createdStocks: IStock[] = [];
      const createdCharts: IChartData[] = [];

      defaultStocksData.forEach((s, idx) => {
        const stockId = `stk_${s.symbol.toLowerCase()}_${idx + 1}`;
        const stock: IStock = {
          ...s,
          _id: stockId,
          viewsCount: Math.floor(Math.random() * 80) + 20,
          createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
          updatedAt: new Date().toISOString(),
        };
        createdStocks.push(stock);

        // Generate realistic multi-timeframe charts for each stock
        const basePrice = s.price;
        const timeframes: ('1D' | '1W' | '1M' | '3M' | '6M' | '1Y')[] = ['1D', '1W', '1M', '3M', '6M', '1Y'];

        timeframes.forEach((tf) => {
          let points: IChartPoint[] = [];

          if (tf === '1D') {
            points = [
              { time: '09:15', price: Math.round((basePrice - s.change * 0.9) * 100) / 100 },
              { time: '10:00', price: Math.round((basePrice - s.change * 0.6) * 100) / 100 },
              { time: '11:00', price: Math.round((basePrice - s.change * 0.4) * 100) / 100 },
              { time: '12:00', price: Math.round((basePrice - s.change * 0.7) * 100) / 100 },
              { time: '13:00', price: Math.round((basePrice - s.change * 0.2) * 100) / 100 },
              { time: '14:00', price: Math.round((basePrice + s.change * 0.1) * 100) / 100 },
              { time: '15:00', price: Math.round((basePrice + s.change * 0.05) * 100) / 100 },
              { time: '15:30', price: basePrice },
            ];
          } else if (tf === '1W') {
            points = [
              { time: 'Mon', price: Math.round((basePrice * 0.97) * 100) / 100 },
              { time: 'Tue', price: Math.round((basePrice * 0.985) * 100) / 100 },
              { time: 'Wed', price: Math.round((basePrice * 0.975) * 100) / 100 },
              { time: 'Thu', price: Math.round((basePrice * 0.99) * 100) / 100 },
              { time: 'Fri', price: basePrice },
            ];
          } else if (tf === '1M') {
            points = [
              { time: 'Week 1', price: Math.round((basePrice * 0.94) * 100) / 100 },
              { time: 'Week 2', price: Math.round((basePrice * 0.96) * 100) / 100 },
              { time: 'Week 3', price: Math.round((basePrice * 0.95) * 100) / 100 },
              { time: 'Week 4', price: basePrice },
            ];
          } else if (tf === '3M') {
            points = [
              { time: 'Month -3', price: Math.round((basePrice * 0.90) * 100) / 100 },
              { time: 'Month -2', price: Math.round((basePrice * 0.94) * 100) / 100 },
              { time: 'Month -1', price: Math.round((basePrice * 0.98) * 100) / 100 },
              { time: 'Current', price: basePrice },
            ];
          } else if (tf === '6M') {
            points = [
              { time: 'Month 1', price: Math.round((basePrice * 0.86) * 100) / 100 },
              { time: 'Month 2', price: Math.round((basePrice * 0.89) * 100) / 100 },
              { time: 'Month 3', price: Math.round((basePrice * 0.93) * 100) / 100 },
              { time: 'Month 4', price: Math.round((basePrice * 0.92) * 100) / 100 },
              { time: 'Month 5', price: Math.round((basePrice * 0.97) * 100) / 100 },
              { time: 'Month 6', price: basePrice },
            ];
          } else { // 1Y
            points = [
              { time: 'Q1', price: Math.round((basePrice * 0.80) * 100) / 100 },
              { time: 'Q2', price: Math.round((basePrice * 0.85) * 100) / 100 },
              { time: 'Q3', price: Math.round((basePrice * 0.92) * 100) / 100 },
              { time: 'Q4', price: basePrice },
            ];
          }

          createdCharts.push({
            _id: `cht_${stockId}_${tf.toLowerCase()}`,
            stockId,
            timeframe: tf,
            points,
            updatedAt: new Date().toISOString(),
          });
        });
      });

      this.data.stocks = createdStocks;
      this.data.charts = createdCharts;

      // Seed initial sample demo orders & holdings for Demo Trader
      const tcsStock = createdStocks.find(s => s.symbol === 'TCS')!;
      const infyStock = createdStocks.find(s => s.symbol === 'INFY')!;

      this.data.orders = [
        {
          _id: 'ord_demo_001',
          userId: demoUser._id,
          stockId: tcsStock._id,
          stockSymbol: tcsStock.symbol,
          stockName: tcsStock.name,
          type: 'BUY',
          quantity: 10,
          price: 3400.00,
          total: 34000.00,
          status: 'COMPLETED',
          createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
        },
        {
          _id: 'ord_demo_002',
          userId: demoUser._id,
          stockId: infyStock._id,
          stockSymbol: infyStock.symbol,
          stockName: infyStock.name,
          type: 'BUY',
          quantity: 15,
          price: 1680.00,
          total: 25200.00,
          status: 'COMPLETED',
          createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
        },
      ];

      this.data.holdings = [
        {
          _id: 'hld_demo_001',
          userId: demoUser._id,
          stockId: tcsStock._id,
          quantity: 10,
          averageBuyPrice: 3400.00,
          totalInvested: 34000.00,
          updatedAt: new Date().toISOString(),
        },
        {
          _id: 'hld_demo_002',
          userId: demoUser._id,
          stockId: infyStock._id,
          quantity: 15,
          averageBuyPrice: 1680.00,
          totalInvested: 25200.00,
          updatedAt: new Date().toISOString(),
        },
      ];

      // Adjust demo user's remaining balance
      demoUser.balance = 100000 - 34000 - 25200; // ₹40,800 remaining balance

      this.save();
      console.log('Database successfully seeded with stocks, users, charts, orders, and holdings.');
    }
  }

  // ================= USERS =================
  public getUsers(): IUser[] {
    return this.data.users || [];
  }

  public findUserById(id: string): IUser | undefined {
    return this.data.users.find(u => u._id === id);
  }

  public findUserByEmail(email: string): IUser | undefined {
    return this.data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  public createUser(userData: Omit<IUser, '_id' | 'createdAt' | 'updatedAt'>): IUser {
    const newUser: IUser = {
      ...userData,
      _id: 'usr_' + this.generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }

  public updateUser(id: string, updates: Partial<IUser>): IUser | null {
    const index = this.data.users.findIndex(u => u._id === id);
    if (index === -1) return null;
    this.data.users[index] = {
      ...this.data.users[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.save();
    return this.data.users[index];
  }

  public deleteUser(id: string): boolean {
    const initialLen = this.data.users.length;
    this.data.users = this.data.users.filter(u => u._id !== id);
    // clean holdings and orders
    this.data.orders = this.data.orders.filter(o => o.userId !== id);
    this.data.holdings = this.data.holdings.filter(h => h.userId !== id);
    this.save();
    return this.data.users.length < initialLen;
  }

  // ================= STOCKS =================
  public getAllStocks(): IStock[] {
    return this.data.stocks || [];
  }

  public getVisibleStocks(): IStock[] {
    return (this.data.stocks || []).filter(s => s.isVisible && s.isActive);
  }

  public findStockById(id: string): IStock | undefined {
    return this.data.stocks.find(s => s._id === id || s.symbol.toLowerCase() === id.toLowerCase());
  }

  public createStock(stockData: Omit<IStock, '_id' | 'createdAt' | 'updatedAt' | 'viewsCount'>): IStock {
    const stockId = 'stk_' + this.generateId();
    const newStock: IStock = {
      ...stockData,
      _id: stockId,
      viewsCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.data.stocks.push(newStock);

    // auto-generate base chart timeframes
    const timeframes: ('1D' | '1W' | '1M' | '3M' | '6M' | '1Y')[] = ['1D', '1W', '1M', '3M', '6M', '1Y'];
    const p = newStock.price;
    timeframes.forEach(tf => {
      this.data.charts.push({
        _id: `cht_${stockId}_${tf.toLowerCase()}`,
        stockId,
        timeframe: tf,
        points: [
          { time: tf === '1D' ? '09:15' : 'Point 1', price: Math.round(p * 0.98 * 100) / 100 },
          { time: tf === '1D' ? '12:00' : 'Point 2', price: Math.round(p * 0.99 * 100) / 100 },
          { time: tf === '1D' ? '15:30' : 'Point 3', price: p },
        ],
        updatedAt: new Date().toISOString(),
      });
    });

    this.save();
    return newStock;
  }

  public updateStock(id: string, updates: Partial<IStock>): IStock | null {
    const index = this.data.stocks.findIndex(s => s._id === id);
    if (index === -1) return null;
    this.data.stocks[index] = {
      ...this.data.stocks[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.save();
    return this.data.stocks[index];
  }

  public incrementStockViews(id: string): void {
    const stock = this.findStockById(id);
    if (stock) {
      stock.viewsCount = (stock.viewsCount || 0) + 1;
      this.save();
    }
  }

  public deleteStock(id: string): boolean {
    const initialLen = this.data.stocks.length;
    this.data.stocks = this.data.stocks.filter(s => s._id !== id);
    this.data.charts = this.data.charts.filter(c => c.stockId !== id);
    this.save();
    return this.data.stocks.length < initialLen;
  }

  // ================= CHARTS =================
  public getChartData(stockId: string, timeframe: string): IChartData | undefined {
    return this.data.charts.find(c => c.stockId === stockId && c.timeframe.toUpperCase() === timeframe.toUpperCase());
  }

  public getAllChartsForStock(stockId: string): IChartData[] {
    return this.data.charts.filter(c => c.stockId === stockId);
  }

  public saveChartData(stockId: string, timeframe: '1D' | '1W' | '1M' | '3M' | '6M' | '1Y', points: IChartPoint[]): IChartData {
    const index = this.data.charts.findIndex(c => c.stockId === stockId && c.timeframe.toUpperCase() === timeframe.toUpperCase());
    if (index !== -1) {
      this.data.charts[index].points = points;
      this.data.charts[index].updatedAt = new Date().toISOString();
      this.save();
      return this.data.charts[index];
    } else {
      const newChart: IChartData = {
        _id: `cht_${stockId}_${timeframe.toLowerCase()}`,
        stockId,
        timeframe,
        points,
        updatedAt: new Date().toISOString(),
      };
      this.data.charts.push(newChart);
      this.save();
      return newChart;
    }
  }

  // ================= ORDERS & HOLDINGS =================
  public getOrdersByUser(userId: string): IOrder[] {
    return (this.data.orders || []).filter(o => o.userId === userId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public getAllOrders(): IOrder[] {
    return [...(this.data.orders || [])].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public createOrder(orderData: Omit<IOrder, '_id' | 'createdAt'>): IOrder {
    const newOrder: IOrder = {
      ...orderData,
      _id: 'ord_' + this.generateId(),
      createdAt: new Date().toISOString(),
    };
    this.data.orders.push(newOrder);
    this.save();
    return newOrder;
  }

  public getHoldingsByUser(userId: string): IHolding[] {
    return (this.data.holdings || []).filter(h => h.userId === userId && h.quantity > 0);
  }

  public findHolding(userId: string, stockId: string): IHolding | undefined {
    return this.data.holdings.find(h => h.userId === userId && h.stockId === stockId);
  }

  public updateHolding(userId: string, stockId: string, quantityChange: number, tradePrice: number, isBuy: boolean): IHolding {
    let holding = this.findHolding(userId, stockId);
    if (!holding) {
      holding = {
        _id: 'hld_' + this.generateId(),
        userId,
        stockId,
        quantity: 0,
        averageBuyPrice: 0,
        totalInvested: 0,
        updatedAt: new Date().toISOString(),
      };
      this.data.holdings.push(holding);
    }

    if (isBuy) {
      const newQuantity = holding.quantity + quantityChange;
      const newTotalInvested = holding.totalInvested + (quantityChange * tradePrice);
      holding.averageBuyPrice = newQuantity > 0 ? (newTotalInvested / newQuantity) : tradePrice;
      holding.quantity = newQuantity;
      holding.totalInvested = newTotalInvested;
    } else {
      const newQuantity = Math.max(0, holding.quantity - quantityChange);
      if (newQuantity === 0) {
        holding.totalInvested = 0;
        holding.averageBuyPrice = 0;
      } else {
        holding.totalInvested = newQuantity * holding.averageBuyPrice;
      }
      holding.quantity = newQuantity;
    }

    holding.updatedAt = new Date().toISOString();
    this.save();
    return holding;
  }

  // ================= APP SETTINGS =================
  public getSettings(): IAppSettings {
    return this.data.settings;
  }

  public updateSettings(settings: Partial<IAppSettings>): IAppSettings {
    this.data.settings = {
      ...this.data.settings,
      ...settings,
    };
    this.save();
    return this.data.settings;
  }
}

export const db = new DatabaseManager();
