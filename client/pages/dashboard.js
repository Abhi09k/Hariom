import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaBicycle, FaClock, FaRoute, FaBatteryFull, FaHistory, FaStar } from 'react-icons/fa';
import Map from '../src/components/Map';
import BikeCard from '../src/components/BikeCard';

export default function UserDashboard() {
  const [activeTab, setActiveTab] = useState('nearby');
  const [user, setUser] = useState(null);
  const [nearbyBikes, setNearbyBikes] = useState([]);
  const [activeRide, setActiveRide] = useState(null);

  // Sample data
  const userStats = {
    totalRides: 24,
    totalDistance: 156,
    totalTime: 28,
    avgRating: 4.8
  };

  const recentRides = [
    {
      id: 1,
      date: '2024-01-15',
      bike: 'VoltRide Pro',
      distance: 8.5,
      duration: '45 min',
      cost: 180
    },
    {
      id: 2,
      date: '2024-01-14',
      bike: 'City Cruiser',
      distance: 12.3,
      duration: '1 hr 10 min',
      cost: 250
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Welcome back, John!
            </h1>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm text-gray-500 dark:text-gray-400">Wallet Balance</p>
                <p className="text-xl font-bold text-green-600">₹450</p>
              </div>
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-green-600 font-semibold">J</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm"
          >
            <FaBicycle className="text-green-600 text-2xl mb-2" />
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{userStats.totalRides}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Rides</p>
          </motion.div>
          
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm"
          >
            <FaRoute className="text-blue-600 text-2xl mb-2" />
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{userStats.totalDistance}km</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Distance Covered</p>
          </motion.div>
          
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm"
          >
            <FaClock className="text-orange-600 text-2xl mb-2" />
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{userStats.totalTime}h</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Riding Time</p>
          </motion.div>
          
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm"
          >
            <FaStar className="text-yellow-600 text-2xl mb-2" />
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{userStats.avgRating}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Average Rating</p>
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex space-x-4 mb-6 border-b border-gray-200 dark:border-gray-700">
          {['nearby', 'active', 'history', 'profile'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 font-medium capitalize transition ${
                activeTab === tab
                  ? 'text-green-600 border-b-2 border-green-600'
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'nearby' && (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Map */}
            <div className="lg:col-span-2 h-[500px] rounded-xl overflow-hidden shadow-lg">
              <Map />
            </div>
            
            {/* Nearby Bikes List */}
            <div className="space-y-4 max-h-[500px] overflow-y-auto">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Nearby Bikes</h3>
              {[1, 2, 3].map((bike) => (
                <BikeCard key={bike} />
              ))}
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bike</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Distance</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Duration</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cost</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoice</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {recentRides.map((ride) => (
                    <tr key={ride.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{ride.date}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{ride.bike}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{ride.distance} km</td>
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{ride.duration}</td>
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">₹{ride.cost}</td>
                      <td className="px-6 py-4 text-sm">
                        <button className="text-green-600 hover:text-green-700">Download</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}