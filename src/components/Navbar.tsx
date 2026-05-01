"use client";

import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import ThemeToggle from './ThemeToggle';
import { motion } from 'framer-motion';
import { HelpCircle } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const startTour = () => {
    window.dispatchEvent(new Event('portal-tour:start'));
  };

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 100, damping: 20 }}
      data-tour="navbar"
      className="fixed top-0 inset-x-0 z-50 bg-white/60 dark:bg-gray-950/60 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-800/50 shadow-sm transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link href="/" data-tour="brand" className="flex-shrink-0 flex items-center text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
              Internship Portal
            </Link>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-4">
            <span data-tour="theme-toggle">
              <ThemeToggle />
            </span>
            <button
              type="button"
              onClick={startTour}
              className="inline-flex items-center gap-1.5 text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 px-3 py-2 rounded-xl text-sm font-medium transition-colors hover:bg-gray-100/50 dark:hover:bg-gray-800/50"
              aria-label="Start website tour"
            >
              <HelpCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Tour</span>
            </button>
            {user ? (
              <>
                <Link href={user.role === 'admin' ? '/admin' : '/dashboard'} className="text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 px-3 py-2 rounded-xl text-sm font-medium transition-colors hover:bg-gray-100/50 dark:hover:bg-gray-800/50">
                  {user.role === 'admin' ? 'Admin Dashboard' : 'My Dashboard'}
                </Link>
                <div className="text-sm text-gray-500 dark:text-gray-400 hidden sm:block font-medium">Hello, {user.name}</div>
                <button
                  onClick={logout}
                  className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-800 dark:hover:bg-gray-100 transition-all shadow-md hover:shadow-lg"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 px-3 py-2 rounded-xl text-sm font-medium transition-colors hover:bg-gray-100/50 dark:hover:bg-gray-800/50">
                  Login
                </Link>
                <Link href="/signup" className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 transition-all shadow-md hover:shadow-lg shadow-indigo-500/30">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
