import { useState } from 'react';
import Link from 'next/link';
import { useTheme } from 'next-themes';
import { FaSun, FaMoon, FaBars, FaTimes } from 'react-icons/fa';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { theme, setTheme } = useTheme();

  return (
    <nav className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md sticky top-0 z-50 border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-2xl font-bold text-green-600">Volt</span>
            <span className="text-2xl font-bold text-gray-900 dark:text-white">Ride</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/bikes" className="text-gray-700 dark:text-gray-300 hover:text-green-600 transition">
              Find Bikes
            </Link>
            <Link href="/how-it-works" className="text-gray-700 dark:text-gray-300 hover:text-green-600 transition">
              How it Works
            </Link>
            <Link href="/pricing" className="text-gray-700 dark:text-gray-300 hover:text-green-600 transition">
              Pricing
            </Link>
            <Link href="/support" className="text-gray-700 dark:text-gray-300 hover:text-green-600 transition">
              Support
            </Link>
          </div>

          {/* Right Section */}
          <div className="hidden md:flex items-center space-x-4">
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
            >
              {theme === 'dark' ? <FaSun /> : <FaMoon />}
            </button>
            <Link href="/login">
              <button className="px-4 py-2 text-green-600 font-semibold hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg transition">
                Log In
              </button>
            </Link>
            <Link href="/signup">
              <button className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition">
                Sign Up
              </button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-lg bg-gray-100 dark:bg-gray-800"
          >
            {isOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="md:hidden py-4 border-t border-gray-200 dark:border-gray-800">
            <div className="flex flex-col space-y-3">
              <Link href="/bikes" className="text-gray-700 dark:text-gray-300 py-2">Find Bikes</Link>
              <Link href="/how-it-works" className="text-gray-700 dark:text-gray-300 py-2">How it Works</Link>
              <Link href="/pricing" className="text-gray-700 dark:text-gray-300 py-2">Pricing</Link>
              <Link href="/support" className="text-gray-700 dark:text-gray-300 py-2">Support</Link>
              <div className="flex items-center space-x-4 pt-2">
                <Link href="/login" className="flex-1">
                  <button className="w-full px-4 py-2 border-2 border-green-600 text-green-600 rounded-lg font-semibold">
                    Log In
                  </button>
                </Link>
                <Link href="/signup" className="flex-1">
                  <button className="w-full px-4 py-2 bg-green-600 text-white rounded-lg font-semibold">
                    Sign Up
                  </button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}