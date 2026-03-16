import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaBolt, FaBatteryFull, FaTachometerAlt, FaMapMarkerAlt } from 'react-icons/fa';
import Link from 'next/link';

export default function BikeCard({ bike, onRent }) {
  const [isHovered, setIsHovered] = useState(false);

  const getBatteryColor = (level) => {
    if (level > 70) return 'text-green-600';
    if (level > 30) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden cursor-pointer"
    >
      {/* Bike Image */}
      <div className="relative h-48 overflow-hidden">
        <img 
          src={bike.image || '/images/default-bike.jpg'} 
          alt={bike.name}
          className="w-full h-full object-cover transition-transform duration-300 transform hover:scale-110"
        />
        
        {/* Availability Badge */}
        <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-sm font-semibold ${
          bike.available 
            ? 'bg-green-500 text-white' 
            : 'bg-red-500 text-white'
        }`}>
          {bike.available ? 'Available' : 'Booked'}
        </div>

        {/* Battery Indicator */}
        <div className="absolute bottom-4 left-4 flex items-center space-x-2 bg-black/50 backdrop-blur-sm px-3 py-1 rounded-full">
          <FaBatteryFull className={getBatteryColor(bike.batteryLevel)} />
          <span className="text-white text-sm font-medium">{bike.batteryLevel}%</span>
        </div>
      </div>

      {/* Bike Details */}
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            {bike.name}
          </h3>
          <div className="text-right">
            <span className="text-2xl font-bold text-green-600">₹{bike.pricePerHour}</span>
            <span className="text-sm text-gray-500">/hr</span>
          </div>
        </div>

        {/* Specs */}
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400">
            <FaBolt className="text-blue-500" />
            <span>{bike.batteryRange} km</span>
          </div>
          <div className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400">
            <FaTachometerAlt className="text-orange-500" />
            <span>{bike.maxSpeed} km/h</span>
          </div>
        </div>

        {/* Location */}
        <div className="flex items-center space-x-1 text-sm text-gray-500 mb-4">
          <FaMapMarkerAlt className="text-red-500 flex-shrink-0" />
          <span className="truncate">{bike.location.address || 'Nearby location'}</span>
          <span className="text-green-600 font-medium ml-1">
            ({bike.distance ? `${bike.distance.toFixed(1)} km` : '200m away'})
          </span>
        </div>

        {/* Action Button */}
        {bike.available ? (
          <Link href={`/bike/${bike._id}`}>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition"
            >
              Rent Now
            </motion.button>
          </Link>
        ) : (
          <button
            disabled
            className="w-full py-2 bg-gray-400 cursor-not-allowed text-white rounded-lg font-semibold"
          >
            Currently Unavailable
          </button>
        )}
      </div>
    </motion.div>
  );
}