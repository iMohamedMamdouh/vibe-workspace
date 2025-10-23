import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  TrendingUp,
  Clock,
  Users,
  AlertTriangle,
  Activity,
  TrendingDown,
  Receipt,
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Dashboard as DashboardType } from '../types';
import { dashboardAPI } from '../services/api';
import toast from 'react-hot-toast';

const Dashboard: React.FC = () => {
  const [dashboard, setDashboard] = useState<DashboardType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const data = await dashboardAPI.getData();
      setDashboard(data);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brown-700"></div>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="text-center py-12">
        <p className="text-brown-600">Failed to load dashboard data</p>
      </div>
    );
  }

  const stats = [
    {
      title: "Today's Income",
      value: `${dashboard.todayIncome.toFixed(2)} LE`,
      icon: DollarSign,
      color: 'text-sage-600',
      bgColor: 'bg-sage-100',
    },
    {
      title: "Today's Profit",
      value: `${dashboard.todayProfit.toFixed(2)} LE`,
      icon: TrendingUp,
      color: 'text-brown-600',
      bgColor: 'bg-brown-100',
    },
    {
      title: "Today's Expenses",
      value: `${dashboard.todayExpenses.toFixed(2)} LE`,
      icon: Receipt,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
    },
    {
      title: 'Net Profit',
      value: `${dashboard.netProfit.toFixed(2)} LE`,
      icon: dashboard.netProfit >= 0 ? TrendingUp : TrendingDown,
      color: dashboard.netProfit >= 0 ? 'text-green-600' : 'text-red-600',
      bgColor: dashboard.netProfit >= 0 ? 'bg-green-100' : 'bg-red-100',
    },
    {
      title: 'Study Hours',
      value: `${dashboard.todayStudyHours.toFixed(1)}h`,
      icon: Clock,
      color: 'text-beige-700',
      bgColor: 'bg-beige-200',
    },
    {
      title: 'Active Sessions',
      value: dashboard.activeSessions.toString(),
      icon: Activity,
      color: 'text-sage-600',
      bgColor: 'bg-sage-100',
    },
    {
      title: 'Total Students',
      value: dashboard.totalStudents.toString(),
      icon: Users,
      color: 'text-brown-600',
      bgColor: 'bg-brown-100',
    },
    {
      title: 'Low Stock Items',
      value: dashboard.lowStockItems.toString(),
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-brown-800">Dashboard</h1>
        <p className="text-brown-600 mt-2">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="card">
            <div className="flex items-center">
              <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-brown-600">{stat.title}</p>
                <p className="text-2xl font-bold text-brown-800">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts and Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Revenue Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold text-brown-800 mb-4">Revenue Trend</h3>
          <div className="h-64 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={300}>
              <LineChart data={dashboard.revenueChart}>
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
                <Line 
                  type="monotone" 
                  dataKey="studyRevenue" 
                  stroke="#8B5E3C" 
                  strokeWidth={2}
                  name="Study Revenue"
                />
                <Line 
                  type="monotone" 
                  dataKey="coffeeRevenue" 
                  stroke="#4CAF50" 
                  strokeWidth={2}
                  name="Coffee Revenue"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Sessions */}
        <div className="card">
          <h3 className="text-lg font-semibold text-brown-800 mb-4">Recent Sessions</h3>
          <div className="space-y-3">
            {dashboard.recentSessions.length > 0 ? (
              dashboard.recentSessions.map((session, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-beige-50 rounded-xl">
                  <div>
                    <p className="font-medium text-brown-800">{session.studentName}</p>
                    <p className="text-sm text-brown-600">
                      {new Date(session.startTime).toLocaleTimeString()}
                      {session.endTime && ` - ${new Date(session.endTime).toLocaleTimeString()}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-brown-800">{session.totalCost.toFixed(2)} LE</p>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      session.isActive 
                        ? 'bg-sage-100 text-sage-700' 
                        : 'bg-beige-200 text-brown-700'
                    }`}>
                      {session.isActive ? 'Active' : 'Completed'}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-brown-500 text-center py-4">No recent sessions</p>
            )}
          </div>
        </div>
      </div>

      {/* Top Products */}
      <div className="card">
        <h3 className="text-lg font-semibold text-brown-800 mb-4">Top Selling Products (Last 30 Days)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {dashboard.topProducts.length > 0 ? (
            dashboard.topProducts.map((product, index) => (
              <div key={index} className="p-4 bg-beige-50 rounded-xl">
                <h4 className="font-medium text-brown-800">{product.name}</h4>
                <p className="text-sm text-brown-600">Sold: {product.quantitySold} units</p>
                <p className="text-lg font-semibold text-sage-600">{product.revenue.toFixed(2)} LE</p>
              </div>
            ))
          ) : (
            <p className="text-brown-500 col-span-full text-center py-4">No sales data available</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
