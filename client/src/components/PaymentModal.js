import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaGooglePay, FaApplePay, FaCreditCard } from 'react-icons/fa';
import { SiPhonepe, SiPaytm } from 'react-icons/si';

export default function PaymentModal({ onClose, onSuccess, amount }) {
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [processing, setProcessing] = useState(false);

  const paymentMethods = [
    { id: 'card', name: 'Credit/Debit Card', icon: <FaCreditCard /> },
    { id: 'upi', name: 'UPI', icon: <SiPhonepe /> },
    { id: 'googlepay', name: 'Google Pay', icon: <FaGooglePay /> },
    { id: 'paytm', name: 'Paytm', icon: <SiPaytm /> },
    { id: 'wallet', name: 'Wallet', icon: <FaApplePay /> },
  ];

  const handlePayment = () => {
    setProcessing(true);
    // Simulate payment processing
    setTimeout(() => {
      setProcessing(false);
      onSuccess();
    }, 2000);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full p-6"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Complete Payment</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <FaTimes />
            </button>
          </div>

          {/* Amount */}
          <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-xl mb-6">
            <p className="text-sm text-gray-500">Total Amount</p>
            <p className="text-3xl font-bold text-green-600">₹{amount}</p>
          </div>

          {/* Payment Methods */}
          <div className="mb-6">
            <h3 className="font-semibold mb-3">Select Payment Method</h3>
            <div className="space-y-2">
              {paymentMethods.map((method) => (
                <button
                  key={method.id}
                  onClick={() => setPaymentMethod(method.id)}
                  className={`w-full flex items-center space-x-3 p-3 rounded-xl border-2 transition ${
                    paymentMethod === method.id
                      ? 'border-green-600 bg-green-50 dark:bg-green-900/30'
                      : 'border-gray-200 dark:border-gray-700'
                  }`}
                >
                  <span className="text-xl">{method.icon}</span>
                  <span className="font-medium">{method.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Payment Details Form */}
          {paymentMethod === 'card' && (
            <div className="space-y-4 mb-6">
              <input
                type="text"
                placeholder="Card Number"
                className="w-full p-3 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="MM/YY"
                  className="p-3 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
                />
                <input
                  type="text"
                  placeholder="CVV"
                  className="p-3 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
                />
              </div>
              <input
                type="text"
                placeholder="Cardholder Name"
                className="w-full p-3 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
              />
            </div>
          )}

          {paymentMethod === 'upi' && (
            <div className="mb-6">
              <input
                type="text"
                placeholder="Enter UPI ID"
                className="w-full p-3 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
              />
            </div>
          )}

          {/* Pay Button */}
          <button
            onClick={handlePayment}
            disabled={processing}
            className="w-full py-4 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-xl font-semibold transition-all transform hover:scale-[1.02] flex items-center justify-center"
          >
            {processing ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              `Pay ₹${amount}`
            )}
          </button>

          <p className="text-xs text-center text-gray-500 mt-4">
            Secured by Razorpay • 256-bit encryption
          </p>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}