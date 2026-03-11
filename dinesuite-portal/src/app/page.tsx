'use client';

import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { ArrowRight, Zap, BarChart3, Users, Clock, Smartphone, Shield, Star, CheckCircle, TrendingUp, Menu, X, ChevronRight, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ThemeToggle } from './components/ThemeToggle';

export default function Home() {
  // Scroll-based animations
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1000], [0, -100]);
  const opacity = useTransform(scrollY, [0, 300], [1, 0]);
  const scale = useTransform(scrollY, [0, 300], [1, 0.8]);

  // Mobile menu state
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  // Typing animation state
  const [textIndex, setTextIndex] = useState(0);
  const texts = ["like a Pro", "with Confidence", "at Scale"];

  useEffect(() => {
    setIsVisible(true);

    // Typing animation interval
    const interval = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % texts.length);
    }, 2000);

    return () => clearInterval(interval);
  }, [texts.length]);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants: any = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: [0.22, 1, 0.36, 1]
      },
    },
  };

  const floatVariants: any = {
    animate: {
      y: [0, -10, 0],
      transition: {
        duration: 3,
        repeat: Infinity,
        ease: "easeInOut"
      }
    }
  };

  const features = [
    {
      icon: Zap,
      title: 'Lightning Fast',
      description: 'Real-time order processing with zero latency',
      color: 'from-blue-500 to-cyan-500',
      delay: 0,
    },
    {
      icon: BarChart3,
      title: 'Smart Analytics',
      description: 'Comprehensive insights into your business performance',
      color: 'from-blue-600 to-purple-500',
      delay: 0.1,
    },
    {
      icon: Users,
      title: 'Team Management',
      description: 'Effortless staff & role management with granular permissions',
      color: 'from-blue-700 to-indigo-500',
      delay: 0.2,
    },
    {
      icon: Clock,
      title: 'Shift Tracking',
      description: 'Automated cash drawer management and shift analytics',
      color: 'from-cyan-500 to-blue-500',
      delay: 0.3,
    },
    {
      icon: Smartphone,
      title: 'Mobile Ready',
      description: 'Works seamlessly across all your devices',
      color: 'from-purple-500 to-blue-500',
      delay: 0.4,
    },
    {
      icon: Shield,
      title: 'Enterprise Security',
      description: 'Bank-level encryption and compliance standards',
      color: 'from-indigo-500 to-blue-500',
      delay: 0.5,
    },
  ];

  return (
    <div className="min-h-screen w-full bg-transparent overflow-hidden">
      {/* Sticky Navigation */}
      <motion.nav
        style={{ opacity, scale }}
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-white/80 dark:bg-black/80 border-b border-blue-100 dark:border-blue-900/30"
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
            />
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              dinesuite
            </span>
          </motion.div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {['Features', 'Pricing', 'Customers', 'Resources'].map((item) => (
              <motion.a
                key={item}
                href={`#${item.toLowerCase()}`}
                whileHover={{ scale: 1.05, color: '#3B82F6' }}
                className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium"
              >
                {item}
              </motion.a>
            ))}
            <ThemeToggle variant="compact" />
            <Link href="/login">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all"
              >
                Sign In
              </motion.button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </motion.button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-blue-100 dark:border-blue-900/30"
            >
              <div className="px-6 py-4 space-y-4">
                {['Features', 'Pricing', 'Customers', 'Resources'].map((item) => (
                  <a
                    key={item}
                    href={`#${item.toLowerCase()}`}
                    className="block text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-medium py-2"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item}
                  </a>
                ))}
                <Link href="/login" onClick={() => setIsMenuOpen(false)}>
                  <button className="w-full px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-medium">
                    Sign In
                  </button>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* Floating Dashboard Preview */}
      <motion.div
        style={{ y }}
        className="fixed top-1/4 right-10 z-0 opacity-20 pointer-events-none hidden lg:block"
      >
        <motion.div
          variants={floatVariants}
          animate="animate"
          className="w-80 h-60 bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl border border-blue-500/30 shadow-2xl p-4 backdrop-blur-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex space-x-2">
              <motion.div
                animate={{ opacity: [1, 0.5, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-3 h-3 bg-red-500 rounded-full"
              />
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
                className="w-3 h-3 bg-yellow-500 rounded-full"
              />
              <motion.div
                animate={{ opacity: [1, 0.5, 1] }}
                transition={{ duration: 2, repeat: Infinity, delay: 0.6 }}
                className="w-3 h-3 bg-green-500 rounded-full"
              />
            </div>
            <div className="text-white text-sm font-medium">Live Dashboard</div>
          </div>
          <div className="space-y-3">
            <motion.div
              animate={{ width: ['100%', '80%', '100%'] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="h-4 bg-slate-700 rounded"
            />
            <motion.div
              animate={{ width: ['75%', '90%', '75%'] }}
              transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
              className="h-4 bg-slate-700 rounded"
            />
            <div className="flex space-x-2">
              {['bg-blue-500', 'bg-purple-500', 'bg-green-500'].map((color, i) => (
                <motion.div
                  key={i}
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
                  className={`h-8 w-8 ${color} rounded`}
                />
              ))}
            </div>
            <motion.div
              animate={{ height: ['80px', '60px', '80px'] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="bg-slate-700 rounded"
            />
          </div>
        </motion.div>
      </motion.div>

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-20">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isVisible ? "visible" : "hidden"}
          className="text-center"
        >
          {/* Animated Badge */}
          <motion.div
            variants={itemVariants}
            whileHover={{ scale: 1.05 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-sm font-medium mb-8"
          >
            <Sparkles className="w-4 h-4" />
            <span>Enterprise POS Solution for Modern Hotels</span>
          </motion.div>

          {/* Main Heading with Typing Effect */}
          <motion.h1
            variants={itemVariants}
            className="text-5xl md:text-7xl lg:text-8xl font-bold text-slate-900 dark:text-white mb-6 tracking-tight"
          >
            Manage your Hotel
            <br />
            <div className="h-24 md:h-32 relative">
              <AnimatePresence mode="wait">
                <motion.span
                  key={textIndex}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -20, opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-x"
                >
                  {texts[textIndex]}
                </motion.span>
              </AnimatePresence>
            </div>
          </motion.h1>

          {/* Subheading */}
          <motion.p
            variants={itemVariants}
            className="text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto mb-10 leading-relaxed"
          >
            Connect your floor, kitchen, and accounts in one beautiful, powerful dashboard. Streamline operations, boost revenue, and delight your guests.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row gap-4 justify-center mb-20"
          >
            <Link href="/login">
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(59, 130, 246, 0.3)" }}
                whileTap={{ scale: 0.95 }}
                className="group relative px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl font-medium overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-2">
                  Get Started Free
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600"
                  initial={{ x: "-100%" }}
                  whileHover={{ x: "100%" }}
                  transition={{ duration: 0.6 }}
                />
              </motion.button>
            </Link>

            <a href="#features">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 border border-slate-300 dark:border-slate-700 rounded-xl font-medium text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-900/50 transition-all backdrop-blur-sm"
              >
                <span className="flex items-center gap-2">
                  Watch Demo
                  <ChevronRight className="w-4 h-4" />
                </span>
              </motion.button>
            </a>
          </motion.div>

          {/* Hero Preview */}
          <motion.div
            variants={itemVariants}
            className="relative mx-auto max-w-5xl"
          >
            <div className="absolute -inset-4 bg-gradient-to-r from-blue-500 to-purple-500 rounded-3xl blur-2xl opacity-30 animate-pulse" />
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xl backdrop-blur-sm bg-white/50 dark:bg-black/50">
              <div className="bg-gradient-to-br from-slate-900 to-slate-800 aspect-video flex items-center justify-center p-8">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-purple-600/20 to-blue-600/20" />

                {/* Animated dashboard preview */}
                <div className="relative z-10 w-full max-w-4xl">
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    {[1, 2, 3].map((i) => (
                      <motion.div
                        key={i}
                        animate={{ y: [0, -10, 0] }}
                        transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
                        className="h-32 rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 border border-blue-500/30 p-4"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="h-4 w-20 bg-blue-400/50 rounded" />
                          <div className="h-6 w-6 bg-blue-400/50 rounded" />
                        </div>
                        <div className="h-8 w-24 bg-blue-400/50 rounded mb-2" />
                        <div className="h-3 w-full bg-blue-400/30 rounded" />
                      </motion.div>
                    ))}
                  </div>

                  <div className="h-48 rounded-xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 p-4">
                    <div className="h-4 w-32 bg-blue-400/50 rounded mb-4" />
                    <div className="flex items-end h-32 gap-2">
                      {[40, 60, 80, 60, 40, 70, 90].map((height, i) => (
                        <motion.div
                          key={i}
                          animate={{ height: [`${height}%`, `${height - 20}%`, `${height}%`] }}
                          transition={{ duration: 2, repeat: Infinity, delay: i * 0.1 }}
                          className="flex-1 bg-gradient-to-t from-blue-500 to-purple-500 rounded-t"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating elements */}
            <motion.div
              animate={{ y: [0, -20, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="absolute -top-4 -left-4 w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
            />
            <motion.div
              animate={{ y: [0, 20, 0] }}
              transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
              className="absolute -bottom-4 -right-4 w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-blue-500"
            />
          </motion.div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: "100px" }}
            transition={{ duration: 1 }}
            className="h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mb-6"
          />
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6">
            Everything You Need
          </h2>
          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            A complete suite of tools designed specifically for modern hotel operations
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                variants={itemVariants}
                custom={feature.delay}
                whileHover={{
                  y: -10,
                  boxShadow: "0 20px 40px rgba(59, 130, 246, 0.1)"
                }}
                className="group relative p-8 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 transition-all duration-300 bg-white/50 dark:bg-black/50 backdrop-blur-sm"
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity duration-300" />

                <motion.div
                  whileHover={{ rotate: 5, scale: 1.1 }}
                  className={`relative w-16 h-16 rounded-xl bg-gradient-to-br ${feature.color} p-4 mb-6 shadow-lg`}
                >
                  <Icon className="w-full h-full text-white" />
                </motion.div>

                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
                  {feature.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-400 mb-6">
                  {feature.description}
                </p>

                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: "100%" }}
                  transition={{ duration: 1, delay: feature.delay }}
                  className="h-0.5 bg-gradient-to-r from-blue-500 to-purple-500"
                />
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* How It Works Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-sm font-medium mb-4">
            <Zap className="w-4 h-4" />
            Quick Setup
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6">
            Get Started in Minutes
          </h2>
          <p className="text-xl text-slate-600 dark:text-slate-400">
            Simple onboarding, instant results
          </p>
        </motion.div>

        <div className="relative">
          {/* Connection line */}
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            transition={{ duration: 2 }}
            className="hidden md:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500 transform -translate-y-1/2"
          />

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8"
          >
            {[
              {
                step: '01',
                title: 'Setup Your Hotel',
                description: 'Configure your hotel layout, rooms, and staff in our intuitive dashboard.',
                icon: Users,
                delay: 0,
              },
              {
                step: '02',
                title: 'Connect Everything',
                description: 'Link your POS terminals, kitchen displays, and accounting systems seamlessly.',
                icon: Zap,
                delay: 0.2,
              },
              {
                step: '03',
                title: 'Start Operating',
                description: 'Begin processing orders, managing shifts, and analyzing performance instantly.',
                icon: TrendingUp,
                delay: 0.4,
              },
            ].map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  custom={step.delay}
                  whileHover={{ scale: 1.05 }}
                  className="relative text-center"
                >
                  {/* Step number */}
                  <motion.div
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                    className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-8 text-white font-bold text-2xl shadow-lg shadow-blue-500/25"
                  >
                    {step.step}
                  </motion.div>

                  {/* Card */}
                  <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-black/50 backdrop-blur-sm">
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center mx-auto mb-6 shadow-lg"
                    >
                      <Icon className="w-8 h-8 text-white" />
                    </motion.div>

                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
                      {step.title}
                    </h3>
                    <p className="text-slate-600 dark:text-slate-400">
                      {step.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          {[
            { number: '500+', label: 'Hotels Powered', color: 'from-blue-500 to-cyan-500' },
            { number: '1M+', label: 'Orders Processed Daily', color: 'from-purple-500 to-pink-500' },
            { number: '99.9%', label: 'Uptime SLA', color: 'from-blue-600 to-indigo-500' },
          ].map((stat, index) => (
            <motion.div
              key={index}
              initial={{ scale: 0.8, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, delay: index * 0.2 }}
              viewport={{ once: true }}
              whileHover={{ scale: 1.05 }}
              className="relative p-8 rounded-2xl border border-slate-200 dark:border-slate-800 backdrop-blur-sm overflow-hidden group"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />

              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute -right-8 -top-8 w-32 h-32 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-full"
              />

              <div className="relative">
                <motion.div
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  transition={{ duration: 0.8, delay: index * 0.1 }}
                  className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4"
                >
                  {stat.number}
                </motion.div>
                <p className="text-lg text-slate-600 dark:text-slate-400 font-medium">
                  {stat.label}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Pricing Preview Section */}
      <section id="pricing" className="relative z-10 max-w-7xl mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-6">
            Simple, Transparent Pricing
          </h2>
          <p className="text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Choose the plan that fits your hotel's needs. No hidden fees, no surprises.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          {[
            {
              name: 'Starter',
              price: '$99',
              period: '/month',
              description: 'Perfect for boutique hotels',
              features: ['Up to 50 rooms', 'Basic analytics', 'Email support', 'Mobile app'],
              popular: false,
              color: 'from-blue-400 to-cyan-400',
            },
            {
              name: 'Professional',
              price: '$299',
              period: '/month',
              description: 'For growing hotel chains',
              features: ['Up to 200 rooms', 'Advanced analytics', 'Priority support', 'API access', 'Custom integrations'],
              popular: true,
              color: 'from-blue-500 to-purple-500',
            },
            {
              name: 'Enterprise',
              price: 'Custom',
              period: '',
              description: 'For large hotel groups',
              features: ['Unlimited rooms', 'White-label solution', 'Dedicated support', 'Custom development', 'SLA guarantee'],
              popular: false,
              color: 'from-blue-600 to-indigo-600',
            },
          ].map((plan, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              whileHover={{ y: -10 }}
              className={`relative rounded-2xl overflow-hidden border backdrop-blur-sm ${plan.popular
                ? 'border-blue-400 shadow-2xl shadow-blue-500/20'
                : 'border-slate-200 dark:border-slate-800'
                }`}
            >
              {/* Animated background */}
              <div className={`absolute inset-0 bg-gradient-to-b ${plan.color} opacity-5`} />

              {plan.popular && (
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute -top-4 left-1/2 transform -translate-x-1/2"
                >
                  <span className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-6 py-2 rounded-full text-sm font-medium shadow-lg">
                    Most Popular
                  </span>
                </motion.div>
              )}

              <div className="relative p-8">
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
                    {plan.name}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-400 mb-6">
                    {plan.description}
                  </p>
                  <div className="flex items-baseline justify-center">
                    <span className="text-5xl font-bold text-slate-900 dark:text-white">
                      {plan.price}
                    </span>
                    <span className="text-slate-600 dark:text-slate-400 ml-2 text-xl">
                      {plan.period}
                    </span>
                  </div>
                </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, i) => (
                    <motion.li
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5, delay: i * 0.1 }}
                      className="flex items-center text-slate-600 dark:text-slate-400"
                    >
                      <CheckCircle className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                      {feature}
                    </motion.li>
                  ))}
                </ul>

                <Link href="/register">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`w-full py-4 px-6 rounded-xl font-semibold text-center transition-all ${plan.popular
                      ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:shadow-lg hover:shadow-blue-500/25'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white'
                      }`}
                  >
                    Get Started
                  </motion.button>
                </Link>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Final CTA Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-32">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="relative rounded-3xl overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 animate-gradient-x" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />

          <div className="relative p-12 md:p-20 text-center text-white">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute -top-20 -right-20 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl"
            />

            <motion.h2
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6 }}
              className="text-4xl md:text-6xl font-bold mb-8"
            >
              Ready to Transform Your Hotel?
            </motion.h2>

            <motion.p
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-xl text-blue-100 mb-12 max-w-2xl mx-auto"
            >
              Join hundreds of hotels already using Dine Suite to streamline operations and increase revenue.
            </motion.p>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <Link href="/login">
                <motion.button
                  whileHover={{
                    scale: 1.05,
                    boxShadow: "0 20px 40px rgba(255, 255, 255, 0.2)"
                  }}
                  whileTap={{ scale: 0.95 }}
                  className="group relative px-12 py-4 bg-white text-blue-600 rounded-xl font-bold text-lg overflow-hidden"
                >
                  <span className="relative z-10 flex items-center justify-center gap-3">
                    Start Your Free Trial
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                  </span>
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-blue-100 to-purple-100"
                    initial={{ x: "-100%" }}
                    whileHover={{ x: "100%" }}
                    transition={{ duration: 0.6 }}
                  />
                </motion.button>
              </Link>

              <p className="mt-6 text-blue-200">
                No credit card required • 14-day free trial • Cancel anytime
              </p>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-black/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                />
                <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  dinesuite
                </span>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                Enterprise POS solution for modern hotels
              </p>
            </div>

            {['Product', 'Company', 'Resources', 'Legal'].map((category) => (
              <div key={category}>
                <h4 className="font-semibold text-slate-900 dark:text-white mb-4">
                  {category}
                </h4>
                <ul className="space-y-2">
                  {['Link 1', 'Link 2', 'Link 3'].map((link) => (
                    <li key={link}>
                      <a href="#" className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="pt-8 border-t border-slate-200 dark:border-slate-800 text-center text-slate-600 dark:text-slate-400">
            <p>© {new Date().getFullYear()} Dine Suite. All rights reserved.</p>
            <p className="mt-2 text-sm">Enterprise POS for Modern Hotels</p>
          </div>
        </div>
      </footer>
    </div>
  );
}