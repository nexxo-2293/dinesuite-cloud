# Dine Suite Portal UI Redesign Implementation Plan

**Document Created:** March 9, 2026  
**Priority:** High  
**Estimated Total Time:** 40-50 hours  
**Affected Systems:** dinesuite-portal (Frontend)

---

## Executive Summary

This document outlines a comprehensive UI redesign implementation plan for the Dine Suite Portal, focusing on:

1. **Theme System** - Full day/night mode support with smooth transitions
2. **Enhanced Top Bar** - Theme toggle, notifications, user profile dropdown
3. **Admin Dashboard Improvements** - Better data visualization and quick actions
4. **Landing Page Enhancements** - Interactive animations, 3D elements, improved CTAs

The redesign maintains the existing brand identity while improving usability, accessibility, and visual appeal.

---

## Table of Contents

1. [Design System Overview](#1-design-system-overview)
2. [Theme System Implementation](#2-theme-system-implementation)
3. [Top Bar Enhancements](#3-top-bar-enhancements)
4. [Page-by-Page Implementation](#4-page-by-page-implementation)
5. [Admin Dashboard Enhancements](#5-admin-dashboard-enhancements)
6. [Landing Page Improvements](#6-landing-page-improvements)
7. [Animation Guidelines](#7-animation-guidelines)
8. [Testing Checklist](#8-testing-checklist)
9. [Implementation Timeline](#9-implementation-timeline)

---

## 1. Design System Overview

### 1.1 Color Palette

#### Light Mode (Day)
```css
/* Primary Colors */
--background: 210 40% 98%        /* #F8FAFC - Very light blue-gray */
--foreground: 222 47% 11%        /* #0F172A - Dark slate */
--card: 0 0% 100%                /* #FFFFFF - Pure white */
--card-foreground: 222 47% 11%   /* #0F172A - Dark slate */

/* Brand Colors */
--primary: 221 83% 53%           /* #3B82F6 - Blue-500 */
--primary-foreground: 210 40% 98%/* #F8FAFC - Light */
--secondary: 262 83% 58%         /* #8B5CF6 - Purple-500 */
--secondary-foreground: 210 40% 98%

/* Semantic Colors */
--accent: 210 40% 96.1%          /* #F1F5F9 - Light gray-blue */
--accent-foreground: 222 47% 11%
--muted: 210 40% 96.1%           /* #F1F5F9 */
--muted-foreground: 215 16% 47%  /* #64748B - Slate-500 */
--destructive: 0 84% 60%         /* #EF4444 - Red-500 */
--destructive-foreground: 210 40% 98%

/* UI Elements */
--border: 214 32% 91%            /* #E2E8F0 - Slate-200 */
--input: 214 32% 91%             /* #E2E8F0 */
--ring: 221 83% 53%              /* #3B82F6 - Blue-500 */
```

#### Dark Mode (Night)
```css
/* Primary Colors */
--background: 222 84% 4.9%       /* #0B1120 - Very dark blue */
--foreground: 210 40% 98%        /* #F8FAFC - Very light */
--card: 222 84% 4.9%             /* #0B1120 - Same as background */
--card-foreground: 210 40% 98%

/* Brand Colors (Brighter for dark mode) */
--primary: 217 91% 60%           /* #60A5FA - Blue-400 */
--primary-foreground: 222 47% 11%
--secondary: 262 76% 62%         /* #A78BFA - Purple-400 */
--secondary-foreground: 222 47% 11%

/* Semantic Colors */
--accent: 217 33% 18%            /* #1E293B - Slate-800 */
--accent-foreground: 210 40% 98%
--muted: 217 33% 18%             /* #1E293B */
--muted-foreground: 215 20% 65%  /* #94A3B8 - Slate-400 */
--destructive: 0 63% 31%         /* #991B1B - Red-800 */
--destructive-foreground: 210 40% 98%

/* UI Elements */
--border: 217 33% 18%            /* #1E293B - Slate-800 */
--input: 217 33% 18%             /* #1E293B */
--ring: 224 76% 48%              /* #3B82F6 - Blue-500 */
```

### 1.2 Typography

```css
/* Font Families */
--font-sans: 'Inter', system-ui, -apple-system, sans-serif
--font-mono: 'JetBrains Mono', monospace

/* Font Sizes (using rem for accessibility) */
--text-xs: 0.75rem    /* 12px */
--text-sm: 0.875rem   /* 14px */
--text-base: 1rem     /* 16px */
--text-lg: 1.125rem   /* 18px */
--text-xl: 1.25rem    /* 20px */
--text-2xl: 1.5rem    /* 24px */
--text-3xl: 1.875rem  /* 30px */
--text-4xl: 2.25rem   /* 36px */
--text-5xl: 3rem      /* 48px */
--text-6xl: 3.75rem   /* 60px */

/* Font Weights */
--font-normal: 400
--font-medium: 500
--font-semibold: 600
--font-bold: 700
```

### 1.3 Spacing System (8px Grid)

```css
--space-0: 0
--space-1: 0.25rem   /* 4px */
--space-2: 0.5rem    /* 8px */
--space-3: 0.75rem   /* 12px */
--space-4: 1rem      /* 16px */
--space-5: 1.25rem   /* 20px */
--space-6: 1.5rem    /* 24px */
--space-8: 2rem      /* 32px */
--space-10: 2.5rem   /* 40px */
--space-12: 3rem     /* 48px */
--space-16: 4rem     /* 64px */
--space-20: 5rem     /* 80px */
--space-24: 6rem     /* 96px */
```

### 1.4 Border Radius

```css
--radius-sm: 0.25rem   /* 4px */
--radius-md: 0.5rem    /* 8px */
--radius-lg: 0.75rem   /* 12px */
--radius-xl: 1rem      /* 16px */
--radius-2xl: 1.5rem   /* 24px */
--radius-full: 9999px  /* Circle/Pill */
```

### 1.5 Shadows

```css
/* Light Mode Shadows */
--shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05)
--shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)
--shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)
--shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)

/* Dark Mode - Softer, colored shadows */
--shadow-sm-dark: 0 1px 2px 0 rgba(0, 0, 0, 0.3)
--shadow-md-dark: 0 4px 6px -1px rgba(0, 0, 0, 0.4)
--shadow-lg-dark: 0 10px 15px -3px rgba(0, 0, 0, 0.4)
--shadow-xl-dark: 0 20px 25px -5px rgba(0, 0, 0, 0.5)

/* Colored Glow Shadows (for interactive elements) */
--shadow-primary: 0 0 20px rgba(59, 130, 246, 0.3)
--shadow-secondary: 0 0 20px rgba(139, 92, 246, 0.3)
```

---

## 2. Theme System Implementation

### 2.1 File Structure

```
dinesuite-portal/src/
├── app/
│   ├── layout.tsx                    # Root layout with ThemeProvider
│   ├── globals.css                   # CSS variables for themes
│   └── components/
│       ├── ThemeProvider.tsx         # Theme context provider
│       ├── ThemeToggle.tsx           # Sun/Moon toggle button
│       ├── TopBar.tsx                # Enhanced top navigation
│       └── UserMenu.tsx              # User profile dropdown
├── hooks/
│   └── useTheme.ts                   # Theme hook
└── lib/
    └── theme.ts                      # Theme utilities
```

### 2.2 Implementation Steps

#### Step 1: Create Theme Hook (`src/hooks/useTheme.ts`)

**Estimated Time:** 15 minutes

```typescript
'use client';

import { useState, useEffect, useCallback } from 'react';

type Theme = 'light' | 'dark';

interface UseThemeReturn {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  isDark: boolean;
}

export function useTheme(): UseThemeReturn {
  const [theme, setThemeState] = useState<Theme>('dark');
  const [mounted, setMounted] = useState(false);

  // Initialize theme on mount
  useEffect(() => {
    setMounted(true);
    
    // Check localStorage first
    const stored = localStorage.getItem('theme') as Theme | null;
    
    if (stored) {
      setThemeState(stored);
    } else {
      // Fall back to system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setThemeState(prefersDark ? 'dark' : 'light');
    }
  }, []);

  // Apply theme class to document
  useEffect(() => {
    if (!mounted) return;

    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme, mounted]);

  // Listen for system preference changes
  useEffect(() => {
    if (!mounted) return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      // Only auto-switch if user hasn't manually set a preference
      const stored = localStorage.getItem('theme');
      if (!stored) {
        setThemeState(e.matches ? 'dark' : 'light');
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [mounted]);

  const toggleTheme = useCallback(() => {
    setThemeState(prev => prev === 'light' ? 'dark' : 'light');
  }, []);

  const setTheme = useCallback((newTheme: Theme) => {
    setThemeState(newTheme);
  }, []);

  return {
    theme,
    toggleTheme,
    setTheme,
    isDark: theme === 'dark',
  };
}
```

#### Step 2: Create Theme Provider (`src/app/components/ThemeProvider.tsx`)

**Estimated Time:** 15 minutes

```typescript
'use client';

import { createContext, useContext, ReactNode } from 'react';
import { useTheme } from '@/hooks/useTheme';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const themeValue = useTheme();

  return (
    <ThemeContext.Provider value={themeValue}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeContext() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useThemeContext must be used within a ThemeProvider');
  }
  return context;
}
```

#### Step 3: Create Theme Toggle Component (`src/app/components/ThemeToggle.tsx`)

**Estimated Time:** 30 minutes

```typescript
'use client';

import { motion } from 'framer-motion';
import { Sun, Moon, Sparkles } from 'lucide-react';
import { useThemeContext } from './ThemeProvider';

interface ThemeToggleProps {
  variant?: 'default' | 'compact';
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

  const backgroundVariants = {
    light: {
      background: 'rgba(255, 255, 255, 0.1)',
    },
    dark: {
      background: 'rgba(59, 130, 246, 0.2)',
    },
  };

  if (variant === 'compact') {
    return (
      <motion.button
        onClick={toggleTheme}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="p-2 rounded-lg hover:bg-slate-800/50 transition-colors relative overflow-hidden"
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

  return (
    <motion.button
      onClick={toggleTheme}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="relative group flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-blue-500/30 transition-all"
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
    >
      {/* Animated Background */}
      <motion.div
        animate={isDark ? 'dark' : 'light'}
        variants={backgroundVariants}
        className="absolute inset-0 rounded-xl transition-colors"
      />

      {/* Icon Container */}
      <div className="relative w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center overflow-hidden">
        {/* Glow Effect */}
        <motion.div
          animate={{
            opacity: isDark ? [0.5, 1, 0.5] : [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className={`absolute inset-0 ${
            isDark
              ? 'bg-gradient-to-br from-blue-500/30 to-purple-500/30'
              : 'bg-gradient-to-br from-yellow-500/20 to-orange-500/20'
          }`}
        />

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
      <span className="hidden sm:block text-sm font-medium text-slate-400 group-hover:text-slate-300 transition-colors">
        {isDark ? 'Dark' : 'Light'}
      </span>

      {/* Sparkle Effect on Hover */}
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        whileHover={{ opacity: 1, scale: 1 }}
        className="absolute -top-1 -right-1"
      >
        <Sparkles className="w-3 h-3 text-blue-400" />
      </motion.div>
    </motion.button>
  );
}
```

#### Step 4: Update Root Layout (`src/app/layout.tsx`)

**Estimated Time:** 10 minutes

```typescript
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "./components/ThemeProvider";
import { AnimatedBackground } from "./components/ui/animatedBackground";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Dine Suite | Modern Hotel POS System",
  description: "Enterprise POS solution for modern hotels - Connect your floor, kitchen, and accounts in one powerful dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider>
          <AnimatedBackground />
          <div className="relative z-10">
            {children}
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
```

#### Step 5: Update CSS Variables (`src/app/globals.css`)

**Estimated Time:** 20 minutes

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    /* Light Mode Colors */
    --background: 210 40% 98%;
    --foreground: 222 47% 11%;
    --card: 0 0% 100%;
    --card-foreground: 222 47% 11%;
    --popover: 0 0% 100%;
    --popover-foreground: 222 47% 11%;
    --primary: 221 83% 53%;
    --primary-foreground: 210 40% 98%;
    --secondary: 262 83% 58%;
    --secondary-foreground: 210 40% 98%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222 47% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 221.2 83.2% 53.3%;
    --radius: 0.75rem;
    
    /* Chart Colors */
    --chart-1: 221 83% 53%;
    --chart-2: 262 83% 58%;
    --chart-3: 173 80% 40%;
    --chart-4: 38 92% 50%;
    --chart-5: 349 85% 47%;
  }

  .dark {
    /* Dark Mode Colors */
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 217.2 91.2% 59.8%;
    --primary-foreground: 222.2 47.4% 11.2%;
    --secondary: 262 76% 62%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 224.3 76.3% 48%;
    
    /* Chart Colors - Brighter for dark mode */
    --chart-1: 217.2 91.2% 59.8%;
    --chart-2: 262 76% 62%;
    --chart-3: 173 80% 50%;
    --chart-4: 38 92% 60%;
    --chart-5: 349 85% 57%;
  }
}

@layer utilities {
  /* Smooth theme transitions */
  .theme-transition {
    transition-property: background-color, border-color, color, fill, stroke;
    transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
    transition-duration: 300ms;
  }

  /* Gradient animations */
  .animate-gradient-x {
    background-size: 200% 200%;
    animation: gradient-x 15s ease infinite;
  }

  .animate-gradient-y {
    background-size: 200% 200%;
    animation: gradient-y 15s ease infinite;
  }

  .animate-pulse-slow {
    animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }

  /* Float animation */
  @keyframes float {
    0%, 100% {
      transform: translateY(0px);
    }
    50% {
      transform: translateY(-20px);
    }
  }

  .animate-float {
    animation: float 6s ease-in-out infinite;
  }

  /* Shimmer effect */
  @keyframes shimmer {
    0% {
      background-position: -1000px 0;
    }
    100% {
      background-position: 1000px 0;
    }
  }

  .animate-shimmer {
    animation: shimmer 2s linear infinite;
    background: linear-gradient(
      to right,
      transparent 0%,
      rgba(255, 255, 255, 0.1) 50%,
      transparent 100%
    );
    background-size: 1000px 100%;
  }

  /* Counter animation utility */
  @keyframes count-up {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .animate-count-up {
    animation: count-up 0.5s ease-out forwards;
  }
}

@layer base {
  /* Smooth scroll behavior */
  html {
    scroll-behavior: smooth;
  }

  /* Theme transition on body */
  body {
    @apply theme-transition;
  }

  /* Custom scrollbar */
  ::-webkit-scrollbar {
    width: 10px;
    height: 10px;
  }

  ::-webkit-scrollbar-track {
    @apply bg-slate-100 dark:bg-slate-900;
  }

  ::-webkit-scrollbar-thumb {
    @apply bg-gradient-to-b from-blue-500 to-purple-500 rounded-full;
  }

  ::-webkit-scrollbar-thumb:hover {
    @apply from-blue-600 to-purple-600;
  }

  /* Selection color */
  ::selection {
    @apply bg-blue-500/30 text-blue-900 dark:text-blue-100;
  }
}
```

---

## 3. Top Bar Enhancements

### 3.1 Create Enhanced TopBar Component

**File:** `src/app/components/TopBar.tsx`  
**Estimated Time:** 45 minutes

```typescript
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  Search,
  Menu,
  X,
  ChevronDown,
  Settings,
  User,
  LogOut,
  Building2,
  Sparkles,
  TrendingUp,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ThemeToggle } from './ThemeToggle';
import { useThemeContext } from './ThemeProvider';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  time: string;
  read: boolean;
}

interface TopBarProps {
  onMenuClick?: () => void;
  showSearch?: boolean;
  variant?: 'default' | 'minimal';
}

export function TopBar({ onMenuClick, showSearch = true, variant = 'default' }: TopBarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { isDark } = useThemeContext();
  
  const [user, setUser] = useState<any>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      title: 'New Order Received',
      message: 'Table 5 placed an order worth ₹2,450',
      type: 'info',
      time: '2 min ago',
      read: false,
    },
    {
      id: '2',
      title: 'Payment Successful',
      message: 'Bill #1234 settled for ₹5,680',
      type: 'success',
      time: '15 min ago',
      read: false,
    },
    {
      id: '3',
      title: 'Low Stock Alert',
      message: 'Item "Cola" is running low (12 units left)',
      type: 'warning',
      time: '1 hour ago',
      read: true,
    },
  ]);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (e) {
        console.error('Failed to parse user data');
      }
    }

    // Handle scroll for blur effect
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const notificationIcons = {
    info: <Bell className="w-4 h-4 text-blue-500" />,
    success: <CheckCircle className="w-4 h-4 text-green-500" />,
    warning: <AlertCircle className="w-4 h-4 text-yellow-500" />,
    error: <AlertCircle className="w-4 h-4 text-red-500" />,
  };

  // Animation variants
  const dropdownVariants = {
    hidden: { opacity: 0, y: -10, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.2, ease: 'easeOut' },
    },
    exit: {
      opacity: 0,
      y: -10,
      scale: 0.95,
      transition: { duration: 0.15 },
    },
  };

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-0 left-0 right-0 z-50 theme-transition ${
        isScrolled
          ? 'bg-white/80 dark:bg-black/80 backdrop-blur-xl shadow-lg shadow-black/5'
          : 'bg-transparent'
      } border-b border-slate-200/50 dark:border-slate-800/50`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left Section */}
          <div className="flex items-center gap-4">
            {/* Mobile Menu Button */}
            {onMenuClick && (
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={onMenuClick}
                className="md:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
              >
                <Menu className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              </motion.button>
            )}

            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center"
              >
                <Sparkles className="w-4 h-4 text-white" />
              </motion.div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent hidden sm:block">
                dinesuite
              </span>
            </Link>

            {/* Breadcrumb (Dashboard pages) */}
            {pathname !== '/' && pathname !== '/login' && pathname !== '/register' && (
              <div className="hidden md:flex items-center gap-2 ml-4 text-sm">
                <Link
                  href="/dashboard"
                  className="text-slate-500 hover:text-blue-500 transition-colors"
                >
                  Dashboard
                </Link>
                {pathname !== '/dashboard' && (
                  <>
                    <ChevronDown className="w-4 h-4 text-slate-400 rotate-[-90deg]" />
                    <span className="text-slate-900 dark:text-white font-medium capitalize">
                      {pathname.split('/').pop()?.replace('-', ' ') || 'Overview'}
                    </span>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Search Bar */}
            {showSearch && (
              <div className="hidden md:block relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  className="w-48 lg:w-64 pl-10 pr-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all text-sm"
                />
              </div>
            )}

            {/* Theme Toggle */}
            <ThemeToggle variant="compact" />

            {/* Notifications */}
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className="relative p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
              >
                <Bell className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                {unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-red-500 to-rose-500 rounded-full text-xs text-white flex items-center justify-center font-medium"
                  >
                    {unreadCount}
                  </motion.span>
                )}
              </motion.button>

              {/* Notifications Dropdown */}
              <AnimatePresence>
                {isNotificationsOpen && (
                  <motion.div
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    variants={dropdownVariants}
                    className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
                  >
                    <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                      <h3 className="font-semibold text-slate-900 dark:text-white">Notifications</h3>
                      <button className="text-sm text-blue-500 hover:text-blue-600">
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.map((notification, idx) => (
                        <motion.div
                          key={notification.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className={`p-4 border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${
                            !notification.read ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
                              {notificationIcons[notification.type]}
                            </div>
                            <div className="flex-1">
                              <p className="text-sm font-medium text-slate-900 dark:text-white">
                                {notification.title}
                              </p>
                              <p className="text-sm text-slate-500 mt-1">
                                {notification.message}
                              </p>
                              <p className="text-xs text-slate-400 mt-2">{notification.time}</p>
                            </div>
                            {!notification.read && (
                              <div className="w-2 h-2 rounded-full bg-blue-500" />
                            )}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                    <div className="p-4 border-t border-slate-200 dark:border-slate-800 text-center">
                      <Link
                        href="/dashboard/notifications"
                        className="text-sm text-blue-500 hover:text-blue-600 font-medium"
                      >
                        View all notifications
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* User Profile */}
            {user && (
              <div className="relative">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold text-sm">
                    {user.name?.charAt(0) || 'U'}
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-600 dark:text-slate-400 hidden sm:block" />
                </motion.button>

                {/* Profile Dropdown */}
                <AnimatePresence>
                  {isProfileOpen && (
                    <motion.div
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      variants={dropdownVariants}
                      className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
                    >
                      {/* User Info */}
                      <div className="p-4 border-b border-slate-200 dark:border-slate-800">
                        <p className="font-medium text-slate-900 dark:text-white">{user.name || 'User'}</p>
                        <p className="text-sm text-slate-500">{user.email || 'user@example.com'}</p>
                        <p className="text-xs text-blue-500 mt-1">{user.role || 'Manager'}</p>
                      </div>

                      {/* Menu Items */}
                      <div className="p-2">
                        <Link
                          href="/dashboard/settings"
                          className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <Settings className="w-4 h-4 text-slate-500" />
                          <span className="text-sm text-slate-700 dark:text-slate-300">Settings</span>
                        </Link>
                        <Link
                          href="/dashboard/profile"
                          className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <User className="w-4 h-4 text-slate-500" />
                          <span className="text-sm text-slate-700 dark:text-slate-300">Profile</span>
                        </Link>
                      </div>

                      {/* Logout */}
                      <div className="p-2 border-t border-slate-200 dark:border-slate-800">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                          <LogOut className="w-4 h-4 text-red-500" />
                          <span className="text-sm text-red-500 font-medium">Sign Out</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Click outside handler */}
      {(isProfileOpen || isNotificationsOpen) && (
        <div
          className="fixed inset-0 z-[-1]"
          onClick={() => {
            setIsProfileOpen(false);
            setIsNotificationsOpen(false);
          }}
        />
      )}
    </motion.header>
  );
}
```

---

## 4. Page-by-Page Implementation

### 4.1 Landing Page (/)

**File:** `src/app/page.tsx`  
**Estimated Time:** 8-10 hours

#### Enhancements Required:

1. **Hero Section with Particles**
   - Add particle background using `react-tsparticles` or custom canvas
   - 3D floating elements with parallax effect
   - Enhanced typing animation with gradient text

2. **Interactive Feature Cards**
   - 3D tilt effect on hover
   - Icon animations
   - Gradient border glow

3. **Live Stats Counter**
   - Animated number counters
   - Real-time updates simulation

4. **Testimonials Section**
   - Carousel with auto-play
   - Avatar images
   - Star ratings

5. **FAQ Accordion**
   - Smooth expand/collapse
   - Search functionality

6. **Enhanced Footer**
   - Social links
   - Newsletter signup
   - Quick links

**Key Code Snippet - Particle Background:**

```typescript
// src/app/components/ParticleBackground.tsx
'use client';

import { useEffect, useRef } from 'react';

export function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      opacity: number;
    }> = [];

    // Create particles
    for (let i = 0; i < 100; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 3 + 1,
        opacity: Math.random() * 0.5 + 0.2,
      });
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        // Bounce off edges
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(59, 130, 246, ${p.opacity})`;
        ctx.fill();
      });

      // Draw connections
      particles.forEach((p1, i) => {
        particles.slice(i + 1).forEach((p2) => {
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 150) {
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(59, 130, 246, ${0.1 * (1 - distance / 150)})`;
            ctx.stroke();
          }
        });
      });

      requestAnimationFrame(animate);
    }

    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.5 }}
    />
  );
}
```

### 4.2 Login/Register Pages

**Files:** `src/app/login/page.tsx`, `src/app/register/page.tsx`  
**Estimated Time:** 2-3 hours

#### Enhancements:

1. Add theme toggle in top-right corner
2. Improve form field animations
3. Add social login buttons with icons
4. Better error state displays
5. Password strength indicator (register)

**Code Addition - Add Theme Toggle:**

```typescript
// Add to login/page.tsx - inside the main container
<div className="absolute top-4 right-4 z-50">
  <ThemeToggle variant="default" />
</div>
```

### 4.3 Dashboard Pages

**Files:** `src/app/dashboard/layout.tsx`, `src/app/dashboard/page.tsx`, etc.  
**Estimated Time:** 6-8 hours

#### Enhancements:

1. Integrate new TopBar component
2. Update sidebar with theme-aware colors
3. Add quick stats with trend indicators
4. Improve card hover effects
5. Add loading skeletons

**Update dashboard/layout.tsx:**

```typescript
// Replace the existing header with TopBar component
import { TopBar } from '@/app/components/TopBar';

// In the component:
<TopBar onMenuClick={() => setIsMobileOpen(true)} showSearch={true} />

// Adjust main content padding for fixed header
<main className="flex-1 overflow-y-auto pt-16">
  {children}
</main>
```

### 4.4 Hotel Pages

**Files:** `src/app/hotels/[hotelId]/*`  
**Estimated Time:** 4-6 hours

#### Enhancements:

1. Add hotel-specific header with theme toggle
2. Improve navigation tabs
3. Add quick action buttons
4. Better data visualization for metrics

### 4.5 Admin Pages

**Files:** `src/app/admin/*`  
**Estimated Time:** 6-8 hours

See section 5 below for detailed admin enhancements.

---

## 5. Admin Dashboard Enhancements

### 5.1 Enhanced Admin Dashboard

**File:** `src/app/admin/page.tsx`  
**Estimated Time:** 6-8 hours

#### New Components to Create:

1. **Quick Stats Cards with Trends**
2. **System Health Monitor**
3. **Recent Activity Feed**
4. **Quick Actions Panel**

```typescript
// src/app/admin/components/QuickStats.tsx
'use client';

import { motion } from 'framer-motion';
import { Users, Building2, DollarSign, TrendingUp, Activity, Server } from 'lucide-react';

interface StatCard {
  title: string;
  value: string | number;
  change: number;
  icon: any;
  color: string;
}

export function QuickStats() {
  const stats: StatCard[] = [
    {
      title: 'Total Users',
      value: '2,847',
      change: 12.5,
      icon: Users,
      color: 'from-blue-500 to-cyan-500',
    },
    {
      title: 'Active Hotels',
      value: '156',
      change: 8.2,
      icon: Building2,
      color: 'from-purple-500 to-pink-500',
    },
    {
      title: 'Revenue (MTD)',
      value: '₹4.2M',
      change: 23.1,
      icon: DollarSign,
      color: 'from-green-500 to-emerald-500',
    },
    {
      title: 'System Health',
      value: '99.9%',
      change: 0.1,
      icon: Activity,
      color: 'from-orange-500 to-red-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          whileHover={{ y: -5 }}
          className="relative group"
        >
          <div className={`absolute -inset-0.5 bg-gradient-to-r ${stat.color} rounded-2xl blur opacity-0 group-hover:opacity-20 transition duration-300`} />
          
          <div className="relative bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} bg-opacity-20`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              
              <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                stat.change >= 0
                  ? 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/20'
                  : 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/20'
              }`}>
                <TrendingUp className={`w-3 h-3 ${stat.change < 0 && 'rotate-180'}`} />
                {Math.abs(stat.change)}%
              </div>
            </div>
            
            <p className="text-sm text-slate-500 dark:text-slate-400">{stat.title}</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{stat.value}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
```

```typescript
// src/app/admin/components/SystemHealth.tsx
'use client';

import { motion } from 'framer-motion';
import { Server, Database, Cloud, Shield, Zap, CheckCircle } from 'lucide-react';

export function SystemHealth() {
  const services = [
    { name: 'API Server', status: 'operational', latency: '45ms', icon: Server },
    { name: 'Database', status: 'operational', latency: '12ms', icon: Database },
    { name: 'Cloud Storage', status: 'operational', latency: '89ms', icon: Cloud },
    { name: 'Authentication', status: 'operational', latency: '34ms', icon: Shield },
    { name: 'CDN', status: 'operational', latency: '23ms', icon: Zap },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">System Health</h3>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-sm font-medium">
          <CheckCircle className="w-4 h-4" />
          All Systems Operational
        </div>
      </div>

      <div className="space-y-4">
        {services.map((service, index) => (
          <motion.div
            key={service.name}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
                <service.icon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              </div>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {service.name}
              </span>
            </div>
            
            <div className="flex items-center gap-4">
              <span className="text-sm text-slate-500">{service.latency}</span>
              <div className="w-2 h-2 rounded-full bg-green-500" />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
```

```typescript
// src/app/admin/components/RecentActivity.tsx
'use client';

import { motion } from 'framer-motion';
import { UserPlus, Building2, DollarSign, Settings, AlertCircle } from 'lucide-react';

interface Activity {
  id: string;
  type: 'user' | 'hotel' | 'payment' | 'settings' | 'alert';
  title: string;
  time: string;
}

export function RecentActivity() {
  const activities: Activity[] = [
    { id: '1', type: 'user', title: 'New user registered: john@example.com', time: '2 min ago' },
    { id: '2', type: 'hotel', title: 'Hotel "Grand Plaza" was created', time: '15 min ago' },
    { id: '3', type: 'payment', title: 'Payment processed: ₹45,000', time: '1 hour ago' },
    { id: '4', type: 'settings', title: 'System settings updated', time: '2 hours ago' },
    { id: '5', type: 'alert', title: 'High CPU usage detected on server-03', time: '3 hours ago' },
  ];

  const icons = {
    user: UserPlus,
    hotel: Building2,
    payment: DollarSign,
    settings: Settings,
    alert: AlertCircle,
  };

  const colors = {
    user: 'text-blue-500 bg-blue-100 dark:bg-blue-900/20',
    hotel: 'text-purple-500 bg-purple-100 dark:bg-purple-900/20',
    payment: 'text-green-500 bg-green-100 dark:bg-green-900/20',
    settings: 'text-slate-500 bg-slate-100 dark:bg-slate-800',
    alert: 'text-red-500 bg-red-100 dark:bg-red-900/20',
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">Recent Activity</h3>
      
      <div className="space-y-4">
        {activities.map((activity, index) => {
          const Icon = icons[activity.type];
          return (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-start gap-3"
            >
              <div className={`p-2 rounded-lg ${colors[activity.type]}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-slate-700 dark:text-slate-300">{activity.title}</p>
                <p className="text-xs text-slate-500 mt-1">{activity.time}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
```

```typescript
// src/app/admin/components/QuickActions.tsx
'use client';

import { motion } from 'framer-motion';
import { Plus, Users, Building2, FileBarChart, Settings, Zap } from 'lucide-react';
import Link from 'next/link';

interface Action {
  title: string;
  icon: any;
  href: string;
  color: string;
}

export function QuickActions() {
  const actions: Action[] = [
    { title: 'Add User', icon: Users, href: '/admin/users/new', color: 'from-blue-500 to-cyan-500' },
    { title: 'New Hotel', icon: Building2, href: '/admin/hotels/new', color: 'from-purple-500 to-pink-500' },
    { title: 'View Reports', icon: FileBarChart, href: '/admin/reports', color: 'from-green-500 to-emerald-500' },
    { title: 'Settings', icon: Settings, href: '/admin/settings', color: 'from-orange-500 to-red-500' },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">Quick Actions</h3>
      
      <div className="grid grid-cols-2 gap-4">
        {actions.map((action, index) => (
          <motion.div
            key={action.title}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Link
              href={action.href}
              className="group flex flex-col items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 hover:bg-gradient-to-br hover:from-slate-100 hover:to-slate-50 dark:hover:from-slate-800 dark:hover:to-slate-800/50 transition-all border border-slate-200 dark:border-slate-700 hover:border-transparent"
            >
              <div className={`p-3 rounded-xl bg-gradient-to-br ${action.color} shadow-lg group-hover:shadow-xl transition-shadow`}>
                <action.icon className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                {action.title}
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
      
      {/* Pro Action */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-4"
      >
        <Link
          href="/admin/updates"
          className="flex items-center justify-center gap-2 w-full p-4 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-white font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all"
        >
          <Zap className="w-4 h-4" />
          Check for Updates
        </Link>
      </motion.div>
    </div>
  );
}
```

### 5.2 Update Admin Page

```typescript
// src/app/admin/page.tsx
'use client';

import { motion } from 'framer-motion';
import { TopBar } from '@/app/components/TopBar';
import { QuickStats } from './components/QuickStats';
import { SystemHealth } from './components/SystemHealth';
import { RecentActivity } from './components/RecentActivity';
import { QuickActions } from './components/QuickActions';

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black">
      <TopBar showSearch={true} variant="default" />
      
      <main className="pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Admin Dashboard</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">
              System overview and management
            </p>
          </motion.div>

          {/* Quick Stats */}
          <QuickStats />

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* System Health - Spans 2 columns */}
            <div className="lg:col-span-2">
              <SystemHealth />
            </div>
            
            {/* Quick Actions */}
            <div>
              <QuickActions />
            </div>
            
            {/* Recent Activity - Spans full width on mobile */}
            <div className="lg:col-span-2">
              <RecentActivity />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
```

---

## 6. Landing Page Improvements

### 6.1 Enhanced Hero Section

**Estimated Time:** 3-4 hours

Add particle background, improved 3D elements, and better CTAs.

### 6.2 Animated Feature Cards

**Estimated Time:** 2-3 hours

Add 3D tilt effect and enhanced hover animations.

### 6.3 Testimonials Section

**Estimated Time:** 2-3 hours

```typescript
// src/app/components/Testimonials.tsx
'use client';

import { motion } from 'framer-motion';
import { Star, Quote } from 'lucide-react';
import { useState, useEffect } from 'react';

interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  avatar: string;
  content: string;
  rating: number;
}

export function Testimonials() {
  const testimonials: Testimonial[] = [
    {
      id: '1',
      name: 'Rajesh Kumar',
      role: 'Hotel Manager',
      company: 'Grand Palace Hotel',
      avatar: '👨‍💼',
      content: 'Dine Suite transformed our operations. We\'ve seen a 40% increase in efficiency since implementation.',
      rating: 5,
    },
    {
      id: '2',
      name: 'Priya Sharma',
      role: 'Owner',
      company: 'Spice Garden Restaurant',
      avatar: '👩‍💼',
      content: 'The best investment we made for our restaurant. Customer service is exceptional.',
      rating: 5,
    },
    {
      id: '3',
      name: 'Amit Patel',
      role: 'Operations Director',
      company: 'Sunrise Hospitality',
      avatar: '🧑‍💼',
      content: 'Multi-property management has never been easier. Highly recommend for any hotel chain.',
      rating: 5,
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [testimonials.length]);

  return (
    <section className="py-20 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">
            Loved by Hoteliers
          </h2>
          <p className="text-xl text-slate-600 dark:text-slate-400">
            See what our customers have to say
          </p>
        </motion.div>

        <div className="relative max-w-4xl mx-auto">
          <div className="absolute -top-8 -left-8 text-blue-500/10">
            <Quote className="w-32 h-32" />
          </div>

          <div className="relative bg-white dark:bg-slate-900 rounded-3xl p-8 md:p-12 shadow-xl border border-slate-200 dark:border-slate-800">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center gap-1 mb-6">
                {[...Array(testimonials[currentIndex].rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>

              <p className="text-xl md:text-2xl text-slate-700 dark:text-slate-300 mb-8 leading-relaxed">
                "{testimonials[currentIndex].content}"
              </p>

              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-2xl">
                  {testimonials[currentIndex].avatar}
                </div>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {testimonials[currentIndex].name}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    {testimonials[currentIndex].role}, {testimonials[currentIndex].company}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Dots Navigation */}
          <div className="flex justify-center gap-2 mt-8">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-2 h-2 rounded-full transition-all ${
                  index === currentIndex
                    ? 'w-8 bg-blue-500'
                    : 'bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
```

### 6.4 FAQ Accordion

**Estimated Time:** 1-2 hours

```typescript
// src/app/components/FAQ.tsx
'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

interface FAQItem {
  question: string;
  answer: string;
}

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs: FAQItem[] = [
    {
      question: 'How long does setup take?',
      answer: 'Most hotels are fully set up and operational within 24 hours. Our team provides dedicated onboarding support to ensure a smooth transition.',
    },
    {
      question: 'Can I manage multiple properties?',
      answer: 'Yes! Dine Suite is designed for multi-property management. View consolidated reports, manage staff across locations, and transfer inventory between properties seamlessly.',
    },
    {
      question: 'Is my data secure?',
      answer: 'Absolutely. We use bank-level 256-bit encryption, regular security audits, and comply with GDPR and local data protection regulations.',
    },
    {
      question: 'What kind of support do you offer?',
      answer: 'We provide 24/7 customer support via chat, email, and phone. Premium plans include dedicated account managers and priority support.',
    },
    {
      question: 'Can I customize the system?',
      answer: 'Yes, Dine Suite is highly customizable. Configure menus, pricing, taxes, discounts, and workflows to match your specific business needs.',
    },
  ];

  return (
    <section className="py-20">
      <div className="max-w-3xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-xl text-slate-600 dark:text-slate-400">
            Everything you need to know about Dine Suite
          </p>
        </motion.div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full flex items-center justify-between p-6 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <span className="text-lg font-medium text-slate-900 dark:text-white pr-8">
                  {faq.question}
                </span>
                <motion.div
                  animate={{ rotate: openIndex === index ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <ChevronDown className="w-5 h-5 text-slate-500 flex-shrink-0" />
                </motion.div>
              </button>

              <AnimatePresence>
                {openIndex === index && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 pb-6 text-slate-600 dark:text-slate-400 leading-relaxed">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
```

### 6.5 Enhanced Footer

**Estimated Time:** 1-2 hours

```typescript
// src/app/components/Footer.tsx
'use client';

import { motion } from 'framer-motion';
import { Sparkles, Github, Twitter, Linkedin, Mail } from 'lucide-react';
import Link from 'next/link';

export function Footer() {
  const footerLinks = {
    Product: ['Features', 'Pricing', 'Integrations', 'Changelog', 'Roadmap'],
    Company: ['About', 'Blog', 'Careers', 'Press', 'Partners'],
    Resources: ['Documentation', 'Help Center', 'Community', 'Templates', 'API'],
    Legal: ['Privacy', 'Terms', 'Security', 'Cookies'],
  };

  return (
    <footer className="bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 mb-12">
          {/* Brand Column */}
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center"
              >
                <Sparkles className="w-5 h-5 text-white" />
              </motion.div>
              <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                dinesuite
              </span>
            </div>
            <p className="text-slate-600 dark:text-slate-400 mb-6 max-w-xs">
              Enterprise POS solution for modern hotels. Connect your floor, kitchen, and accounts in one powerful dashboard.
            </p>
            
            {/* Social Links */}
            <div className="flex gap-4">
              {[
                { icon: Twitter, href: '#' },
                { icon: Github, href: '#' },
                { icon: Linkedin, href: '#' },
                { icon: Mail, href: 'mailto:hello@dinesuite.com' },
              ].map((social, index) => (
                <motion.a
                  key={index}
                  href={social.href}
                  whileHover={{ scale: 1.1, y: -2 }}
                  className="w-10 h-10 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-400 hover:bg-blue-500 hover:text-white transition-colors"
                >
                  <social.icon className="w-5 h-5" />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="font-semibold text-slate-900 dark:text-white mb-4">
                {category}
              </h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link}>
                    <Link
                      href="#"
                      className="text-slate-600 dark:text-slate-400 hover:text-blue-500 transition-colors"
                    >
                      {link}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-8 mb-8">
          <div className="max-w-md">
            <h4 className="font-semibold text-slate-900 dark:text-white mb-2">
              Subscribe to our newsletter
            </h4>
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              Get the latest updates and insights delivered to your inbox.
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button className="px-6 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 text-white font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            © {new Date().getFullYear()} Dine Suite. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-sm text-slate-500 dark:text-slate-400">
            <span>Made with ❤️ in India</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
```

---

## 7. Animation Guidelines

### 7.1 Timing & Easing

```typescript
// Standard durations
const DURATION = {
  FAST: 150,      // Micro-interactions (button press, toggle)
  NORMAL: 300,    // Standard transitions (hover, focus)
  SLOW: 500,      // Page transitions, modals
  VERY_SLOW: 800, // Complex animations, hero sections
};

// Easing curves
const EASING = {
  EASE_OUT: [0.22, 1, 0.36, 1],    // Entrances
  EASE_IN_OUT: [0.65, 0, 0.35, 1], // State changes
  BOUNCE: [0.68, -0.55, 0.265, 1.55], // Playful interactions
};
```

### 7.2 Animation Principles

1. **Purpose-Driven**: Every animation should serve a function
   - Feedback (button press, form validation)
   - Orientation (page transitions, scrolling)
   - Delight (hover effects, loading states)

2. **Performance First**
   - Use `transform` and `opacity` for animations
   - Avoid animating `width`, `height`, `top`, `left`
   - Use CSS animations for simple, repeating animations
   - Use Framer Motion for complex, interactive animations

3. **Accessibility**
   - Respect `prefers-reduced-motion`
   - Provide non-animated alternatives
   - Ensure animations don't trigger seizures (< 3 flashes/second)

### 7.3 Implementation Example

```typescript
// src/lib/animations.ts
import { Variants } from 'framer-motion';

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
  },
};

export const slideUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
  },
};

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

// Respect reduced motion preference
export const reducedMotion: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};
```

---

## 8. Testing Checklist

### 8.1 Theme System Testing

- [ ] Theme toggle switches between light and dark modes
- [ ] Theme preference persists after page refresh
- [ ] System preference is respected on first visit
- [ ] All pages display correctly in both themes
- [ ] CSS variables update correctly on theme change
- [ ] No flash of unstyled content (FOUC) on page load
- [ ] Transitions are smooth (300ms)
- [ ] Icons update correctly (sun/moon)

### 8.2 Component Testing

- [ ] TopBar is sticky with blur effect on scroll
- [ ] Theme toggle is visible on all pages
- [ ] User profile dropdown opens/closes correctly
- [ ] Notifications dropdown displays correctly
- [ ] Dropdowns close when clicking outside
- [ ] Mobile menu works correctly
- [ ] Search bar is functional
- [ ] Breadcrumb navigation is accurate

### 8.3 Page Testing

**Landing Page:**
- [ ] Particle background renders correctly
- [ ] Hero animations work smoothly
- [ ] Feature cards have hover effects
- [ ] Testimonials carousel auto-plays
- [ ] FAQ accordion expands/collapses
- [ ] Footer displays correctly
- [ ] All CTAs are clickable

**Dashboard:**
- [ ] Stats cards display correct data
- [ ] Charts render correctly in both themes
- [ ] Sidebar navigation works
- [ ] Quick actions are functional
- [ ] Data loads without errors

**Admin:**
- [ ] System health displays real-time status
- [ ] Recent activity feed updates
- [ ] Quick actions navigate correctly
- [ ] All stats show accurate data

### 8.4 Responsive Testing

- [ ] Mobile (320px - 767px)
- [ ] Tablet (768px - 1023px)
- [ ] Desktop (1024px - 1439px)
- [ ] Large Desktop (1440px+)
- [ ] Orientation changes (mobile/tablet)

### 8.5 Browser Testing

- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile Safari (iOS)
- [ ] Chrome Mobile (Android)

### 8.6 Accessibility Testing

- [ ] Keyboard navigation works
- [ ] Focus states are visible
- [ ] Screen reader compatibility
- [ ] Color contrast meets WCAG AA
- [ ] `prefers-reduced-motion` is respected
- [ ] ARIA labels are present
- [ ] Skip links work

### 8.7 Performance Testing

- [ ] Lighthouse score > 90
- [ ] First Contentful Paint < 1.5s
- [ ] Time to Interactive < 3.5s
- [ ] No layout shifts (CLS < 0.1)
- [ ] Animations run at 60fps
- [ ] No memory leaks

---

## 9. Implementation Timeline

### Phase 1: Foundation (Days 1-3)

| Task | Estimated Time | Priority |
|------|---------------|----------|
| Create useTheme hook | 15 min | High |
| Create ThemeProvider | 15 min | High |
| Create ThemeToggle component | 30 min | High |
| Update globals.css with theme variables | 20 min | High |
| Update root layout with ThemeProvider | 10 min | High |
| Test theme switching | 30 min | High |
| **Subtotal** | **~2 hours** | |

### Phase 2: Top Bar & Navigation (Days 4-6)

| Task | Estimated Time | Priority |
|------|---------------|----------|
| Create TopBar component | 45 min | High |
| Create UserMenu dropdown | 30 min | High |
| Create Notifications dropdown | 30 min | Medium |
| Integrate TopBar in dashboard layout | 30 min | High |
| Integrate TopBar in admin layout | 30 min | High |
| Add theme toggle to login/register | 15 min | Medium |
| Test all navigation components | 1 hour | High |
| **Subtotal** | **~3.5 hours** | |

### Phase 3: Dashboard Enhancements (Days 7-10)

| Task | Estimated Time | Priority |
|------|---------------|----------|
| Update dashboard stat cards | 2 hours | High |
| Add trend indicators | 1 hour | Medium |
| Improve card hover effects | 1 hour | Medium |
| Add loading skeletons | 2 hours | Medium |
| Test all dashboard pages | 2 hours | High |
| **Subtotal** | **~8 hours** | |

### Phase 4: Admin Dashboard (Days 11-14)

| Task | Estimated Time | Priority |
|------|---------------|----------|
| Create QuickStats component | 1.5 hours | High |
| Create SystemHealth component | 2 hours | High |
| Create RecentActivity component | 1.5 hours | Medium |
| Create QuickActions component | 1.5 hours | Medium |
| Update admin page layout | 1 hour | High |
| Test admin dashboard | 1.5 hours | High |
| **Subtotal** | **~9 hours** | |

### Phase 5: Landing Page (Days 15-19)

| Task | Estimated Time | Priority |
|------|---------------|----------|
| Add particle background | 3 hours | High |
| Enhance hero section | 2 hours | High |
| Create testimonial carousel | 2.5 hours | Medium |
| Create FAQ accordion | 1.5 hours | Medium |
| Create enhanced footer | 2 hours | Medium |
| Test landing page | 2 hours | High |
| **Subtotal** | **~13 hours** | |

### Phase 6: Testing & Polish (Days 20-22)

| Task | Estimated Time | Priority |
|------|---------------|----------|
| Cross-browser testing | 4 hours | High |
| Responsive testing | 3 hours | High |
| Accessibility audit | 3 hours | High |
| Performance optimization | 3 hours | High |
| Bug fixes | 4 hours | High |
| **Subtotal** | **~17 hours** | |

---

## Summary

| Phase | Estimated Time |
|-------|---------------|
| Phase 1: Foundation | 2 hours |
| Phase 2: Top Bar & Navigation | 3.5 hours |
| Phase 3: Dashboard Enhancements | 8 hours |
| Phase 4: Admin Dashboard | 9 hours |
| Phase 5: Landing Page | 13 hours |
| Phase 6: Testing & Polish | 17 hours |
| **Total** | **~52.5 hours** |

**Recommended Timeline:** 10-12 working days (assuming 4-5 hours/day)

---

## Next Steps

1. **Review this plan** with the team
2. **Set up development environment** with necessary dependencies
3. **Create feature branches** for each phase
4. **Start with Phase 1** (Theme System)
5. **Conduct daily reviews** to ensure quality
6. **Deploy to staging** after Phase 4
7. **Full QA testing** before production deployment

---

## Dependencies to Install

```bash
# Particle animation (optional, for landing page)
npm install react-tsparticles tsparticles

# Or use custom canvas implementation (no dependencies)

# Already installed:
# - framer-motion (animations)
# - lucide-react (icons)
# - next (framework)
# - tailwindcss (styling)
```

---

## Notes

- All animations should respect `prefers-reduced-motion`
- Ensure all new components are fully typed with TypeScript
- Follow existing code style and conventions
- Add comments for complex logic
- Update documentation as needed

---

**Document Version:** 1.0  
**Last Updated:** March 9, 2026  
**Author:** Senior UI/UX Designer
