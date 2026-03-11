'use client';

import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useThemeContext } from './ThemeProvider';

interface ThemeToggleProps {
  variant?: 'default' | 'compact' | 'floating';
}

export function ThemeToggle({ variant = 'default' }: ThemeToggleProps) {
  const { theme, toggleTheme, isDark } = useThemeContext();

  // Animation variants
  const iconVariants = {
    light: {
      rotate: 0,
      scale: 1,
      opacity: 1,
    },
    dark: {
      rotate: 180,
      scale: 1,
      opacity: 1,
    },
  };

  if (variant === 'compact') {
    return (
      <motion.button
        onClick={toggleTheme}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      >
        <motion.div
          initial={false}
          animate={isDark ? 'dark' : 'light'}
          variants={iconVariants}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          {isDark ? (
            <Sun className="w-5 h-5 text-yellow-400" />
          ) : (
            <Moon className="w-5 h-5 text-slate-600" />
          )}
        </motion.div>
      </motion.button>
    );
  }

  if (variant === 'floating') {
    return (
      <motion.button
        onClick={toggleTheme}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed bottom-6 right-6 z-50 p-4 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg hover:shadow-xl transition-shadow"
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      >
        <motion.div
          initial={false}
          animate={isDark ? 'dark' : 'light'}
          variants={iconVariants}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
        >
          {isDark ? (
            <Sun className="w-6 h-6" />
          ) : (
            <Moon className="w-6 h-6" />
          )}
        </motion.div>
      </motion.button>
    );
  }

  return (
    <motion.button
      onClick={toggleTheme}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="relative group flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-500/50 transition-all"
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      {/* Icon Container */}
      <div className="relative w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center overflow-hidden">
        {/* Icons */}
        <motion.div
          initial={false}
          animate={isDark ? 'dark' : 'light'}
          variants={iconVariants}
          transition={{
            type: 'spring',
            stiffness: 200,
            damping: 20,
          }}
          className="relative z-10"
        >
          {isDark ? (
            <Sun className="w-4 h-4 text-yellow-400" />
          ) : (
            <Moon className="w-4 h-4 text-slate-600" />
          )}
        </motion.div>
      </div>

      {/* Label - Hidden on mobile */}
      <span className="hidden sm:block text-sm font-medium text-slate-700 dark:text-slate-300">
        {isDark ? 'Dark' : 'Light'}
      </span>
    </motion.button>
  );
}
