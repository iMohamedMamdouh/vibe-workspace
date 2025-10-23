import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit, Trash2, Search, Filter, Calendar, Tag } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { expensesAPI, expenseCategoriesAPI } from '../services/api';
import { Expense, CreateExpense, UpdateExpense, ExpenseCategory, CreateExpenseCategory, UpdateExpenseCategory, ExpenseFilters } from '../types';

const Expenses: React.FC = () => {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<ExpenseCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [editingCategory, setEditingCategory] = useState<ExpenseCategory | null>(null);
  const [filters, setFilters] = useState<ExpenseFilters>({});
  
  const [expenseData, setExpenseData] = useState<CreateExpense>({
    categoryId: 0,
    description: '',
    amount: 0,
    date: new Date().toISOString().split('T')[0],
    notes: '',
    createdBy: user?.id || 0,
  });

  const [categoryData, setCategoryData] = useState<CreateExpenseCategory>({
    name: '',
  });

  const fetchData = useCallback(async () => {
    try {
      const [expensesData, categoriesData] = await Promise.all([
        expensesAPI.getAll(filters),
        expenseCategoriesAPI.getAll(),
      ]);
      setExpenses(expensesData);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Failed to load expenses data:', error);
      toast.error('Failed to load expenses data');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingExpense) {
        const updateData: UpdateExpense = {
          categoryId: expenseData.categoryId,
          description: expenseData.description,
          amount: expenseData.amount,
          date: expenseData.date,
          notes: expenseData.notes,
        };
        await expensesAPI.update(editingExpense.id, updateData);
        toast.success('Expense updated successfully');
      } else {
        await expensesAPI.create(expenseData);
        toast.success('Expense added successfully');
      }
      setShowModal(false);
      setEditingExpense(null);
      resetForm();
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save expense');
    }
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        const updateData: UpdateExpenseCategory = {
          name: categoryData.name,
        };
        await expenseCategoriesAPI.update(editingCategory.id, updateData);
        toast.success('Category updated successfully');
      } else {
        await expenseCategoriesAPI.create(categoryData);
        toast.success('Category added successfully');
      }
      setShowCategoryModal(false);
      setEditingCategory(null);
      setCategoryData({ name: '' });
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to save category');
    }
  };

  const handleDelete = async (id: number, description: string) => {
    if (window.confirm(`Are you sure you want to delete "${description}"?`)) {
      try {
        await expensesAPI.delete(id);
        toast.success('Expense deleted successfully');
        fetchData();
      } catch (error: any) {
        toast.error(error.response?.data?.message || 'Failed to delete expense');
      }
    }
  };

  const handleDeleteCategory = async (id: number, name: string) => {
    if (window.confirm(`Are you sure you want to delete category "${name}"? This will also delete all expenses in this category.`)) {
      try {
        await expenseCategoriesAPI.delete(id);
        toast.success('Category deleted successfully');
        fetchData();
      } catch (error: any) {
        toast.error(error.response?.data?.message || 'Failed to delete category');
      }
    }
  };

  const openModal = () => {
    setEditingExpense(null);
    resetForm();
    setShowModal(true);
  };

  const openCategoryModal = () => {
    setEditingCategory(null);
    setCategoryData({ name: '' });
    setShowCategoryModal(true);
  };

  const editExpense = (expense: Expense) => {
    setEditingExpense(expense);
    setExpenseData({
      categoryId: expense.categoryId,
      description: expense.description,
      amount: expense.amount,
      date: expense.date.split('T')[0],
      notes: expense.notes || '',
      createdBy: expense.createdBy,
    });
    setShowModal(true);
  };

  const editCategory = (category: ExpenseCategory) => {
    setEditingCategory(category);
    setCategoryData({ name: category.name });
    setShowCategoryModal(true);
  };

  const resetForm = () => {
    setExpenseData({
      categoryId: 0,
      description: '',
      amount: 0,
      date: new Date().toISOString().split('T')[0],
      notes: '',
      createdBy: user?.id || 0,
    });
  };

  const handleFilterChange = (key: keyof ExpenseFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value || undefined,
    }));
  };

  const clearFilters = () => {
    setFilters({});
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-brown-600">Loading expenses...</div>
      </div>
    );
  }


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-brown-800">Expenses Management</h1>
          <p className="text-brown-600">Track and manage workspace expenses</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={openCategoryModal}
            className="btn-secondary flex items-center"
          >
            <Tag className="w-4 h-4 mr-2" />
            Manage Categories
          </button>
          <button onClick={openModal} className="btn-primary flex items-center">
            <Plus className="w-4 h-4 mr-2" />
            Add Expense
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-brown-600" />
            <input
              type="text"
              placeholder="Search expenses..."
              value={filters.searchTerm || ''}
              onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
              className="input-field"
            />
          </div>
          
          <select
            value={filters.categoryId || ''}
            onChange={(e) => handleFilterChange('categoryId', e.target.value ? parseInt(e.target.value) : undefined)}
            className="input-field"
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-brown-600" />
            <input
              type="date"
              value={filters.startDate || ''}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
              className="input-field"
            />
            <span className="text-brown-600">to</span>
            <input
              type="date"
              value={filters.endDate || ''}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
              className="input-field"
            />
          </div>

          <button
            onClick={clearFilters}
            className="btn-secondary flex items-center"
          >
            <Filter className="w-4 h-4 mr-2" />
            Clear Filters
          </button>
        </div>
      </div>

      {/* Expenses Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-beige-200">
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Date</th>
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Category</th>
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Description</th>
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Amount (LE)</th>
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Notes</th>
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Actions</th>
              </tr>
            </thead>
            <tbody>
              {expenses.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-brown-600">
                    No expenses found
                  </td>
                </tr>
              ) : (
                expenses.map((expense) => (
                  <tr key={expense.id} className="border-b border-beige-100 hover:bg-beige-50">
                    <td className="py-3 px-4 text-brown-600">
                      {new Date(expense.date).toLocaleDateString('en-GB')}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-sage-100 text-sage-800">
                        {expense.categoryName}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-brown-600">{expense.description}</td>
                    <td className="py-3 px-4 text-brown-600 font-semibold">
                      {expense.amount.toFixed(2)} LE
                    </td>
                    <td className="py-3 px-4 text-brown-600">
                      {expense.notes ? (
                        <span className="truncate max-w-xs block" title={expense.notes}>
                          {expense.notes}
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => editExpense(expense)}
                          className="text-sage-600 hover:text-sage-800"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(expense.id, expense.description)}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Expense Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold text-brown-800 mb-4">
              {editingExpense ? 'Edit Expense' : 'Add New Expense'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  Category *
                </label>
                <select
                  value={expenseData.categoryId}
                  onChange={(e) => setExpenseData({ ...expenseData, categoryId: parseInt(e.target.value) })}
                  className="input-field"
                  required
                >
                  <option value={0}>Select Category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  Description *
                </label>
                <input
                  type="text"
                  value={expenseData.description}
                  onChange={(e) => setExpenseData({ ...expenseData, description: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  Amount (LE) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={expenseData.amount}
                  onChange={(e) => setExpenseData({ ...expenseData, amount: parseFloat(e.target.value) || 0 })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  Date *
                </label>
                <input
                  type="date"
                  value={expenseData.date}
                  onChange={(e) => setExpenseData({ ...expenseData, date: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  Notes
                </label>
                <textarea
                  value={expenseData.notes}
                  onChange={(e) => setExpenseData({ ...expenseData, notes: e.target.value })}
                  className="input-field"
                  rows={3}
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button type="submit" className="btn-primary flex-1">
                  {editingExpense ? 'Update' : 'Add'} Expense
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold text-brown-800 mb-4">
              {editingCategory ? 'Edit Category' : 'Add New Category'}
            </h2>
            <form onSubmit={handleCategorySubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  Category Name *
                </label>
                <input
                  type="text"
                  value={categoryData.name}
                  onChange={(e) => setCategoryData({ ...categoryData, name: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button type="submit" className="btn-primary flex-1">
                  {editingCategory ? 'Update' : 'Add'} Category
                </button>
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </form>

            {/* Categories List */}
            <div className="mt-6">
              <h3 className="text-lg font-semibold text-brown-800 mb-3">Existing Categories</h3>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {categories.map((category) => (
                  <div key={category.id} className="flex items-center justify-between p-2 bg-beige-50 rounded">
                    <span className="text-brown-700">{category.name}</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => editCategory(category)}
                        className="text-sage-600 hover:text-sage-800"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(category.id, category.name)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Expenses;
