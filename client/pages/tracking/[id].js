import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaBolt, FaMapMarkerAlt, FaClock, FaTachometerAlt, FaBatteryFull } from 'react-icons/fa';
import Map from '../../src/components/Map';

export default function RideTrackingPage() {
  const [rideData, setRideData] = useState({
    duration: '00:00',
    distance: 0,
    speed: 0,
    battery: 85,
    currentLocation: { lat: 28.6139, lng: 77.2090 }
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setRideData(prev => ({
        ...prev,
        duration: incrementTime(prev.duration),
        distance: prev.distance + 0.1,
        battery: prev.battery > 0 ? prev.battery - 1 : 0
      }));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const incrementTime = (time) => {
    const [minutes, seconds] = time.split(':').map(Number);
    if (seconds === 59) {
      return `${String(minutes + 1).padStart(2, '0')}:00`;
    }
    return `${String(minutes).padStart(2, '0')}:${String(seconds + 1).padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-xl font-bold">Active Ride - #V123</h1>
        </div>
      </div>

      {/* Map */}
      <div className="h-[40vh] bg-gray-200">
        <Map />
      </div>

      {/* Ride Stats */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
            className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm"
          >
            <FaClock className="text-blue-600 text-2xl mb-2" />
            <p className="text-2xl font-bold">{rideData.duration}</p>
            <p className="text-sm text-gray-500">Duration</p>
          </motion.div>

          <motion.div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm">
            <FaMapMarkerAlt className="text-green-600 text-2xl mb-2" />
            <p className="text-2xl font-bold">{rideData.distance.toFixed(1)} km</p>
            <p className="text-sm text-gray-500">Distance</p>
          </motion.div>

          <motion.div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm">
            <FaTachometerAlt className="text-orange-600 text-2xl mb-2" />
            <p className="text-2xl font-bold">{rideData.speed} km/h</p>
            <p className="text-sm text-gray-500">Avg Speed</p>
          </motion.div>

          <motion.div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm">
            <FaBolt className="text-yellow-600 text-2xl mb-2" />
            <p className="text-2xl font-bold">{rideData.battery}%</p>
            <p className="text-sm text-gray-500">Battery</p>
          </motion.div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-4">
          <button className="flex-1 py-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold transition">
            End Ride
          </button>
          <button className="flex-1 py-4 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-xl font-semibold transition">
            Contact Support
          </button>
        </div>

        {/* Battery Warning */}
        {rideData.battery < 20 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-4 bg-yellow-100 border-l-4 border-yellow-500 rounded"
          >
            <p className="text-yellow-800 font-medium">
              ⚡ Low battery! Please return the bike soon.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}