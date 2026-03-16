import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  FaBicycle, FaUsers, FaMoneyBillWave, FaChartLine,
  FaPlus, FaEdit, FaTrash, FaMapMarkerAlt, FaBell
} from 'react-icons/fa';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts';

export default function AdminDashboard() {
  const [activeSection, setActiveSection] = useState('dashboard');

  const stats = {
    totalBikes: 156,
    activeRides: 23,
    totalUsers: 1250,
    revenue: 45600,
    maintenanceAlerts: 5
  };

  const revenueData = [
    { day: 'Mon', amount: 12000 },
    { day: 'Tue', amount: 15000 },
    { day: 'Wed', amount: 18000 },
    { day: 'Thu', amount: 16000 },
    { day: 'Fri', amount: 22000 },
    { day: 'Sat', amount: 28000 },
    { day: 'Sun', amount: 25000 },
  ];

  const recentBookings = [
    { id: '#V123', user: 'John Doe', bike: 'VoltRide Pro', duration: '2 hrs', amount: 100, status: 'active' },
    { id: '#V124', user: 'Jane Smith', bike: 'City Cruiser', duration: '1 day', amount: 300, status: 'completed' },
    { id: '#V125', user: 'Mike Johnson', bike: 'Mountain E-Bike', duration: '3 hrs', amount: 150, status: 'active' },
  ];

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 w-64 h-full bg-white dark:bg-gray-800 shadow-lg">
        <div className="p-6">
          <h1 className="text-2xl font-bold">
            <span className="text-green-600">Volt</span>
            <span className="text-gray-900 dark:text-white">Admin</span>
          </h1>
        </div>

        <nav className="mt-6">
          {[
            { icon: <FaChartLine />, label: 'Dashboard', id: 'dashboard' },
            { icon: <FaBicycle />, label: 'Bikes', id: 'bikes' },
            { icon: <FaUsers />, label: 'Users', id: 'users' },
            { icon: <FaMoneyBillWave />, label: 'Payments', id: 'payments' },
            { icon: <FaMapMarkerAlt />, label: 'Live Tracking', id: 'tracking' },
            { icon: <FaBell />, label: 'Maintenance', id: 'maintenance' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`w-full flex items-center space-x-3 px-6 py-3 transition ${
                activeSection === item.id
                  ? 'bg-green-50 dark:bg-green-900/30 text-green-600 border-r-4 border-green-600'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Dashboard Overview
          </h2>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <FaBell className="text-gray-500 text-xl" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">
                {stats.maintenanceAlerts}
              </span>
            </div>
            <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white">
              A
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-500">Total Bikes</p>
                <p className="text-2xl font-bold">{stats.totalBikes}</p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                <FaBicycle />
              </div>
            </div>
            <p className="text-sm text-green-600 mt-2">+12 this week</p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-500">Active Rides</p>
                <p className="text-2xl font-bold">{stats.activeRides}</p>
              </div>
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
                <FaChartLine />
              </div>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-500">Total Users</p>
                <p className="text-2xl font-bold">{stats.totalUsers}</p>
              </div>
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600">
                <FaUsers />
              </div>
            </div>
            <p className="text-sm text-green-600 mt-2">+48 new</p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm"
          >
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-gray-500">Revenue (Today)</p>
                <p className="text-2xl font-bold">₹{stats.revenue}</p>
              </div>
              <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center text-yellow-600">
                <FaMoneyBillWave />
              </div>
            </div>
            <p className="text-sm text-green-600 mt-2">+15% vs yesterday</p>
          </motion.div>
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
            <h3 className="text-lg font-semibold mb-4">Revenue Overview</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="amount" stroke="#16a34a" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
            <h3 className="text-lg font-semibold mb-4">Popular Bikes</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={[
                { name: 'VoltRide Pro', rides: 45 },
                { name: 'City Cruiser', rides: 38 },
                { name: 'Mountain E-Bike', rides: 30 },
                { name: 'Folding Bike', rides: 25 },
              ]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="rides" fill="#16a34a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold">Recent Bookings</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Booking ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bike</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Duration</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {recentBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{booking.id}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{booking.user}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{booking.bike}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">{booking.duration}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">₹{booking.amount}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        booking.status === 'active' 
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <button className="text-blue-600 hover:text-blue-800 mr-3">View</button>
                      <button className="text-red-600 hover:text-red-800">Cancel</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Bike Management Section (when active) */}
        {activeSection === 'bikes' && (
          <div className="mt-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Bike Management</h3>
              <button className="px-4 py-2 bg-green-600 text-white rounded-lg flex items-center space-x-2">
                <FaPlus />
                <span>Add New Bike</span>
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((bike) => (
                <div key={bike} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
                  <img src={`/images/bike-${bike}.jpg`} alt="Bike" className="w-full h-48 object-cover" />
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold">VoltRide Pro {bike}</h4>
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Available</span>
                    </div>
                    <p className="text-sm text-gray-500 mb-3">Battery: 85% • Range: 45km</p>
                    <div className="flex justify-between items-center">
                      <p className="text-lg font-bold text-green-600">₹50/hr</p>
                      <div className="flex space-x-2">
                        <button className="p-2 text-blue-600 hover:bg-blue-50 rounded">
                          <FaEdit />
                        </button>
                        <button className="p-2 text-red-600 hover:bg-red-50 rounded">
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}