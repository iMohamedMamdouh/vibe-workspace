import React, { useState, useEffect, useCallback } from 'react';
import { Clock, Square, ShoppingCart, User, Search, Trash2 } from 'lucide-react';
import { Session, Product, ProductPurchase, Settings } from '../types';
import { sessionsAPI, productsAPI, settingsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import PricingBreakdown from '../components/PricingBreakdown';
import toast from 'react-hot-toast';

const Sessions: React.FC = () => {
  const { user } = useAuth();
  const [activeSessions, setActiveSessions] = useState<Session[]>([]);
  const [filteredActiveSessions, setFilteredActiveSessions] = useState<Session[]>([]);
  const [recentSessions, setRecentSessions] = useState<Session[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEndModal, setShowEndModal] = useState(false);
  const [showItemsModal, setShowItemsModal] = useState(false);
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [purchases, setPurchases] = useState<ProductPurchase[]>([]);
  const [activeSessionSearch, setActiveSessionSearch] = useState('');
  const [settings, setSettings] = useState<Settings | null>(null);
  const [customPrice, setCustomPrice] = useState<number>(0);
  const [priceNote, setPriceNote] = useState<string>('');

  const fetchData = useCallback(async () => {
    try {
      // Fetch basic data that both admin and staff need
      const activeData = await sessionsAPI.getActive();
      const allSessions = await sessionsAPI.getAll();
      const productsData = await productsAPI.getAll();
      
      setActiveSessions(activeData);
      setFilteredActiveSessions(activeData);
      setRecentSessions(allSessions.filter((s: Session) => !s.isActive).slice(0, 10));
      setProducts(productsData);
      
      // Only fetch settings for admin users
      if (user?.role === 'Admin') {
        try {
          const settingsData = await settingsAPI.get();
          setSettings(settingsData);
        } catch (error) {
          console.warn('Failed to load settings (admin only)');
        }
      }
      // For staff users, we don't need settings for price editing
    } catch (error) {
      toast.error('Failed to load sessions data');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user, fetchData]);


  const handleEndSession = (session: Session) => {
    setSelectedSession(session);
    setPurchases([]);
    setShowEndModal(true);
  };

  const handleEditPrice = (session: Session) => {
    setSelectedSession(session);
    setCustomPrice(session.studyCost);
    setPriceNote('');
    setShowPriceModal(true);
  };

  const handleSavePrice = async () => {
    if (!selectedSession || customPrice < 0) {
      toast.error('Please enter a valid price');
      return;
    }

    try {
      // Persist change to backend
      const updated = await sessionsAPI.updateStudyCost(selectedSession.id, customPrice, priceNote);

      const updatedSessions = activeSessions.map(s => 
        s.id === selectedSession.id 
          ? { ...s, studyCost: updated.studyCost, totalCost: updated.totalCost }
          : s
      );
      
      // Also update recent sessions if the session is there
      const updatedRecentSessions = recentSessions.map(s => 
        s.id === selectedSession.id 
          ? { ...s, studyCost: updated.studyCost, totalCost: updated.totalCost }
          : s
      );
      
      setActiveSessions(updatedSessions);
      setFilteredActiveSessions(updatedSessions);
      setRecentSessions(updatedRecentSessions);
      
      toast.success(`Price updated to ${customPrice.toFixed(2)} LE${priceNote ? ` - ${priceNote}` : ''}`);
      setShowPriceModal(false);
    } catch (error) {
      toast.error('Failed to update price');
    }
  };

  const handleShowItems = (session: Session) => {
    setSelectedSession(session);
    setShowItemsModal(true);
  };

  const handleDeleteSession = async (sessionId: number, studentName: string) => {
    if (window.confirm(`Are you sure you want to delete this session for ${studentName}? This action cannot be undone.`)) {
      try {
        // We'll need to add this API endpoint
        await sessionsAPI.delete(sessionId);
        toast.success('Session deleted successfully');
        await fetchData(); // Refresh the data
      } catch (error: any) {
        toast.error(error.response?.data?.message || 'Failed to delete session');
      }
    }
  };

  // Debounced search for active sessions
  const debouncedActiveSearch = useCallback(
    (() => {
      let timeoutId: NodeJS.Timeout;
      return (searchValue: string) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          if (searchValue.trim()) {
            const filtered = activeSessions.filter(session =>
              session.studentName.toLowerCase().includes(searchValue.toLowerCase())
            );
            setFilteredActiveSessions(filtered);
          } else {
            setFilteredActiveSessions(activeSessions);
          }
        }, 300);
      };
    })(),
    [activeSessions]
  );

  // Handle active session search
  useEffect(() => {
    debouncedActiveSearch(activeSessionSearch);
  }, [activeSessionSearch, debouncedActiveSearch]);

  const addPurchase = () => {
    setPurchases([...purchases, { productId: 0, quantity: 1 }]);
  };

  const updatePurchase = (index: number, field: keyof ProductPurchase, value: number) => {
    const updated = [...purchases];
    updated[index] = { ...updated[index], [field]: value };
    setPurchases(updated);
  };

  const removePurchase = (index: number) => {
    setPurchases(purchases.filter((_, i) => i !== index));
  };

  const submitEndSession = async () => {
    if (!selectedSession) return;

    try {
      const validPurchases = purchases.filter(p => p.productId > 0 && p.quantity > 0);
      await sessionsAPI.end({
        sessionId: selectedSession.id,
        purchases: validPurchases,
      });
      
      toast.success('Session ended successfully');
      setShowEndModal(false);
      setSelectedSession(null);
      setPurchases([]);
      await fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to end session');
    }
  };

  const formatDuration = (startTime: string, endTime?: string) => {
    const start = new Date(startTime);
    const end = endTime ? new Date(endTime) : new Date();
    const diff = end.getTime() - start.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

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
      <div>
        <h1 className="text-3xl font-bold text-brown-800">Sessions</h1>
        <p className="text-brown-600 mt-2">Monitor active sessions and manage study time</p>
      </div>

      {/* Active Sessions */}
      <div className="card">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-brown-800 flex items-center">
            <Clock className="w-6 h-6 mr-2 text-sage-600" />
            Active Sessions ({filteredActiveSessions.length})
          </h2>
        </div>
        
        {/* Search for Active Sessions */}
        {activeSessions.length > 0 && (
          <div className="mb-4">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-brown-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search active sessions by student name..."
                value={activeSessionSearch}
                onChange={(e) => setActiveSessionSearch(e.target.value)}
                className="input-field pl-10"
              />
            </div>
            {activeSessionSearch && (
              <div className="mt-2 text-sm text-brown-600">
                Showing {filteredActiveSessions.length} of {activeSessions.length} active sessions
              </div>
            )}
          </div>
        )}
        
        {filteredActiveSessions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredActiveSessions.map((session) => (
              <div key={session.id} className="bg-sage-50 border border-sage-200 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center">
                    <User className="w-5 h-5 text-sage-600 mr-2" />
                    <h3 className="font-semibold text-brown-800">{session.studentName}</h3>
                  </div>
                  <span className="bg-sage-600 text-white text-xs px-2 py-1 rounded-full">
                    Active
                  </span>
                </div>
                
                <div className="space-y-2 text-sm text-brown-600">
                  <p>Started: {new Date(session.startTime).toLocaleTimeString()}</p>
                  <p>Duration: {formatDuration(session.startTime)}</p>
                  <div className="flex items-center justify-between">
                    <span>Study Cost:</span>
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-brown-800">{session.studyCost.toFixed(2)} LE</span>
          {(user?.role === 'Admin' || user?.role === 'Staff') && (
            <button
              onClick={() => handleEditPrice(session)}
              className="text-xs bg-sage-100 hover:bg-sage-200 text-sage-700 px-2 py-1 rounded transition-colors"
              title="Edit Price"
            >
              ✏️
            </button>
          )}
                    </div>
                  </div>
                </div>
                
                <div className="flex space-x-2 mt-4">
                  <button
                    onClick={() => handleEndSession(session)}
                    className="flex-1 bg-brown-700 hover:bg-brown-800 text-white py-2 px-4 rounded-xl transition-colors flex items-center justify-center"
                  >
                    <Square className="w-4 h-4 mr-2" />
                    End Session
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-brown-500">
            {activeSessionSearch ? 'No active sessions match your search' : 'No active sessions'}
          </div>
        )}
      </div>

      {/* Recent Sessions */}
      <div className="card">
        <h2 className="text-xl font-semibold text-brown-800 mb-4">Recent Sessions</h2>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-beige-200">
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Student</th>
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Start Time</th>
                <th className="text-left py-3 px-4 font-semibold text-brown-800">End Time</th>
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Duration</th>
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Study Cost (LE)</th>
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Coffee Corner (LE)</th>
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Total (LE)</th>
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Items</th>
                {user?.role === 'Admin' && (
                  <th className="text-left py-3 px-4 font-semibold text-brown-800">Actions</th>
                )}
              </tr>
            </thead>
            <tbody>
              {recentSessions.map((session) => {
                const coffeeCost = session.sales.reduce((sum, sale) => sum + sale.totalSellAmount, 0);
                
                return (
                  <tr key={session.id} className="border-b border-beige-100 hover:bg-beige-50">
                    <td className="py-3 px-4 font-medium text-brown-800">{session.studentName}</td>
                    <td className="py-3 px-4 text-brown-600">
                      {new Date(session.startTime).toLocaleString('en-GB', {
                        day: '2-digit',
                        month: '2-digit', 
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true
                      }).replace(',', ' –')}
                    </td>
                    <td className="py-3 px-4 text-brown-600">
                      {session.endTime ? (
                        new Date(session.endTime).toLocaleString('en-GB', {
                          day: '2-digit',
                          month: '2-digit', 
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true
                        }).replace(',', ' –')
                      ) : (
                        <span className="text-sage-600">In Progress</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-brown-600">
                      {formatDuration(session.startTime, session.endTime)}
                    </td>
                    <td className="py-3 px-4 text-brown-600">
                      <div className="flex items-center space-x-2">
                        <span>{session.studyCost.toFixed(2)} LE</span>
          {(user?.role === 'Admin' || user?.role === 'Staff') && (
            <button
              onClick={() => handleEditPrice(session)}
              className="text-xs bg-sage-100 hover:bg-sage-200 text-sage-700 px-2 py-1 rounded transition-colors"
              title="Edit Price"
            >
              ✏️
            </button>
          )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-brown-600">{coffeeCost.toFixed(2)} LE</td>
                    <td className="py-3 px-4 font-medium text-brown-800">{session.totalCost.toFixed(2)} LE</td>
                    <td className="py-3 px-4 text-brown-600">
                      {session.sales.length > 0 ? (
                        <button
                          onClick={() => handleShowItems(session)}
                          className="text-sage-600 hover:text-sage-700 underline"
                        >
                          {session.sales.length} items
                        </button>
                      ) : (
                        <span className="text-brown-400">None</span>
                      )}
                    </td>
                    {user?.role === 'Admin' && (
                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleDeleteSession(session.id, session.studentName)}
                          className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                          title="Delete Session"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          {recentSessions.length === 0 && (
            <div className="text-center py-8 text-brown-500">
              No recent sessions
            </div>
          )}
        </div>
      </div>

      {/* End Session Modal */}
      {showEndModal && selectedSession && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-brown-800 mb-4">
              End Session - {selectedSession.studentName}
            </h2>
            
            <div className="mb-6">
              <div className="mb-4 p-4 bg-sage-50 rounded-xl">
                <p className="text-brown-600 font-medium">
                  Session Duration: {formatDuration(selectedSession.startTime)}
                </p>
                <p className="text-brown-500 text-sm">
                  Started: {new Date(selectedSession.startTime).toLocaleString('en-GB', {
                    day: '2-digit',
                    month: '2-digit', 
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true
                  }).replace(',', ' –')}
                </p>
              </div>

              {/* Pricing Breakdown - Only for Admin */}
              {user?.role === 'Admin' && settings && (
                <PricingBreakdown
                  duration={formatDuration(selectedSession.startTime)}
                  totalHours={((new Date().getTime() - new Date(selectedSession.startTime).getTime()) / (1000 * 60 * 60))}
                  studyCost={0} // Will be calculated by backend
                  firstHourPrice={settings.firstHourPrice}
                  secondHourPrice={settings.secondHourPrice}
                  subsequentHourPrice={settings.subsequentHourPrice}
                />
              )}
              
              {/* Simple duration display for Staff */}
              {user?.role === 'Staff' && (
                <div className="bg-beige-50 rounded-xl p-4">
                  <div className="flex items-center">
                    <Clock className="w-5 h-5 text-brown-600 mr-2" />
                    <span className="font-semibold text-brown-800">
                      Session will be charged based on duration: {formatDuration(selectedSession.startTime)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="mb-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-brown-800">Coffee Corner Purchases</h3>
                <button
                  onClick={addPurchase}
                  className="btn-success flex items-center text-sm"
                >
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Add Item
                </button>
              </div>

              {purchases.length > 0 ? (
                <div className="space-y-3">
                  {purchases.map((purchase, index) => (
                    <div key={index} className="flex items-center space-x-3 p-3 bg-beige-50 rounded-xl">
                      <select
                        value={purchase.productId}
                        onChange={(e) => updatePurchase(index, 'productId', parseInt(e.target.value))}
                        className="flex-1 input-field"
                      >
                        <option value={0}>Select Product</option>
                        {products.map((product) => (
                          <option key={product.id} value={product.id}>
                            {product.name} - {product.sellPrice} LE (Stock: {product.stockQuantity})
                          </option>
                        ))}
                      </select>
                      
                      <input
                        type="number"
                        min="1"
                        value={purchase.quantity}
                        onChange={(e) => updatePurchase(index, 'quantity', parseInt(e.target.value))}
                        className="w-20 input-field"
                        placeholder="Qty"
                      />
                      
                      <button
                        onClick={() => removePurchase(index)}
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-brown-500 text-center py-4">
                  No items selected. Click "Add Item" to add coffee corner purchases.
                </p>
              )}
            </div>

            <div className="flex space-x-3 pt-4 border-t border-beige-200">
              <button onClick={submitEndSession} className="flex-1 btn-primary">
                End Session & Calculate Total
              </button>
              <button
                onClick={() => setShowEndModal(false)}
                className="flex-1 btn-secondary"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Items Details Modal */}
      {showItemsModal && selectedSession && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-brown-800 mb-4">
              Session Items - {selectedSession.studentName}
            </h2>
            
            <div className="mb-4 p-4 bg-beige-50 rounded-xl">
              <p className="text-brown-600">
                Session Date: {new Date(selectedSession.date).toLocaleDateString()}
              </p>
              <p className="text-brown-600">
                Duration: {formatDuration(selectedSession.startTime, selectedSession.endTime)}
              </p>
            </div>

            {selectedSession.sales.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-beige-200">
                      <th className="text-left py-3 px-4 font-semibold text-brown-800">Item Name</th>
                      <th className="text-left py-3 px-4 font-semibold text-brown-800">Quantity</th>
                      <th className="text-left py-3 px-4 font-semibold text-brown-800">Unit Price (LE)</th>
                      <th className="text-left py-3 px-4 font-semibold text-brown-800">Total (LE)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedSession.sales.map((sale, index) => (
                      <tr key={index} className="border-b border-beige-100">
                        <td className="py-3 px-4 font-medium text-brown-800">{sale.productName}</td>
                        <td className="py-3 px-4 text-brown-600">{sale.quantity}</td>
                        <td className="py-3 px-4 text-brown-600">
                          {(sale.totalSellAmount / sale.quantity).toFixed(2)} LE
                        </td>
                        <td className="py-3 px-4 font-medium text-brown-800">
                          {sale.totalSellAmount.toFixed(2)} LE
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-brown-200 bg-beige-50">
                      <td colSpan={3} className="py-3 px-4 font-semibold text-brown-800">
                        Total Items Cost:
                      </td>
                      <td className="py-3 px-4 font-bold text-brown-800">
                        {selectedSession.sales.reduce((sum, sale) => sum + sale.totalSellAmount, 0).toFixed(2)} LE
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-brown-500">
                No items purchased in this session
              </div>
            )}

            <div className="flex justify-end mt-6">
              <button
                onClick={() => setShowItemsModal(false)}
                className="btn-secondary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Price Modal */}
      {showPriceModal && selectedSession && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-brown-800 mb-4">
              Edit Study Cost
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  Student: {selectedSession.studentName}
                </label>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  Current Duration: {formatDuration(selectedSession.startTime)}
                </label>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  New Study Cost (LE)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={customPrice}
                  onChange={(e) => setCustomPrice(parseFloat(e.target.value) || 0)}
                  className="input-field"
                  placeholder="Enter new price"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-brown-700 mb-2">
                  Reason for Price Change (Optional)
                </label>
                <textarea
                  value={priceNote}
                  onChange={(e) => setPriceNote(e.target.value)}
                  className="input-field"
                  rows={3}
                  placeholder="e.g., Special discount, extended session, etc."
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowPriceModal(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleSavePrice}
                className="btn-primary"
              >
                Save Price
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sessions;
