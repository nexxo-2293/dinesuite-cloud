'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User, Phone, ArrowRight, Loader2, CheckCircle, Sparkles, Shield, Building2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ThemeToggle } from '../components/ThemeToggle';

export default function RegisterPage() {
  const [registrationLoading, setRegistrationLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
  const router = useRouter();

  // New OTP state
  const [emailVerified, setEmailVerified] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpLoading, setOtpLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phoneNumber: ''
  });

  const handleSendOtp = async () => {
    if (!formData.email) {
      setOtpError("Please enter your email address.");
      return;
    }
    setOtpLoading(true);
    setOtpError(null);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email }),
      });
      const data = await res.json();
      if (res.ok) {
        setOtpSent(true);
        setStep(2);
      } else {
        setOtpError(data.error || "Failed to send OTP.");
      }
    } catch (error) {
      setOtpError("Server error. Could not send OTP.");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) {
      setOtpError("Please enter the OTP.");
      return;
    }
    setOtpLoading(true);
    setOtpError(null);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, otp }),
      });
      const data = await res.json();
      if (res.ok) {
        setEmailVerified(true);
        setStep(3);
      } else {
        setOtpError(data.error || "Invalid or expired OTP.");
      }
    } catch (error) {
      setOtpError("Server error. Could not verify OTP.");
    } finally {
      setOtpLoading(false);
    }
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailVerified) {
      alert("Please verify your email before registering.");
      return;
    }
    setRegistrationLoading(true);

    try {
      // Connect to your Backend
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (res.ok) {
        setShowSuccess(true);
        setTimeout(() => {
          router.push('/login');
        }, 2000);
      } else {
        alert(data.error || "Registration failed");
      }
    } catch (error) {
      alert("Server error. Is the backend running?");
    } finally {
      setRegistrationLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants: any = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
    },
  };

  const steps = [
    { number: 1, label: 'Verify Email', icon: Mail },
    { number: 2, label: 'Personal Info', icon: User },
    { number: 3, label: 'Security', icon: Shield },
  ];

  return (
    <div className="min-h-screen w-full flex bg-background">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f12_1px,transparent_1px)] bg-[size:14px_24px]" />

        {/* Floating Orbs */}
        <motion.div
          animate={{
            y: [0, -40, 0],
            x: [0, 20, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"
        />

        <motion.div
          animate={{
            y: [0, 40, 0],
            x: [0, -30, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "linear",
            delay: 1,
          }}
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl"
        />
      </div>

      {/* LEFT SIDE: Visual Branding */}
      <div className="hidden lg:flex w-1/2 relative overflow-hidden items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/30 via-black to-purple-900/30" />

        {/* Animated Elements */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          className="absolute -top-40 -left-40 w-80 h-80 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full"
        />

        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 50, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-40 -right-40 w-80 h-80 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-full"
        />

        <div className="relative z-10 p-12 text-foreground max-w-lg">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex items-center gap-3 mb-8"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center"
            >
              <Building2 className="w-6 h-6" />
            </motion.div>
            <span className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              dinesuite
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl font-bold mb-6 tracking-tight"
          >
            Join the Future of
            <span className="block bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Hospitality.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-xl text-muted-foreground mb-10"
          >
            Create your account to start managing hotels, staff, and revenue in real-time.
          </motion.p>

          {/* Features List */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            {[
              { icon: Sparkles, text: 'Real-time dashboard analytics' },
              { icon: Shield, text: 'Enterprise-grade security' },
              { icon: Building2, text: 'Multi-property management' },
            ].map((feature, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                className="flex items-center gap-3 text-muted-foreground"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                  <feature.icon className="w-4 h-4 text-blue-400" />
                </div>
                <span>{feature.text}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* RIGHT SIDE: Register Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8 overflow-y-auto">
        {/* Theme Toggle - Top Right */}
        <div className="absolute top-4 right-4 z-50">
          <ThemeToggle variant="default" />
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-lg"
        >
          {/* Success Animation */}
          <AnimatePresence>
            {showSuccess && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="mb-8 p-6 rounded-2xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20 backdrop-blur-sm"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 10 }}
                  className="w-16 h-16 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 flex items-center justify-center mx-auto mb-4"
                >
                  <CheckCircle className="w-8 h-8 text-foreground" />
                </motion.div>
                <h3 className="text-2xl font-bold text-center text-foreground mb-2">
                  Registration Successful!
                </h3>
                <p className="text-center text-muted-foreground">
                  Redirecting to login page...
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Registration Card */}
          <div className="relative">
            {/* Glow Effect */}
            <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-3xl blur opacity-30 group-hover:opacity-50 transition duration-300" />

            <div className="relative bg-background/80 backdrop-blur-xl p-8 rounded-3xl border border-border shadow-2xl">
              {/* Progress Steps */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
              >
                <div className="flex items-center justify-between mb-4">
                  {steps.map((s) => (
                    <div key={s.number} className="flex flex-col items-center">
                      <motion.div
                        animate={{
                          scale: step >= s.number ? 1.1 : 1,
                          backgroundColor: step >= s.number
                            ? 'rgb(59, 130, 246)'
                            : 'rgb(30, 41, 59)'
                        }}
                        className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 border ${step >= s.number
                          ? 'border-blue-500'
                          : 'border-input'
                          }`}
                      >
                        <s.icon className={`w-5 h-5 ${step >= s.number ? 'text-foreground' : 'text-muted-foreground'
                          }`} />
                      </motion.div>
                      <span className={`text-sm ${step >= s.number ? 'text-blue-400' : 'text-muted-foreground'
                        }`}>
                        {s.label}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Progress Bar */}
                <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: '0%' }}
                    animate={{ width: `${((step - 1) / (steps.length - 1)) * 100}%` }}
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                  />
                </div>
              </motion.div>

              <div className="mb-8">
                <motion.h2
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-3xl font-bold text-foreground mb-2"
                >
                  Create Your Account
                </motion.h2>
                <p className="text-muted-foreground">
                  Join thousands of hoteliers managing with Dine Suite
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  className="space-y-6"
                >
                  {/* Email */}
                  <motion.div variants={itemVariants} className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Email Address</label>
                    <div className="relative group">
                      <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg blur opacity-0 group-focus-within:opacity-30 transition duration-300" />
                      <div className="relative flex items-center">
                        <div className="absolute left-4 w-10 h-10 rounded-lg bg-gradient-to-r from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                          <Mail className="h-5 w-5 text-blue-400" />
                        </div>
                        <input
                          type="email"
                          placeholder="owner@hotel.com"
                          className="w-full pl-16 pr-32 py-3.5 rounded-lg border border-input bg-input text-foreground text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          required
                          disabled={otpSent}
                        />
                        {!emailVerified && (
                          <button
                            type="button"
                            onClick={handleSendOtp}
                            disabled={otpLoading || otpSent}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-sm bg-blue-600 hover:bg-blue-700 text-foreground font-bold py-2 px-4 rounded-md disabled:bg-slate-700"
                          >
                            {otpLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : (otpSent ? 'Sent' : 'Send OTP')}
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>

                  <AnimatePresence>
                    {otpSent && !emailVerified && (
                      <motion.div variants={itemVariants} className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground">Verification Code</label>
                        <div className="relative group">
                          <div className="relative flex items-center">
                            <input
                              type="text"
                              placeholder="123456"
                              className="w-full pl-4 pr-32 py-3.5 rounded-lg border border-input bg-input text-foreground text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
                              value={otp}
                              onChange={(e) => setOtp(e.target.value)}
                            />
                            <button
                              type="button"
                              onClick={handleVerifyOtp}
                              disabled={otpLoading}
                              className="absolute right-2 top-1/2 -translate-y-1/2 text-sm bg-green-600 hover:bg-green-700 text-foreground font-bold py-2 px-4 rounded-md disabled:bg-slate-700"
                            >
                              {otpLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify'}
                            </button>
                          </div>
                        </div>
                        {otpError && <p className="text-red-500 text-sm mt-1">{otpError}</p>}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Full Name */}
                  <motion.div variants={itemVariants} className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Full Name</label>
                    <div className="relative group">
                      <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg blur opacity-0 group-focus-within:opacity-30 transition duration-300" />
                      <div className="relative flex items-center">
                        <div className="absolute left-4 w-10 h-10 rounded-lg bg-gradient-to-r from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                          <User className="h-5 w-5 text-blue-400" />
                        </div>
                        <input
                          type="text"
                          placeholder="John Doe"
                          className="w-full pl-16 pr-4 py-3.5 rounded-lg border border-input bg-input text-foreground text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
                          onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                          required
                          disabled={!emailVerified}
                        />
                      </div>
                    </div>
                  </motion.div>
                  {/* Fields disabled until email is verified */}
                  <fieldset disabled={!emailVerified} className="space-y-6 disabled:opacity-60">
                    {/* Phone */}
                    <motion.div variants={itemVariants} className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground">Phone Number</label>
                      <div className="relative group">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg blur opacity-0 group-focus-within:opacity-30 transition duration-300" />
                        <div className="relative flex items-center">
                          <div className="absolute left-4 w-10 h-10 rounded-lg bg-gradient-to-r from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                            <Phone className="h-5 w-5 text-blue-400" />
                          </div>
                          <input
                            type="tel"
                            placeholder="+91 98765 43210"
                            className="w-full pl-16 pr-4 py-3.5 rounded-lg border border-input bg-input text-foreground text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
                            onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                          />
                        </div>
                      </div>
                    </motion.div>

                    {/* Password */}
                    <motion.div variants={itemVariants} className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground">Password</label>
                      <div className="relative group">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg blur opacity-0 group-focus-within:opacity-30 transition duration-300" />
                        <div className="relative flex items-center">
                          <div className="absolute left-4 w-10 h-10 rounded-lg bg-gradient-to-r from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                            <Lock className="h-5 w-5 text-blue-400" />
                          </div>
                          <input
                            type="password"
                            placeholder="••••••••"
                            className="w-full pl-16 pr-4 py-3.5 rounded-lg border border-input bg-input text-foreground text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-transparent transition-all"
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required
                          />
                        </div>
                      </div>
                    </motion.div>

                    {/* Terms & Privacy */}
                    <motion.div variants={itemVariants} className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        id="terms"
                        className="mt-1 w-4 h-4 rounded border-input bg-slate-900 text-blue-500 focus:ring-blue-500 focus:ring-offset-slate-900"
                        required
                      />
                      <label htmlFor="terms" className="text-sm text-muted-foreground">
                        I agree to the{' '}
                        <a href="#" className="text-blue-400 hover:text-blue-300 transition-colors">
                          Terms of Service
                        </a>{' '}
                        and{' '}
                        <a href="#" className="text-blue-400 hover:text-blue-300 transition-colors">
                          Privacy Policy
                        </a>
                      </label>
                    </motion.div>

                    {/* Submit Button */}
                    <motion.button
                      variants={itemVariants}
                      type="submit"
                      disabled={registrationLoading || !emailVerified}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="group relative w-full py-4 px-6 rounded-xl bg-gradient-to-r from-blue-500 to-purple-500 text-foreground font-semibold overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="relative z-10 flex items-center justify-center gap-3">
                        {registrationLoading ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Creating Account...
                          </>
                        ) : (
                          <>
                            Create Account
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                          </>
                        )}
                      </span>
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600"
                        initial={{ x: "-100%" }}
                        whileHover={{ x: "100%" }}
                        transition={{ duration: 0.6 }}
                      />
                    </motion.button>
                  </fieldset>
                </motion.div>
              </form>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="mt-8 pt-6 border-t border-border text-center"
              >
                <p className="text-muted-foreground">
                  Already have an account?{' '}
                  <Link
                    href="/login"
                    className="text-blue-400 font-semibold hover:text-blue-300 transition-colors inline-flex items-center gap-1 group"
                  >
                    Sign in here
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </p>
              </motion.div>

              {/* Security Note */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="mt-6 p-4 rounded-lg bg-input text-foreground border border-border"
              >
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Your data is protected with bank-level encryption and GDPR compliance.
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}