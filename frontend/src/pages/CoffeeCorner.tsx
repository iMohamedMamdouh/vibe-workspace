import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Package, AlertTriangle, TrendingUp } from 'lucide-react';
import { Product, CreateProduct } from '../types';
import { productsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

const CoffeeCorner: React.FC = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showStockModal, setShowStockModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<CreateProduct>({
    name: '',
    category: '',
    buyPrice: 0,
    sellPrice: 0,
    stockQuantity: 0,
  });
  const [stockData, setStockData] = useState({
    quantity: 0,
    newBuyPrice: 0,
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const data = await productsAPI.getAll();
      setProducts(data);
    } catch (error) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await productsAPI.update(editingProduct.id, formData);
        toast.success('Product updated successfully');
      } else {
        await productsAPI.create(formData);
        toast.success('Product created successfully');
      }
      setShowModal(false);
      setEditingProduct(null);
      resetForm();
      fetchProducts();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  const handleStockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    try {
      await productsAPI.addStock(
        selectedProduct.id,
        stockData.quantity,
        stockData.newBuyPrice > 0 ? stockData.newBuyPrice : undefined
      );
      toast.success('Stock updated successfully');
      setShowStockModal(false);
      setSelectedProduct(null);
      setStockData({ quantity: 0, newBuyPrice: 0 });
      fetchProducts();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update stock');
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      category: product.category,
      buyPrice: product.buyPrice,
      sellPrice: product.sellPrice,
      stockQuantity: product.stockQuantity,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number, productName: string) => {
    const firstConfirm = window.confirm(`Are you sure you want to delete "${productName}"? This action cannot be undone.`);
    if (!firstConfirm) return;

    try {
      await productsAPI.delete(id);
      toast.success(`${productName} deleted successfully`);
      fetchProducts();
    } catch (error: any) {
      console.error('Delete error:', error);
      const message = error.response?.data?.message || 'Failed to delete product';
      
      // If deletion failed due to sales records, offer force delete option
      if (message.includes('sales records')) {
        const forceDelete = window.confirm(
          `${message}\n\nDo you want to FORCE DELETE this product? This will:\n` +
          `• Delete the product permanently\n` +
          `• Delete ALL sales records for this product\n` +
          `• This action CANNOT be undone!\n\n` +
          `Click OK only if you're absolutely sure.`
        );
        
        if (forceDelete) {
          try {
            await productsAPI.forceDelete(id);
            toast.success(`${productName} and all its sales records deleted successfully`);
            fetchProducts();
          } catch (forceError: any) {
            toast.error('Force delete failed: ' + (forceError.response?.data?.message || 'Unknown error'));
          }
        }
      } else {
        toast.error(message, { duration: 6000 });
      }
    }
  };

  const handleAddStock = (product: Product) => {
    setSelectedProduct(product);
    setStockData({ quantity: 0, newBuyPrice: product.buyPrice });
    setShowStockModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category: '',
      buyPrice: 0,
      sellPrice: 0,
      stockQuantity: 0,
    });
  };

  const openModal = () => {
    setEditingProduct(null);
    resetForm();
    setShowModal(true);
  };

  const categories = Array.from(new Set(products.map(p => p.category).filter(Boolean)));
  const lowStockProducts = products.filter(p => p.stockQuantity <= 10);
  const totalValue = products.reduce((sum, p) => sum + (p.buyPrice * p.stockQuantity), 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brown-700"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-brown-800">Coffee Corner</h1>
          <p className="text-brown-600 mt-2">Manage inventory, prices, and stock levels</p>
        </div>
        {user?.role === 'Admin' && (
          <button onClick={openModal} className="btn-primary flex items-center">
            <Plus className="w-5 h-5 mr-2" />
            Add Product
          </button>
        )}
      </div>

      {/* Summary Cards */}
      <div className={`grid grid-cols-1 gap-6 ${user?.role === 'Admin' ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-xl bg-sage-100">
              <Package className="w-6 h-6 text-sage-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-brown-600">Total Products</p>
              <p className="text-2xl font-bold text-brown-800">{products.length}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-xl bg-red-100">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-brown-600">Low Stock Items</p>
              <p className="text-2xl font-bold text-brown-800">{lowStockProducts.length}</p>
            </div>
          </div>
        </div>

        {user?.role === 'Admin' && (
          <div className="card">
            <div className="flex items-center">
              <div className="p-3 rounded-xl bg-brown-100">
                <TrendingUp className="w-6 h-6 text-brown-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-brown-600">Total Inventory Value</p>
                <p className="text-2xl font-bold text-brown-800">{totalValue.toFixed(2)} LE</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Low Stock Alert */}
      {lowStockProducts.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center mb-2">
            <AlertTriangle className="w-5 h-5 text-red-600 mr-2" />
            <h3 className="font-semibold text-red-800">Low Stock Alert</h3>
          </div>
          <p className="text-red-700 mb-3">The following items are running low on stock:</p>
          <div className="flex flex-wrap gap-2">
            {lowStockProducts.map((product) => (
              <span
                key={product.id}
                className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm"
              >
                {product.name} ({product.stockQuantity} left)
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Products Table */}
      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-beige-200">
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Product</th>
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Category</th>
                {user?.role === 'Admin' && (
                  <th className="text-left py-3 px-4 font-semibold text-brown-800">Buy Price</th>
                )}
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Sell Price</th>
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Stock</th>
                {user?.role === 'Admin' && (
                  <>
                    <th className="text-left py-3 px-4 font-semibold text-brown-800">Total Value</th>
                    <th className="text-left py-3 px-4 font-semibold text-brown-800">Profit Margin</th>
                  </>
                )}
                {user?.role === 'Admin' && (
                  <th className="text-left py-3 px-4 font-semibold text-brown-800">Actions</th>
                )}
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const profitMargin = ((product.sellPrice - product.buyPrice) / product.sellPrice * 100);
                const isLowStock = product.stockQuantity <= 10;
                
                return (
                  <tr key={product.id} className={`border-b border-beige-100 hover:bg-beige-50 ${isLowStock ? 'bg-red-50' : ''}`}>
                    <td className="py-3 px-4 font-medium text-brown-800">{product.name}</td>
                    <td className="py-3 px-4 text-brown-600">{product.category}</td>
                    {user?.role === 'Admin' && (
                      <td className="py-3 px-4 text-brown-600">{product.buyPrice.toFixed(2)} LE</td>
                    )}
                    <td className="py-3 px-4 text-brown-600">{product.sellPrice.toFixed(2)} LE</td>
                    <td className="py-3 px-4">
                      <span className={`font-medium ${isLowStock ? 'text-red-600' : 'text-brown-800'}`}>
                        {product.stockQuantity}
                      </span>
                    </td>
                    {user?.role === 'Admin' && (
                      <>
                        <td className="py-3 px-4 text-brown-600">{product.totalValue.toFixed(2)} LE</td>
                        <td className="py-3 px-4">
                          <span className={`font-medium ${profitMargin > 30 ? 'text-sage-600' : profitMargin > 15 ? 'text-brown-600' : 'text-red-600'}`}>
                            {profitMargin.toFixed(1)}%
                          </span>
                        </td>
                      </>
                    )}
                    {user?.role === 'Admin' && (
                      <td className="py-3 px-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleAddStock(product)}
                            className="p-2 text-sage-600 hover:bg-sage-100 rounded-lg transition-colors"
                            title="Add Stock"
                          >
                            <Package className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleEdit(product)}
                            className="p-2 text-brown-600 hover:bg-brown-100 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(product.id, product.name)}
                            className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
          {products.length === 0 && (
            <div className="text-center py-8 text-brown-500">
              No products found
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Product Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-bold text-brown-800 mb-4">
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  Product Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                  placeholder="Enter product name"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  Category
                </label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="input-field"
                  placeholder="Enter category"
                  list="categories"
                />
                <datalist id="categories">
                  {categories.map((category) => (
                    <option key={category} value={category} />
                  ))}
                </datalist>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-brown-700 mb-2">
                    Buy Price (LE)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={formData.buyPrice}
                    onChange={(e) => setFormData({ ...formData, buyPrice: parseFloat(e.target.value) })}
                    className="input-field"
                    placeholder="0.00"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-brown-700 mb-2">
                    Sell Price (LE)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={formData.sellPrice}
                    onChange={(e) => setFormData({ ...formData, sellPrice: parseFloat(e.target.value) })}
                    className="input-field"
                    placeholder="0.00"
                  />
                </div>
              </div>
              
              {!editingProduct && (
                <div>
                  <label className="block text-sm font-medium text-brown-700 mb-2">
                    Initial Stock Quantity
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={formData.stockQuantity}
                    onChange={(e) => setFormData({ ...formData, stockQuantity: parseInt(e.target.value) })}
                    className="input-field"
                    placeholder="0"
                  />
                </div>
              )}
              
              <div className="flex space-x-3 pt-4">
                <button type="submit" className="flex-1 btn-primary">
                  {editingProduct ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Stock Modal */}
      {showStockModal && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-bold text-brown-800 mb-4">
              Add Stock - {selectedProduct.name}
            </h2>
            <form onSubmit={handleStockSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  Quantity to Add
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={stockData.quantity}
                  onChange={(e) => setStockData({ ...stockData, quantity: parseInt(e.target.value) })}
                  className="input-field"
                  placeholder="Enter quantity"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  New Buy Price (optional)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={stockData.newBuyPrice}
                  onChange={(e) => setStockData({ ...stockData, newBuyPrice: parseFloat(e.target.value) })}
                  className="input-field"
                  placeholder={`Current: ${selectedProduct.buyPrice.toFixed(2)} LE`}
                />
                <p className="text-xs text-brown-500 mt-1">
                  Leave empty to keep current buy price
                </p>
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button type="submit" className="flex-1 btn-success">
                  Add Stock
                </button>
                <button
                  type="button"
                  onClick={() => setShowStockModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CoffeeCorner;
