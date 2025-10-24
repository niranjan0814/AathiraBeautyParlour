// frontend/src/components/admin/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  TrendingUp,
  Users,
  Calendar,
  DollarSign,
  Star,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30days');
  
  useEffect(() => {
    fetchDashboardStats();
  }, [dateRange]);
  
  const fetchDashboardStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/analytics/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
        params: { period: dateRange }
      });
      
      setStats(response.data.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching stats:', error);
      setLoading(false);
    }
  };
  
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600"></div>
      </div>
    );
  }
  
  const { summary, revenueByDay, popularServices, bookingsByStatus } = stats;
  
  // Revenue chart data
  const revenueChartData = {
    labels: revenueByDay.map(d => new Date(d._id).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
    datasets: [
      {
        label: 'Revenue',
        data: revenueByDay.map(d => d.revenue),
        borderColor: 'rgb(236, 72, 153)',
        backgroundColor: 'rgba(236, 72, 153, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  };
  
  // Services chart data
  const servicesChartData = {
    labels: popularServices.map(s => s.name),
    datasets: [
      {
        label: 'Bookings',
        data: popularServices.map(s => s.count),
        backgroundColor: [
          'rgba(236, 72, 153, 0.8)',
          'rgba(219, 39, 119, 0.8)',
          'rgba(190, 24, 93, 0.8)',
          'rgba(157, 23, 77, 0.8)',
          'rgba(131, 24, 67, 0.8)'
        ]
      }
    ]
  };
  
  // Booking status chart data
  const statusChartData = {
    labels: bookingsByStatus.map(s => s._id.charAt(0).toUpperCase() + s._id.slice(1)),
    datasets: [
      {
        data: bookingsByStatus.map(s => s.count),
        backgroundColor: [
          '#10b981',
          '#f59e0b',
          '#ef4444',
          '#6366f1',
          '#8b5cf6'
        ]
      }
    ]
  };
  
  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600">Welcome back! Here's what's happening with your business.</p>
      </div>
      
      {/* Date Range Selector */}
      <div className="mb-6 flex gap-2">
        {['7days', '30days', '90days', '1year'].map(range => (
          <button
            key={range}
            onClick={() => setDateRange(range)}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              dateRange === range
                ? 'bg-pink-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            {range === '7days' ? 'Last 7 Days' : 
             range === '30days' ? 'Last 30 Days' :
             range === '90days' ? 'Last 90 Days' : 'Last Year'}
          </button>
        ))}
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={<Calendar className="w-6 h-6" />}
          title="Total Bookings"
          value={summary.totalBookings}
          change="+12.5%"
          changeType="increase"
          color="blue"
        />
        <StatCard
          icon={<DollarSign className="w-6 h-6" />}
          title="Revenue"
          value={`LKR ${summary.totalRevenue.toLocaleString()}`}
          change="+8.2%"
          changeType="increase"
          color="green"
        />
        <StatCard
          icon={<Users className="w-6 h-6" />}
          title="New Customers"
          value={summary.newCustomers}
          change="+23.1%"
          changeType="increase"
          color="purple"
        />
        <StatCard
          icon={<Star className="w-6 h-6" />}
          title="Avg Rating"
          value={summary.averageRating}
          subtitle={`${summary.totalReviews} reviews`}
          change="+0.3"
          changeType="increase"
          color="yellow"
        />
      </div>
      
      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Revenue Trend */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Revenue Trend</h2>
          <Line
            data={revenueChartData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  display: false
                }
              },
              scales: {
                y: {
                  beginAtZero: true,
                  ticks: {
                    stepSize: 1
                  }
                }
              }
            }}
            height={300}
          />
        </div>
        
        {/* Recent Activity */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Metrics</h2>
          <div className="space-y-4">
            <MetricRow
              label="Retention Rate"
              value={`${summary.retentionRate}%`}
              icon={<TrendingUp className="w-5 h-5 text-green-600" />}
            />
            <MetricRow
              label="Avg Booking Value"
              value={`LKR ${(summary.totalRevenue / summary.totalBookings).toFixed(0)}`}
              icon={<DollarSign className="w-5 h-5 text-blue-600" />}
            />
            <MetricRow
              label="Total Customers"
              value={summary.newCustomers + 150} // Example total
              icon={<Users className="w-5 h-5 text-purple-600" />}
            />
            <MetricRow
              label="Satisfaction Rate"
              value={`${((summary.averageRating / 5) * 100).toFixed(0)}%`}
              icon={<Star className="w-5 h-5 text-yellow-600" />}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, title, value, subtitle, change, changeType, color }) => {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600',
    yellow: 'bg-yellow-100 text-yellow-600'
  };
  
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          {icon}
        </div>
        {change && (
          <div className={`flex items-center text-sm font-medium ${
            changeType === 'increase' ? 'text-green-600' : 'text-red-600'
          }`}>
            {changeType === 'increase' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
            {change}
          </div>
        )}
      </div>
      <h3 className="text-gray-600 text-sm font-medium mb-1">{title}</h3>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
    </div>
  );
};

const MetricRow = ({ label, value, icon }) => (
  <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
    <div className="flex items-center gap-3">
      {icon}
      <span className="text-gray-700 font-medium">{label}</span>
    </div>
    <span className="text-gray-900 font-bold">{value}</span>
  </div>
);

export default AdminDashboard;