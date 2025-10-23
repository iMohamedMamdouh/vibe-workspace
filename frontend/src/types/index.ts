export interface Student {
  id: number;
  name: string;
  phone: string;
  college: string;
  joinDate: string;
  totalSessions: number;
  totalSpent: number;
}

export interface CreateStudent {
  name: string;
  phone: string;
  college: string;
}

export interface Session {
  id: number;
  studentId: number;
  studentName: string;
  startTime: string;
  endTime?: string;
  durationHours: number;
  studyCost: number;
  studyCostNote?: string;
  totalCost: number;
  date: string;
  isActive: boolean;
  sales: Sale[];
}

export interface StartSession {
  studentId: number;
}

export interface EndSession {
  sessionId: number;
  purchases: ProductPurchase[];
}

export interface ProductPurchase {
  productId: number;
  quantity: number;
}

export interface Product {
  id: number;
  name: string;
  category: string;
  buyPrice: number;
  sellPrice: number;
  stockQuantity: number;
  totalValue: number;
  createdDate: string;
  lastUpdated?: string;
}

export interface CreateProduct {
  name: string;
  category: string;
  buyPrice: number;
  sellPrice: number;
  stockQuantity: number;
}

export interface Sale {
  id: number;
  productId: number;
  productName: string;
  sessionId?: number;
  quantity: number;
  totalSellAmount: number;
  totalBuyAmount: number;
  profit: number;
  date: string;
}

export interface User {
  id: number;
  username: string;
  role: string;
  createdDate: string;
  lastLogin?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  role: string;
  expiresAt: string;
  id: number;
}

export interface Settings {
  id: number;
  hourlyRate: number; // Legacy field
  firstHourPrice: number;
  secondHourPrice: number;
  subsequentHourPrice: number;
  taxPercentage: number;
  workspaceName: string;
  lastUpdated: string;
}

export interface Dashboard {
  todayIncome: number;
  todayProfit: number;
  todayExpenses: number;
  netProfit: number;
  todayStudyHours: number;
  todaySessions: number;
  activeSessions: number;
  totalStudents: number;
  lowStockItems: number;
  revenueChart: RevenueChart[];
  topProducts: TopProduct[];
  recentSessions: RecentSession[];
}

export interface RevenueChart {
  date: string;
  studyRevenue: number;
  coffeeRevenue: number;
  totalRevenue: number;
}

export interface TopProduct {
  name: string;
  quantitySold: number;
  revenue: number;
}

export interface RecentSession {
  studentName: string;
  startTime: string;
  endTime?: string;
  totalCost: number;
  isActive: boolean;
}

export interface Expense {
  id: number;
  categoryId: number;
  categoryName: string;
  description: string;
  amount: number;
  date: string;
  notes?: string;
  createdBy: number;
  createdDate: string;
}

export interface CreateExpense {
  categoryId: number;
  description: string;
  amount: number;
  date: string;
  notes?: string;
  createdBy: number;
}

export interface UpdateExpense {
  categoryId: number;
  description: string;
  amount: number;
  date: string;
  notes?: string;
}

export interface ExpenseCategory {
  id: number;
  name: string;
  createdDate: string;
}

export interface CreateExpenseCategory {
  name: string;
}

export interface UpdateExpenseCategory {
  name: string;
}

export interface ExpenseFilters {
  startDate?: string;
  endDate?: string;
  categoryId?: number;
  searchTerm?: string;
}
