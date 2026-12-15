import axios from 'axios';
import {
  Student,
  CreateStudent,
  Session,
  StartSession,
  EndSession,
  Product,
  CreateProduct,
  Sale,
  LoginRequest,
  LoginResponse,
  Settings,
  Dashboard,
  Expense,
  CreateExpense,
  UpdateExpense,
  ExpenseCategory,
  CreateExpenseCategory,
  UpdateExpenseCategory,
  ExpenseFilters,
} from '../types';

// In development (npm start) the API runs separately on port 5000.
// In the packaged app the backend serves this site itself, so the API is on the same address.
const API_BASE_URL =
  process.env.REACT_APP_API_URL ||
  (process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:5000/api');

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials: LoginRequest): Promise<LoginResponse> =>
    api.post('/auth/login', credentials).then((res) => res.data),
  
  changePassword: (currentPassword: string, newPassword: string) =>
    api.post('/auth/change-password', { currentPassword, newPassword }),
};

// Students API
export const studentsAPI = {
  getAll: (): Promise<Student[]> =>
    api.get('/students').then((res) => res.data),
  
  getById: (id: number): Promise<Student> =>
    api.get(`/students/${id}`).then((res) => res.data),
  
  search: (searchTerm: string): Promise<Student[]> =>
    api.get(`/students/search?searchTerm=${encodeURIComponent(searchTerm)}`).then((res) => res.data),
  
  create: (student: CreateStudent): Promise<Student> =>
    api.post('/students', student).then((res) => res.data),
  
  update: (id: number, student: Partial<CreateStudent>): Promise<Student> =>
    api.put(`/students/${id}`, student).then((res) => res.data),
  
  delete: (id: number): Promise<void> =>
    api.delete(`/students/${id}`),
};

// Sessions API
export const sessionsAPI = {
  getAll: (): Promise<Session[]> =>
    api.get('/sessions').then((res) => res.data),
  
  getById: (id: number): Promise<Session> =>
    api.get(`/sessions/${id}`).then((res) => res.data),
  
  getActive: (): Promise<Session[]> =>
    api.get('/sessions/active').then((res) => res.data),
  
  getByStudent: (studentId: number): Promise<Session[]> =>
    api.get(`/sessions/student/${studentId}`).then((res) => res.data),
  
  getByDateRange: (startDate: string, endDate: string): Promise<Session[]> =>
    api.get(`/sessions/date-range?startDate=${startDate}&endDate=${endDate}`).then((res) => res.data),
  
  start: (session: StartSession): Promise<Session> =>
    api.post('/sessions/start', session).then((res) => res.data),
  
  end: (session: EndSession): Promise<Session> =>
    api.post('/sessions/end', session).then((res) => res.data),
  
  updateStudyCost: (id: number, studyCost: number, note?: string): Promise<Session> =>
    api.put(`/sessions/${id}/study-cost`, { studyCost, note }).then((res) => res.data),

  delete: (id: number): Promise<void> =>
    api.delete(`/sessions/${id}`),
};

// Products API
export const productsAPI = {
  getAll: (): Promise<Product[]> =>
    api.get('/products').then((res) => res.data),
  
  getById: (id: number): Promise<Product> =>
    api.get(`/products/${id}`).then((res) => res.data),
  
  getLowStock: (threshold: number = 10): Promise<Product[]> =>
    api.get(`/products/low-stock?threshold=${threshold}`).then((res) => res.data),
  
  create: (product: CreateProduct): Promise<Product> =>
    api.post('/products', product).then((res) => res.data),
  
  update: (id: number, product: Partial<CreateProduct>): Promise<Product> =>
    api.put(`/products/${id}`, product).then((res) => res.data),
  
  delete: (id: number): Promise<void> =>
    api.delete(`/products/${id}`),
  
  forceDelete: (id: number): Promise<void> =>
    api.delete(`/products/${id}/force`),
  
  addStock: (productId: number, quantity: number, newBuyPrice?: number) =>
    api.post('/products/add-stock', { productId, quantity, newBuyPrice }),
};

// Sales API
export const salesAPI = {
  getAll: (): Promise<Sale[]> =>
    api.get('/sales').then((res) => res.data),
  
  getByDateRange: (startDate: string, endDate: string): Promise<Sale[]> =>
    api.get(`/sales/date-range?startDate=${startDate}&endDate=${endDate}`).then((res) => res.data),
  
  getByProduct: (productId: number): Promise<Sale[]> =>
    api.get(`/sales/product/${productId}`).then((res) => res.data),
};

// Dashboard API
export const dashboardAPI = {
  getData: (): Promise<Dashboard> =>
    api.get('/dashboard').then((res) => res.data),
  
  getRevenueChart: (days: number = 7) =>
    api.get(`/dashboard/revenue-chart?days=${days}`).then((res) => res.data),
};

// Settings API
export const settingsAPI = {
  get: (): Promise<Settings> =>
    api.get('/settings').then((res) => res.data),
  
  update: (settings: Settings): Promise<Settings> =>
    api.put('/settings', settings).then((res) => res.data),
};

// Expenses API
export const expensesAPI = {
  getAll: (filters?: ExpenseFilters): Promise<Expense[]> => {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);
    if (filters?.categoryId) params.append('categoryId', filters.categoryId.toString());
    if (filters?.searchTerm) params.append('searchTerm', filters.searchTerm);
    
    const queryString = params.toString();
    const url = queryString ? `/expenses?${queryString}` : '/expenses';
    return api.get(url).then((res) => res.data);
  },
  
  getById: (id: number): Promise<Expense> =>
    api.get(`/expenses/${id}`).then((res) => res.data),
  
  create: (expense: CreateExpense): Promise<Expense> =>
    api.post('/expenses', expense).then((res) => res.data),
  
  update: (id: number, expense: UpdateExpense): Promise<Expense> =>
    api.put(`/expenses/${id}`, expense).then((res) => res.data),
  
  delete: (id: number): Promise<void> =>
    api.delete(`/expenses/${id}`),
  
  getTotal: (startDate?: string, endDate?: string): Promise<number> => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const queryString = params.toString();
    const url = queryString ? `/expenses/total?${queryString}` : '/expenses/total';
    return api.get(url).then((res) => res.data);
  },
};

// Expense Categories API
export const expenseCategoriesAPI = {
  getAll: (): Promise<ExpenseCategory[]> =>
    api.get('/expensecategories').then((res) => res.data),
  
  getById: (id: number): Promise<ExpenseCategory> =>
    api.get(`/expensecategories/${id}`).then((res) => res.data),
  
  create: (category: CreateExpenseCategory): Promise<ExpenseCategory> =>
    api.post('/expensecategories', category).then((res) => res.data),
  
  update: (id: number, category: UpdateExpenseCategory): Promise<ExpenseCategory> =>
    api.put(`/expensecategories/${id}`, category).then((res) => res.data),
  
  delete: (id: number): Promise<void> =>
    api.delete(`/expensecategories/${id}`),
};
