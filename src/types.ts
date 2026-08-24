export type StockDirection = 'up' | 'down' | 'neutral';
export type ChartTimeframe = '1D' | '1W' | '1M' | '3M' | '6M' | '1Y';
export type TimeFrame = ChartTimeframe;
export type OrderType = 'BUY' | 'SELL';
export type UserRole = 'user' | 'admin';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  balance: number;
  isBlocked: boolean;
  createdAt: string;
  ordersCount?: number;
  holdingsCount?: number;
}

export interface Stock {
  _id: string;
  symbol: string;
  name: string;
  description: string;
  sector: string;
  logo?: string;
  price: number;
  change: number;
  changePercent: number;
  direction: StockDirection;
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

export interface ChartPoint {
  time: string;
  price: number;
  volume?: number;
}

export interface ChartData {
  _id: string;
  stockId: string;
  timeframe: ChartTimeframe;
  points: ChartPoint[];
  updatedAt: string;
}

export interface Order {
  _id: string;
  userId: string;
  stockId: string;
  stockSymbol: string;
  stockName: string;
  type: OrderType;
  quantity: number;
  price: number;
  total: number;
  status: 'COMPLETED' | 'CANCELLED';
  createdAt: string;
  userName?: string;
  userEmail?: string;
}

export interface Holding {
  _id: string;
  stockId: string;
  stockSymbol: string;
  stockName: string;
  quantity: number;
  averageBuyPrice: number;
  currentPrice: number;
  totalInvested: number;
  currentValue: number;
  profitLoss: number;
  profitLossPercent: number;
  todayChange: number;
  stockDirection: StockDirection;
  isVisible: boolean;
  isActive: boolean;
}

export interface PortfolioSummary {
  balance: number;
  totalInvested: number;
  totalCurrentValue: number;
  totalNetWorth: number;
  totalProfitLoss: number;
  totalProfitLossPercent: number;
  todayTotalChange: number;
  holdingsCount: number;
  holdings: Holding[];
}

export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  blockedUsers: number;
  totalStocks: number;
  visibleStocks: number;
  hiddenStocks: number;
  activeStocks: number;
  totalOrders: number;
  buyOrders: number;
  sellOrders: number;
  totalSimulatedVolume: number;
}

export interface AppSettings {
  platformNotice: string;
  isNoticeActive: boolean;
  allowRegistration: boolean;
  defaultStartingBalance: number;
  marketNotice?: string;
  platformNoticeActive?: boolean;
  simulationDisclaimer?: string;
  maintenanceMode?: boolean;
}

export type PlatformSettings = AppSettings;
