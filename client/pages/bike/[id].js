import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaBolt, FaBatteryFull, FaTachometerAlt, FaClock, FaQrcode } from 'react-icons/fa';
import QRCode from 'qrcode.react';
import PaymentModal from '../../src/components/PaymentModal';

export default function BikeBookingPage() {
  const [selectedDuration, setSelectedDuration] = useState('hour');
  const [showQR, setShowQR] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [bookingStep, setBookingStep] = useState(1);

  const bikeDetails = {
    name: 'VoltRide Pro',
    image: '/images/bike-pro.jpg',
    pricePerHour: 50,
    pricePerDay: 300,
    batteryRange: '60 km',
    maxSpeed: '25 km/h',
    location: 'Sector 62, Noida',
    available: true
  };

  const handleBooking = () => {
    setBookingStep(2);
    setShowPayment(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Booking Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  step <= bookingStep 
                    ? 'bg-green-600 text-white' 
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
                }`}>
                  {step}
                </div>
                {step < 3 && (
                  <div className={`w-12 h-1 ${
                    step < bookingStep 
                      ? 'bg-green-600' 
                      : 'bg-gray-200 dark:bg-gray-700'
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-center space-x-12 mt-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Select Bike</span>
            <span className="text-sm text-gray-600 dark:text-gray-400">Payment</span>
            <span className="text-sm text-gray-600 dark:text-gray-400">Unlock</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Bike Details */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden"
          >
            <img 
              src={bikeDetails.image} 
              alt={bikeDetails.name}
              className="w-full h-64 object-cover"
            />
            
            <div className="p-6">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {bikeDetails.name}
              </h1>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="flex items-center space-x-2">
                  <FaBolt className="text-green-600" />
                  <div>
                    <p className="text-sm text-gray-500">Battery Range</p>
                    <p className="font-semibold">{bikeDetails.batteryRange}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <FaTachometerAlt className="text-blue-600" />
                  <div>
                    <p className="text-sm text-gray-500">Max Speed</p>
                    <p className="font-semibold">{bikeDetails.maxSpeed}</p>
                  </div>
                </div>
              </div>

              {/* Duration Selection */}
              <div className="mb-6">
                <h3 className="font-semibold mb-3">Select Duration</h3>
                <div className="flex space-x-3">
                  <button
                    onClick={() => setSelectedDuration('hour')}
                    className={`flex-1 p-3 rounded-xl border-2 transition ${
                      selectedDuration === 'hour'
                        ? 'border-green-600 bg-green-50 dark:bg-green-900/30'
                        : 'border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    <p className="font-bold text-lg">₹{bikeDetails.pricePerHour}</p>
                    <p className="text-sm text-gray-500">Per Hour</p>
                  </button>
                  <button
                    onClick={() => setSelectedDuration('day')}
                    className={`flex-1 p-3 rounded-xl border-2 transition ${
                      selectedDuration === 'day'
                        ? 'border-green-600 bg-green-50 dark:bg-green-900/30'
                        : 'border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    <p className="font-bold text-lg">₹{bikeDetails.pricePerDay}</p>
                    <p className="text-sm text-gray-500">Per Day</p>
                  </button>
                </div>
              </div>

              {/* Book Button */}
              <button
                onClick={handleBooking}
                className="w-full py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold transition-all transform hover:scale-[1.02]"
              >
                Book Now
              </button>
            </div>
          </motion.div>

          {/* Booking Summary */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 h-fit"
          >
            <h2 className="text-xl font-bold mb-4">Booking Summary</h2>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between">
                <span className="text-gray-600">Bike Model</span>
                <span className="font-semibold">{bikeDetails.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Duration</span>
                <span className="font-semibold capitalize">{selectedDuration}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Price</span>
                <span className="font-semibold">
                  ₹{selectedDuration === 'hour' ? bikeDetails.pricePerHour : bikeDetails.pricePerDay}
                </span>
              </div>
              <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
                <div className="flex justify-between font-bold">
                  <span>Total</span>
                  <span className="text-green-600">
                    ₹{selectedDuration === 'hour' ? bikeDetails.pricePerHour : bikeDetails.pricePerDay}
                  </span>
                </div>
              </div>
            </div>

            {/* QR Code for Unlock */}
            {showQR && (
              <div className="text-center p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <QRCode value="bike-id-123" size={200} className="mx-auto mb-3" />
                <p className="text-sm text-gray-600">Scan to unlock the bike</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPayment && (
        <PaymentModal 
          onClose={() => setShowPayment(false)}
          onSuccess={() => {
            setShowPayment(false);
            setShowQR(true);
            setBookingStep(3);
          }}
          amount={selectedDuration === 'hour' ? bikeDetails.pricePerHour : bikeDetails.pricePerDay}
        />
      )}
    </div>
  );
}