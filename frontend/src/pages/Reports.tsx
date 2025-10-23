import React, { useState, useEffect } from 'react';
import { Calendar, Download, DollarSign, TrendingUp, BarChart3, Target } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Session, Sale } from '../types';
import { sessionsAPI, salesAPI } from '../services/api';
import toast from 'react-hot-toast';

const Reports: React.FC = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days ago
    endDate: new Date().toISOString().split('T')[0], // today
  });
  const [specificDate, setSpecificDate] = useState('');
  const [viewMode, setViewMode] = useState<'range' | 'specific' | 'all'>('range');

  useEffect(() => {
    fetchReports();
  }, [dateRange, specificDate, viewMode]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchReports = async () => {
    try {
      setLoading(true);
      
      let sessionsData, salesData;
      
      if (viewMode === 'all') {
        // Fetch all data without date filters
        [sessionsData, salesData] = await Promise.all([
          sessionsAPI.getAll(),
          salesAPI.getAll(),
        ]);
      } else {
        let startDate, endDate;
        
        if (viewMode === 'specific' && specificDate) {
          startDate = specificDate;
          endDate = specificDate;
        } else {
          startDate = dateRange.startDate;
          endDate = dateRange.endDate;
        }
        
        // Ensure dates are in the correct format for the API
        const formatDateForAPI = (dateStr: string) => {
          const date = new Date(dateStr);
          return date.toISOString().split('T')[0]; // YYYY-MM-DD format
        };
        
        [sessionsData, salesData] = await Promise.all([
          sessionsAPI.getByDateRange(formatDateForAPI(startDate), formatDateForAPI(endDate)),
          salesAPI.getByDateRange(formatDateForAPI(startDate), formatDateForAPI(endDate)),
        ]);
      }
      
      setSessions(sessionsData);
      setSales(salesData);
    } catch (error) {
      console.error('Failed to load reports data:', error);
      toast.error('Failed to load reports data');
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (field: string, value: string) => {
    setDateRange(prev => ({ ...prev, [field]: value }));
  };

  const handleViewModeChange = (mode: 'range' | 'specific' | 'all') => {
    setViewMode(mode);
    if (mode === 'specific' && !specificDate) {
      setSpecificDate(new Date().toISOString().split('T')[0]);
    }
  };

  // Calculate metrics
  const totalRevenue = sessions.reduce((sum, s) => sum + s.totalCost, 0);
  const coffeeProfit = sales.reduce((sum, s) => sum + s.profit, 0);
  const studyProfit = sessions.reduce((sum, s) => sum + s.studyCost, 0); // Study sessions are pure profit
  const totalProfit = coffeeProfit + studyProfit; // Total profit = Coffee profit + Study profit
  const totalStudyHours = sessions.reduce((sum, s) => sum + s.durationHours, 0);
  const averageSessionValue = sessions.length > 0 ? totalRevenue / sessions.length : 0;

  // Revenue by day
  const revenueByDay = sessions.reduce((acc, session) => {
    const date = new Date(session.date).toLocaleDateString();
    if (!acc[date]) {
      acc[date] = { date, studyRevenue: 0, coffeeRevenue: 0, totalRevenue: 0 };
    }
    acc[date].studyRevenue += session.studyCost;
    acc[date].coffeeRevenue += (session.totalCost - session.studyCost);
    acc[date].totalRevenue += session.totalCost;
    return acc;
  }, {} as Record<string, any>);

  const chartData = Object.values(revenueByDay).slice(-7); // Last 7 days

  // Top products
  const productSales = sales.reduce((acc, sale) => {
    if (!acc[sale.productName]) {
      acc[sale.productName] = { name: sale.productName, quantity: 0, revenue: 0, profit: 0 };
    }
    acc[sale.productName].quantity += sale.quantity;
    acc[sale.productName].revenue += sale.totalSellAmount;
    acc[sale.productName].profit += sale.profit;
    return acc;
  }, {} as Record<string, any>);

  const topProducts = Object.values(productSales)
    .sort((a: any, b: any) => b.revenue - a.revenue)
    .slice(0, 5);

  // Colors for pie chart
  const COLORS = ['#8B5E3C', '#D2B48C', '#4CAF50', '#81c784', '#a3d5a3'];

  const exportToCSV = () => {
    const csvData = sessions.map(session => ({
      Date: new Date(session.date).toLocaleDateString(),
      Student: session.studentName,
      Duration: `${session.durationHours.toFixed(2)}h`,
      StudyCost: `${session.studyCost.toFixed(2)} LE`,
      TotalCost: `${session.totalCost.toFixed(2)} LE`,
      Items: session.sales.length,
    }));

    const csvContent = [
      Object.keys(csvData[0]).join(','),
      ...csvData.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vibe-workspace-report-${dateRange.startDate}-to-${dateRange.endDate}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-brown-800">Reports & Analytics</h1>
          <p className="text-brown-600 mt-2">Analyze performance and track business metrics</p>
        </div>
        <button onClick={exportToCSV} className="btn-primary flex items-center">
          <Download className="w-5 h-5 mr-2" />
          Export CSV
        </button>
      </div>

      {/* Date Filter */}
      <div className="card">
        <div className="flex items-center space-x-4">
          <Calendar className="w-5 h-5 text-brown-600" />
          <div className="flex items-center space-x-6">
            {/* View Mode Toggle */}
            <div className="flex bg-beige-100 rounded-lg p-1">
              <button
                onClick={() => handleViewModeChange('range')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  viewMode === 'range'
                    ? 'bg-white text-brown-800 shadow-sm'
                    : 'text-brown-600 hover:text-brown-800'
                }`}
              >
                Date Range
              </button>
              <button
                onClick={() => handleViewModeChange('specific')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  viewMode === 'specific'
                    ? 'bg-white text-brown-800 shadow-sm'
                    : 'text-brown-600 hover:text-brown-800'
                }`}
              >
                <Target className="w-4 h-4 inline mr-1" />
                Specific Day
              </button>
              <button
                onClick={() => handleViewModeChange('all')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  viewMode === 'all'
                    ? 'bg-white text-brown-800 shadow-sm'
                    : 'text-brown-600 hover:text-brown-800'
                }`}
              >
                <BarChart3 className="w-4 h-4 inline mr-1" />
                All Data
              </button>
            </div>

            {/* Date Inputs */}
            {viewMode === 'range' ? (
              <div className="flex items-center space-x-4">
                <div>
                  <label className="block text-sm font-medium text-brown-700 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={dateRange.startDate}
                    onChange={(e) => handleDateChange('startDate', e.target.value)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-brown-700 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={dateRange.endDate}
                    onChange={(e) => handleDateChange('endDate', e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <div>
                  <label className="block text-sm font-medium text-brown-700 mb-1">
                    Select Date
                  </label>
                  <input
                    type="date"
                    value={specificDate}
                    onChange={(e) => setSpecificDate(e.target.value)}
                    className="input-field"
                  />
                </div>
                {/* Quick Date Buttons */}
                <div className="flex space-x-2">
                  <button
                    onClick={() => setSpecificDate(new Date().toISOString().split('T')[0])}
                    className="px-3 py-1 text-xs bg-brown-100 text-brown-700 rounded-md hover:bg-brown-200 transition-colors"
                  >
                    Today
                  </button>
                  <button
                    onClick={() => {
                      const yesterday = new Date();
                      yesterday.setDate(yesterday.getDate() - 1);
                      setSpecificDate(yesterday.toISOString().split('T')[0]);
                    }}
                    className="px-3 py-1 text-xs bg-brown-100 text-brown-700 rounded-md hover:bg-brown-200 transition-colors"
                  >
                    Yesterday
                  </button>
                  <button
                    onClick={() => {
                      const lastWeek = new Date();
                      lastWeek.setDate(lastWeek.getDate() - 7);
                      setSpecificDate(lastWeek.toISOString().split('T')[0]);
                    }}
                    className="px-3 py-1 text-xs bg-brown-100 text-brown-700 rounded-md hover:bg-brown-200 transition-colors"
                  >
                    Last Week
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Date Info Banner */}
      {viewMode === 'specific' && specificDate && (
        <div className="card bg-sage-50 border-sage-200">
          <div className="flex items-center space-x-3">
            <Target className="w-5 h-5 text-sage-600" />
            <div>
              <h3 className="font-semibold text-sage-800">
                Showing data for: {new Date(specificDate).toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </h3>
              <p className="text-sm text-sage-600">
                {sessions.length} session{sessions.length !== 1 ? 's' : ''} found
              </p>
            </div>
          </div>
        </div>
      )}

      {/* All Data Banner */}
      {viewMode === 'all' && (
        <div className="card bg-gradient-to-r from-brown-50 to-beige-50 border-brown-200">
          <div className="flex items-center space-x-3">
            <BarChart3 className="w-5 h-5 text-brown-600" />
            <div>
              <h3 className="font-semibold text-brown-800">
                Showing All Data - Complete Business History
              </h3>
              <p className="text-sm text-brown-600">
                {sessions.length} total session{sessions.length !== 1 ? 's' : ''} from the beginning of operations
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-xl bg-sage-100">
              <DollarSign className="w-6 h-6 text-sage-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-brown-600">Total Revenue</p>
              <p className="text-2xl font-bold text-brown-800">{totalRevenue.toFixed(2)} LE</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-xl bg-brown-100">
              <TrendingUp className="w-6 h-6 text-brown-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-brown-600">Total Profit</p>
              <p className="text-2xl font-bold text-brown-800">{totalProfit.toFixed(2)} LE</p>
              <p className="text-xs text-brown-500">Study + Coffee profits</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-xl bg-beige-200">
              <BarChart3 className="w-6 h-6 text-beige-700" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-brown-600">Study Hours</p>
              <p className="text-2xl font-bold text-brown-800">{totalStudyHours.toFixed(1)}h</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-3 rounded-xl bg-sage-100">
              <DollarSign className="w-6 h-6 text-sage-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-brown-600">Avg Session Value</p>
              <p className="text-2xl font-bold text-brown-800">{averageSessionValue.toFixed(2)} LE</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold text-brown-800 mb-4">Daily Revenue</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3e5d0" />
                <XAxis dataKey="date" stroke="#8B5E3C" />
                <YAxis stroke="#8B5E3C" />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#fefdfb',
                    border: '1px solid #D2B48C',
                    borderRadius: '12px',
                  }}
                />
                <Bar dataKey="studyRevenue" fill="#8B5E3C" name="Study Revenue" />
                <Bar dataKey="coffeeRevenue" fill="#4CAF50" name="Coffee Revenue" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Products Pie Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold text-brown-800 mb-4">Top Products by Revenue</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={topProducts}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="revenue"
                >
                  {topProducts.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: '#fefdfb',
                    border: '1px solid #D2B48C',
                    borderRadius: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Products Table */}
      <div className="card">
        <h3 className="text-lg font-semibold text-brown-800 mb-4">Top Selling Products</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-beige-200">
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Product</th>
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Quantity Sold</th>
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Revenue</th>
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Profit</th>
                <th className="text-left py-3 px-4 font-semibold text-brown-800">Profit Margin</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((product: any, index) => (
                <tr key={index} className="border-b border-beige-100 hover:bg-beige-50">
                  <td className="py-3 px-4 font-medium text-brown-800">{product.name}</td>
                  <td className="py-3 px-4 text-brown-600">{product.quantity}</td>
                  <td className="py-3 px-4 text-brown-600">{product.revenue.toFixed(2)} LE</td>
                  <td className="py-3 px-4 text-brown-600">{product.profit.toFixed(2)} LE</td>
                  <td className="py-3 px-4 text-brown-600">
                    {((product.profit / product.revenue) * 100).toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {topProducts.length === 0 && (
            <div className="text-center py-8 text-brown-500">
              No sales data available for the selected period
            </div>
          )}
        </div>
      </div>

      {/* Sessions Summary */}
      <div className="card">
        <h3 className="text-lg font-semibold text-brown-800 mb-4">Sessions Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-beige-50 p-4 rounded-xl">
            <p className="text-sm text-brown-600">Total Sessions</p>
            <p className="text-2xl font-bold text-brown-800">{sessions.length}</p>
          </div>
          <div className="bg-beige-50 p-4 rounded-xl">
            <p className="text-sm text-brown-600">Average Duration</p>
            <p className="text-2xl font-bold text-brown-800">
              {sessions.length > 0 ? (totalStudyHours / sessions.length).toFixed(1) : '0'}h
            </p>
          </div>
          <div className="bg-beige-50 p-4 rounded-xl">
            <p className="text-sm text-brown-600">Sessions with Purchases</p>
            <p className="text-2xl font-bold text-brown-800">
              {sessions.filter(s => s.sales.length > 0).length}
            </p>
          </div>
          <div className="bg-beige-50 p-4 rounded-xl">
            <p className="text-sm text-brown-600">Total Study Revenue</p>
            <p className="text-2xl font-bold text-brown-800">
              {sessions.reduce((sum, s) => sum + s.studyCost, 0).toFixed(2)} LE
            </p>
          </div>
        </div>

        {/* Additional Statistics */}
        {sessions.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-sage-50 p-4 rounded-xl">
              <p className="text-sm text-sage-600">Total Coffee Revenue</p>
              <p className="text-xl font-bold text-sage-800">
                {sessions.reduce((sum, s) => sum + (s.totalCost - s.studyCost), 0).toFixed(2)} LE
              </p>
            </div>
            <div className="bg-brown-50 p-4 rounded-xl">
              <p className="text-sm text-brown-600">Average Session Value</p>
              <p className="text-xl font-bold text-brown-800">
                {averageSessionValue.toFixed(2)} LE
              </p>
            </div>
            <div className="bg-green-50 p-4 rounded-xl">
              <p className="text-sm text-green-600">Total Items Sold</p>
              <p className="text-xl font-bold text-green-800">
                {sessions.reduce((sum, s) => sum + s.sales.reduce((saleSum, sale) => saleSum + sale.quantity, 0), 0)}
              </p>
            </div>
          </div>
        )}

        {/* All Data Statistics */}
        {viewMode === 'all' && sessions.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl">
              <p className="text-sm text-blue-600">Business Start Date</p>
              <p className="text-lg font-bold text-blue-800">
                {new Date(Math.min(...sessions.map(s => new Date(s.startTime).getTime()))).toLocaleDateString()}
              </p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl">
              <p className="text-sm text-purple-600">Total Study Hours</p>
              <p className="text-lg font-bold text-purple-800">
                {totalStudyHours.toFixed(1)}h
              </p>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-xl">
              <p className="text-sm text-orange-600">Average Daily Revenue</p>
              <p className="text-lg font-bold text-orange-800">
                {(() => {
                  const days = Math.max(1, Math.ceil((Date.now() - new Date(Math.min(...sessions.map(s => new Date(s.startTime).getTime()))).getTime()) / (1000 * 60 * 60 * 24)));
                  return (totalRevenue / days).toFixed(2);
                })()} LE
              </p>
            </div>
            <div className="bg-gradient-to-br from-teal-50 to-teal-100 p-4 rounded-xl">
              <p className="text-sm text-teal-600">Total Profit Margin</p>
              <p className="text-lg font-bold text-teal-800">
                {totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : '0'}%
              </p>
            </div>
          </div>
        )}

        {/* Detailed Sessions Table */}
        {sessions.length > 0 && (
          <div>
            <h4 className="text-md font-semibold text-brown-800 mb-4">
              {viewMode === 'specific' ? 'Sessions Details' : 'Recent Sessions'}
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-beige-200">
                    <th className="text-left py-3 px-4 font-semibold text-brown-800">Student</th>
                    <th className="text-left py-3 px-4 font-semibold text-brown-800">Start Time</th>
                    <th className="text-left py-3 px-4 font-semibold text-brown-800">End Time</th>
                    <th className="text-left py-3 px-4 font-semibold text-brown-800">Duration</th>
                    <th className="text-left py-3 px-4 font-semibold text-brown-800">Study Cost</th>
                    <th className="text-left py-3 px-4 font-semibold text-brown-800">Coffee Cost</th>
                    <th className="text-left py-3 px-4 font-semibold text-brown-800">Total Cost</th>
                    <th className="text-left py-3 px-4 font-semibold text-brown-800">Items</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.map((session, index) => (
                    <tr key={index} className="border-b border-beige-100 hover:bg-beige-50">
                      <td className="py-3 px-4 font-medium text-brown-800">{session.studentName}</td>
                      <td className="py-3 px-4 text-brown-600">
                        {new Date(session.startTime).toLocaleTimeString('en-US', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </td>
                      <td className="py-3 px-4 text-brown-600">
                        {session.endTime ? new Date(session.endTime).toLocaleTimeString('en-US', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        }) : 'Active'}
                      </td>
                      <td className="py-3 px-4 text-brown-600">
                        {session.durationHours.toFixed(1)}h
                      </td>
                      <td className="py-3 px-4 text-brown-600">
                        {session.studyCost.toFixed(2)} LE
                      </td>
                      <td className="py-3 px-4 text-brown-600">
                        {(session.totalCost - session.studyCost).toFixed(2)} LE
                      </td>
                      <td className="py-3 px-4 font-semibold text-brown-800">
                        {session.totalCost.toFixed(2)} LE
                      </td>
                      <td className="py-3 px-4 text-brown-600">
                        <div className="flex items-center space-x-2">
                          <span>{session.sales.length}</span>
                          {session.sales.length > 0 && (
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Session Items Details */}
            {sessions.some(s => s.sales.length > 0) && (
              <div className="mt-6">
                <h4 className="text-md font-semibold text-brown-800 mb-4">Purchased Items Details</h4>
                <div className="space-y-4">
                  {sessions
                    .filter(s => s.sales.length > 0)
                    .map((session, sessionIndex) => (
                      <div key={sessionIndex} className="bg-beige-50 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h5 className="font-medium text-brown-800">
                            {session.studentName} - {new Date(session.startTime).toLocaleTimeString('en-US', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </h5>
                          <span className="text-sm text-brown-600">
                            Total: {session.sales.reduce((sum, sale) => sum + sale.totalSellAmount, 0).toFixed(2)} LE
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                          {session.sales.map((sale, saleIndex) => (
                            <div key={saleIndex} className="bg-white rounded-lg p-3 border border-beige-200">
                              <div className="flex justify-between items-start">
                                <div>
                                  <p className="font-medium text-brown-800">{sale.productName}</p>
                                  <p className="text-sm text-brown-600">
                                    {sale.quantity}x {(sale.totalSellAmount / sale.quantity).toFixed(2)} LE
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="font-semibold text-brown-800">
                                    {sale.totalSellAmount.toFixed(2)} LE
                                  </p>
                                  <p className="text-xs text-green-600">
                                    Profit: {sale.profit.toFixed(2)} LE
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}

        {sessions.length === 0 && (
          <div className="text-center py-8 text-brown-500">
            {viewMode === 'specific' 
              ? `No sessions found for ${specificDate ? new Date(specificDate).toLocaleDateString() : 'the selected date'}`
              : 'No sessions found for the selected period'
            }
          </div>
        )}
      </div>

      {/* Financial Summary */}
      {sessions.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-brown-800 mb-4">Financial Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Revenue Breakdown */}
            <div className="bg-gradient-to-br from-sage-50 to-sage-100 p-6 rounded-xl">
              <h4 className="font-semibold text-sage-800 mb-4">Revenue & Profit Breakdown</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sage-700">Study Sessions Revenue:</span>
                  <span className="font-semibold text-sage-800">
                    {studyProfit.toFixed(2)} LE
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sage-700">Coffee Corner Revenue:</span>
                  <span className="font-semibold text-sage-800">
                    {sessions.reduce((sum, s) => sum + (s.totalCost - s.studyCost), 0).toFixed(2)} LE
                  </span>
                </div>
                <div className="border-t border-sage-200 pt-3">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-sage-800">Total Revenue:</span>
                    <span className="text-xl font-bold text-sage-800">
                      {totalRevenue.toFixed(2)} LE
                    </span>
                  </div>
                </div>
                <div className="border-t border-sage-200 pt-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sage-700">Study Profit (100%):</span>
                    <span className="font-semibold text-green-600">
                      {studyProfit.toFixed(2)} LE
                    </span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sage-700">Coffee Profit:</span>
                  <span className="font-semibold text-green-600">
                    {coffeeProfit.toFixed(2)} LE
                  </span>
                </div>
                <div className="border-t border-sage-200 pt-3">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-green-800">Total Profit:</span>
                    <span className="text-xl font-bold text-green-800">
                      {totalProfit.toFixed(2)} LE
                    </span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sage-700">Profit Margin:</span>
                  <span className="font-semibold text-green-600">
                    {totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : '0'}%
                  </span>
                </div>
              </div>
            </div>

            {/* Session Statistics */}
            <div className="bg-gradient-to-br from-brown-50 to-brown-100 p-6 rounded-xl">
              <h4 className="font-semibold text-brown-800 mb-4">Session Statistics</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-brown-700">Total Study Hours:</span>
                  <span className="font-semibold text-brown-800">
                    {totalStudyHours.toFixed(1)}h
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-brown-700">Average Session Duration:</span>
                  <span className="font-semibold text-brown-800">
                    {sessions.length > 0 ? (totalStudyHours / sessions.length).toFixed(1) : '0'}h
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-brown-700">Sessions with Purchases:</span>
                  <span className="font-semibold text-brown-800">
                    {sessions.filter(s => s.sales.length > 0).length} / {sessions.length}
                  </span>
                </div>
                <div className="border-t border-brown-200 pt-3">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-brown-800">Purchase Rate:</span>
                    <span className="text-lg font-bold text-brown-800">
                      {sessions.length > 0 ? ((sessions.filter(s => s.sales.length > 0).length / sessions.length) * 100).toFixed(1) : '0'}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
