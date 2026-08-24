import {
  User,
  Stock,
  ChartData,
  ChartTimeframe,
  Order,
  PortfolioSummary,
  AdminStats,
  AppSettings,
  StockDirection,
} from '../types';

const API_BASE = '/api';

class ApiService {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> || {}),
    };

    // Include local token if stored (cookie is also automatically passed)
    const token = localStorage.getItem('stock_auth_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
      credentials: 'include',
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMsg = data.message || `Request failed with status ${response.status}`;
      throw new Error(errorMsg);
    }

    return data as T;
  }

  // ================= AUTH =================
  async register(name: string, email: string, password: string): Promise<{ user: User; token: string; message: string }> {
    const res = await this.request<{ user: User; token: string; message: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    if (res.token) {
      localStorage.setItem('stock_auth_token', res.token);
    }
    return res;
  }

  async login(email: string, password: string): Promise<{ user: User; token: string; message: string }> {
    const res = await this.request<{ user: User; token: string; message: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (res.token) {
      localStorage.setItem('stock_auth_token', res.token);
    }
    return res;
  }

  async logout(): Promise<void> {
    await this.request('/auth/logout', { method: 'POST' });
    localStorage.removeItem('stock_auth_token');
  }

  async getMe(): Promise<{ user: User }> {
    return this.request<{ user: User }>('/auth/me');
  }

  async resetBalance(): Promise<{ balance: number; message: string }> {
    return this.request<{ balance: number; message: string }>('/auth/reset-balance', {
      method: 'POST',
    });
  }

  // ================= STOCKS =================
  async getStocks(params?: { search?: string; sector?: string; sort?: string }): Promise<{ count: number; stocks: Stock[] }> {
    const query = new URLSearchParams();
    if (params?.search) query.set('search', params.search);
    if (params?.sector) query.set('sector', params.sector);
    if (params?.sort) query.set('sort', params.sort);
    
    const qs = query.toString() ? `?${query.toString()}` : '';
    return this.request<{ count: number; stocks: Stock[] }>(`/stocks${qs}`);
  }

  async getStock(id: string): Promise<{ stock: Stock }> {
    return this.request<{ stock: Stock }>(`/stocks/${id}`);
  }

  async getChartData(id: string, timeframe: ChartTimeframe): Promise<ChartData> {
    return this.request<ChartData>(`/stocks/${id}/chart/${timeframe}`);
  }

  async getStockChart(id: string, timeframe: ChartTimeframe): Promise<ChartData> {
    return this.getChartData(id, timeframe);
  }

  async getSectors(): Promise<{ sectors: string[] }> {
    return this.request<{ sectors: string[] }>('/stocks/sectors');
  }

  async getSettings(): Promise<{ settings: AppSettings }> {
    return this.request<{ settings: AppSettings }>('/stocks/meta/settings');
  }

  async getAdminSettings(): Promise<{ settings: AppSettings }> {
    return this.getSettings();
  }

  // ================= TRADING =================
  async buyStock(stockId: string, quantity: number): Promise<{ message: string; order: Order; newBalance: number }> {
    return this.request<{ message: string; order: Order; newBalance: number }>('/orders/buy', {
      method: 'POST',
      body: JSON.stringify({ stockId, quantity }),
    });
  }

  async sellStock(stockId: string, quantity: number): Promise<{ message: string; order: Order; newBalance: number }> {
    return this.request<{ message: string; order: Order; newBalance: number }>('/orders/sell', {
      method: 'POST',
      body: JSON.stringify({ stockId, quantity }),
    });
  }

  async getOrders(): Promise<{ count: number; orders: Order[] }> {
    return this.request<{ count: number; orders: Order[] }>('/orders');
  }

  async getPortfolio(): Promise<{ portfolio: PortfolioSummary }> {
    return this.request<{ portfolio: PortfolioSummary }>('/portfolio/summary');
  }

  // ================= ADMIN =================
  async getAdminDashboard(): Promise<{ stats: AdminStats; recentOrders: Order[]; mostViewedStocks: Stock[] }> {
    return this.request<{ stats: AdminStats; recentOrders: Order[]; mostViewedStocks: Stock[] }>('/admin/dashboard');
  }

  async getAdminStocks(): Promise<{ count: number; stocks: Stock[] }> {
    return this.request<{ count: number; stocks: Stock[] }>('/admin/stocks');
  }

  async createStock(stock: Partial<Stock>): Promise<{ message: string; stock: Stock }> {
    return this.request<{ message: string; stock: Stock }>('/admin/stocks', {
      method: 'POST',
      body: JSON.stringify(stock),
    });
  }

  async createAdminStock(stock: Partial<Stock>): Promise<{ message: string; stock: Stock }> {
    return this.createStock(stock);
  }

  async updateStock(id: string, stock: Partial<Stock>): Promise<{ message: string; stock: Stock }> {
    return this.request<{ message: string; stock: Stock }>(`/admin/stocks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(stock),
    });
  }

  async updateAdminStock(id: string, stock: Partial<Stock>): Promise<{ message: string; stock: Stock }> {
    return this.updateStock(id, stock);
  }

  async toggleStockVisibility(id: string, isVisible?: boolean): Promise<{ message: string; stock: Stock }> {
    return this.request<{ message: string; stock: Stock }>(`/admin/stocks/${id}/visibility`, {
      method: 'PATCH',
      body: JSON.stringify({ isVisible }),
    });
  }

  async toggleStockStatus(id: string, isActive?: boolean): Promise<{ message: string; stock: Stock }> {
    return this.request<{ message: string; stock: Stock }>(`/admin/stocks/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ isActive }),
    });
  }

  async setStockDirection(id: string, direction: StockDirection): Promise<{ message: string; stock: Stock }> {
    return this.request<{ message: string; stock: Stock }>(`/admin/stocks/${id}/direction`, {
      method: 'PATCH',
      body: JSON.stringify({ direction }),
    });
  }

  async updateStockPrice(id: string, data: { price: number; change?: number; changePercent?: number; direction?: StockDirection }): Promise<{ message: string; stock: Stock }> {
    return this.request<{ message: string; stock: Stock }>(`/admin/stocks/${id}/price`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async deleteStock(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/admin/stocks/${id}`, {
      method: 'DELETE',
    });
  }

  async deleteAdminStock(id: string): Promise<{ message: string }> {
    return this.deleteStock(id);
  }

  async getAdminStockCharts(stockId: string): Promise<{ stock: Stock; charts: ChartData[] }> {
    return this.request<{ stock: Stock; charts: ChartData[] }>(`/admin/stocks/${stockId}/charts`);
  }

  async saveAdminChartData(stockId: string, timeframe: ChartTimeframe, points: { time: string; price: number }[]): Promise<{ message: string; chart: ChartData }> {
    return this.request<{ message: string; chart: ChartData }>(`/admin/stocks/${stockId}/chart`, {
      method: 'PUT',
      body: JSON.stringify({ timeframe, points }),
    });
  }

  async updateAdminChart(stockId: string, timeframe: ChartTimeframe, points: { time: string; price: number }[]): Promise<{ message: string; points: { time: string; price: number }[] }> {
    const res = await this.saveAdminChartData(stockId, timeframe, points);
    return { message: res.message, points: res.chart.points };
  }

  async getAdminUsers(): Promise<{ count: number; users: (User & { ordersCount: number; holdingsCount: number })[] }> {
    return this.request<{ count: number; users: (User & { ordersCount: number; holdingsCount: number })[] }>('/admin/users');
  }

  async toggleUserBlock(id: string, isBlocked?: boolean): Promise<{ message: string; user: User }> {
    return this.request<{ message: string; user: User }>(`/admin/users/${id}/block`, {
      method: 'PATCH',
      body: JSON.stringify({ isBlocked }),
    });
  }

  async toggleUserStatus(id: string, isBlocked?: boolean): Promise<{ message: string; user: User }> {
    return this.toggleUserBlock(id, isBlocked);
  }

  async updateUserBalance(id: string, balance: number): Promise<{ message: string; user: User }> {
    return this.request<{ message: string; user: User }>(`/admin/users/${id}/balance`, {
      method: 'PATCH',
      body: JSON.stringify({ balance }),
    });
  }

  async deleteUser(id: string): Promise<{ message: string }> {
    return this.request<{ message: string }>(`/admin/users/${id}`, {
      method: 'DELETE',
    });
  }

  async getAdminOrders(): Promise<{ count: number; orders: Order[] }> {
    return this.request<{ count: number; orders: Order[] }>('/admin/orders');
  }

  async updateSettings(settings: Partial<AppSettings>): Promise<{ message: string; settings: AppSettings }> {
    return this.request<{ message: string; settings: AppSettings }>('/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  }

  async updateAdminSettings(settings: Partial<AppSettings>): Promise<{ message: string; settings: AppSettings }> {
    return this.updateSettings(settings);
  }

  async resetDemoData(): Promise<{ message: string }> {
    return this.request<{ message: string }>('/admin/seed-reset', {
      method: 'POST',
    });
  }

  async resetDatabase(): Promise<{ message: string }> {
    return this.resetDemoData();
  }
}

export const api = new ApiService();
