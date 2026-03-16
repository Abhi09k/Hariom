import { useState } from 'react';
import { motion } from 'framer-motion';
import { FaGoogle, FaMobile } from 'react-icons/fa';
import OtpInput from 'react-otp-input';
import Link from 'next/link';

export default function LoginPage() {
  const [loginMethod, setLoginMethod] = useState('mobile');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [showOtp, setShowOtp] = useState(false);

  const handleSendOtp = () => {
    // API call to send OTP
    setShowOtp(true);
  };

  const handleVerifyOtp = () => {
    // Verify OTP and login
    console.log('Verifying OTP:', otp);
  };

  const handleGoogleLogin = () => {
    // Google OAuth login
    console.log('Google login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full p-8"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">
            <span className="text-green-600">Volt</span>
            <span className="text-gray-900 dark:text-white">Ride</span>
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Login to start your electric journey
          </p>
        </div>

        {/* Login Method Tabs */}
        <div className="flex space-x-2 mb-6 p-1 bg-gray-100 dark:bg-gray-700 rounded-lg">
          <button
            onClick={() => setLoginMethod('mobile')}
            className={`flex-1 py-2 rounded-lg flex items-center justify-center space-x-2 transition ${
              loginMethod === 'mobile'
                ? 'bg-white dark:bg-gray-800 shadow'
                : 'text-gray-600 dark:text-gray-400'
            }`}
          >
            <FaMobile />
            <span>Mobile</span>
          </button>
          <button
            onClick={() => setLoginMethod('google')}
            className={`flex-1 py-2 rounded-lg flex items-center justify-center space-x-2 transition ${
              loginMethod === 'google'
                ? 'bg-white dark:bg-gray-800 shadow'
                : 'text-gray-600 dark:text-gray-400'
            }`}
          >
            <FaGoogle />
            <span>Google</span>
          </button>
        </div>

        {loginMethod === 'mobile' ? (
          <div className="space-y-4">
            {!showOtp ? (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Mobile Number
                  </label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 bg-gray-100 dark:bg-gray-700 border border-r-0 border-gray-300 dark:border-gray-600 rounded-l-lg text-gray-500">
                      +91
                    </span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="9876543210"
                      className="flex-1 p-3 border border-gray-300 dark:border-gray-600 rounded-r-lg focus:ring-2 focus:ring-green-500 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                </div>
                <button
                  onClick={handleSendOtp}
                  disabled={phone.length !== 10}
                  className="w-full py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-lg font-semibold transition"
                >
                  Send OTP
                </button>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Enter OTP
                  </label>
                  <OtpInput
                    value={otp}
                    onChange={setOtp}
                    numInputs={6}
                    separator={<span className="mx-2">-</span>}
                    containerStyle="justify-center"
                    inputStyle={{
                      width: '45px',
                      height: '45px',
                      fontSize: '18px',
                      borderRadius: '8px',
                      border: '1px solid #e5e7eb',
                      backgroundColor: 'transparent'
                    }}
                  />
                </div>
                <button
                  onClick={handleVerifyOtp}
                  disabled={otp.length !== 6}
                  className="w-full py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white rounded-lg font-semibold transition"
                >
                  Verify & Login
                </button>
                <button
                  onClick={() => setShowOtp(false)}
                  className="text-sm text-green-600 hover:text-green-700"
                >
                  Change mobile number
                </button>
              </>
            )}
          </div>
        ) : (
          <button
            onClick={handleGoogleLogin}
            className="w-full py-3 bg-white border-2 border-gray-300 hover:bg-gray-50 text-gray-700 rounded-lg font-semibold transition flex items-center justify-center space-x-2"
          >
            <FaGoogle className="text-red-500" />
            <span>Continue with Google</span>
          </button>
        )}

        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
          By continuing, you agree to our{' '}
          <Link href="/terms" className="text-green-600 hover:underline">
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link href="/privacy" className="textgreen-600 hover:underline">
            Privacy Policy
          </Link>
        </p>
      </motion.div>
    </div>
  );
}