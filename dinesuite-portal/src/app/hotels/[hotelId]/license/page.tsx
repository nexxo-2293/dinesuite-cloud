'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { fetchWithAuth } from '@/lib/api';
import {
  ShieldCheck,
  Download,
  Calendar,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  Zap,
  Sparkles,
  Crown,
  Gem,
  Clock,
  Shield
} from 'lucide-react';
import { motion } from 'framer-motion';
import { AnimatePresence } from 'framer-motion';

interface Plan {
  id: string;
  name: string;
  price: number;
  duration: number;
  description?: string;
}

const GST_RATE = 0.18;

export default function LicensePage() {
  const params = useParams();
  const hotelId = params.hotelId as string;

  const [hotel, setHotel] = useState<any>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [gstDetails, setGstDetails] = useState({
    wantsGstInvoice: false,
    billingAddress: '',
    gstNumber: ''
  });

  useEffect(() => {
    // 1. Load Razorpay Script
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);

    // 2. Load Data
    Promise.all([loadHotel(), loadPlans()]).finally(() => setLoading(false));
  }, []);

  async function loadHotel() {
    const res = await fetchWithAuth('/api/hotel/mine');
    if (res.ok) {
      const hotels = await res.json();
      const current = hotels.find((h: any) => h.id === hotelId);
      setHotel(current);
    }
  }

  async function loadPlans() {
    const res = await fetchWithAuth('/api/billing/plans');
    if (res.ok) setPlans(await res.json());
  }

  async function handleBuyLicense(plan: Plan) {
    setProcessing(true);

    let userEmail = "";
    let userPhone = "";
    try {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const u = JSON.parse(userStr);
        userEmail = u.email;
        userPhone = u.phoneNumber;
      }
    } catch (e) { console.error("Could not parse user"); }

    const finalEmail = userEmail || hotel.email || "support@dinesuite.com";
    const finalPhone = userPhone || hotel.phone || "9999999999";

    try {
      const orderPayload = {
        hotelId,
        planId: plan.id,
        ...gstDetails
      };

      const orderRes = await fetchWithAuth('/api/billing/create-order', {
        method: 'POST',
        body: JSON.stringify(orderPayload)
      });

      if (!orderRes.ok) {
        const errData = await orderRes.json();
        throw new Error(errData.error || "Order creation failed on server");
      }

      const order = await orderRes.json();

      const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      if (!keyId) {
        alert("Configuration Error: NEXT_PUBLIC_RAZORPAY_KEY_ID is missing in frontend .env.local");
        setProcessing(false);
        return;
      }

      const options = {
        key: keyId,
        amount: order.amount,
        currency: order.currency,
        name: "Dine Suite POS",
        description: `License: ${plan.name}`,
        order_id: order.id,
        prefill: {
          name: hotel.name,
          email: finalEmail,
          contact: finalPhone
        },
        handler: async function (response: any) {
          await verifyPayment(response.razorpay_order_id, response.razorpay_payment_id, response.razorpay_signature);
        },
        theme: { color: "#2563EB" },
        modal: {
          ondismiss: function () {
            setProcessing(false);
          }
        }
      };

      const rzp1 = new (window as any).Razorpay(options);

      rzp1.on('payment.failed', function (response: any) {
        alert(`Payment Failed: ${response.error.description} - ${response.error.reason}`);
        setProcessing(false);
      });

      rzp1.open();

    } catch (err: any) {
      alert(err.message || "Payment initialization failed.");
      console.error(err);
      setProcessing(false);
    }
  }

  async function verifyPayment(orderId: string, paymentId: string, signature: string) {
    try {
      const res = await fetchWithAuth('/api/billing/verify', {
        method: 'POST',
        body: JSON.stringify({
          hotelId,
          razorpayOrderId: orderId,
          razorpayPaymentId: paymentId,
          razorpaySignature: signature
        })
      });

      const data = await res.json();
      if (res.ok) {
        alert("Payment Successful! License file will download now.");
        downloadFile(data.licenseFile, `synrova_${hotel.hotelIdCode}.lic`);
        loadHotel();
      } else {
        alert("Payment Verification Failed on Server.");
      }
    } catch (e) {
      alert("Network error during verification.");
    } finally {
      setProcessing(false);
    }
  }

  function downloadFile(contentBase64: string, fileName: string) {
    const link = document.createElement("a");
    link.href = `data:text/plain;base64,${contentBase64}`;
    link.download = fileName;
    link.click();
  }

  async function handleManualDownload() {
    const res = await fetchWithAuth(
      `/api/billing/license/download/${hotelId}`
    );

    if (!res.ok) {
      const err = await res.json();
      alert(err.error || 'Download failed');
      return;
    }

    const blob = await res.blob();

    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hotel_license.lic';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  }

  if (loading || !hotel) {
    return (
      <div className="flex h-screen items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="relative"
        >
          <div className="w-16 h-16 rounded-full border-4 border-transparent bg-gradient-to-r from-blue-500 to-purple-500 animate-spin [mask:linear-gradient(#fff,#fff)_content-box,linear-gradient(#fff,#fff)] [mask-composite:exclude]" />
          <Sparkles className="w-6 h-6 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-slate-900 dark:text-white" />
        </motion.div>
      </div>
    );
  }

  const isExpired = !hotel.licenseExpiry || new Date(hotel.licenseExpiry) < new Date();
  const daysLeft = hotel.licenseExpiry ? Math.ceil((new Date(hotel.licenseExpiry).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : 0;

  return (
    <div className="p-8 max-w-6xl mx-auto relative">
      {/* Floating Background Elements */}
      <motion.div
        animate={{ y: [0, -30, 0] }}
        transition={{ duration: 8, repeat: Infinity }}
        className="absolute top-10 right-10 w-40 h-40 bg-blue-500/5 rounded-full blur-3xl"
      />
      <motion.div
        animate={{ y: [0, 40, 0] }}
        transition={{ duration: 10, repeat: Infinity, delay: 1 }}
        className="absolute bottom-10 left-10 w-60 h-60 bg-purple-500/5 rounded-full blur-3xl"
      />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10 backdrop-blur-sm bg-white/30 dark:bg-black/30 rounded-2xl p-8 border border-slate-200 dark:border-slate-800/50"
      >
        <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
          License & Billing
        </h1>
        <p className="text-slate-500 dark:text-slate-400">Manage your subscription and billing details</p>
      </motion.div>

      {/* STATUS CARD */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className={`relative group mb-12`}
      >
        {/* Gradient Border */}
        <div className={`absolute -inset-0.5 rounded-3xl blur opacity-0 group-hover:opacity-30 transition duration-300 ${isExpired ? 'bg-gradient-to-r from-red-500 to-orange-500' : 'bg-gradient-to-r from-emerald-500 to-cyan-500'
          }`} />

        <div className={`relative backdrop-blur-sm p-8 rounded-3xl border ${isExpired ? 'bg-gradient-to-br from-red-900/20 to-red-950/30 border-red-800/50' : 'bg-gradient-to-br from-emerald-900/20 to-cyan-950/30 border-emerald-800/50'
          }`}>
          <div className="flex flex-col lg:flex-row justify-between items-center gap-8">
            <div className="flex-1">
              <h2 className={`text-2xl font-bold flex items-center gap-3 mb-4 ${isExpired ? 'text-red-400' : 'text-emerald-400'
                }`}>
                {isExpired ? (
                  <>
                    <AlertTriangle className="w-7 h-7" />
                    License Expired
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-7 h-7" />
                    Active License
                  </>
                )}
              </h2>
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-slate-900 dark:text-white">
                  <Calendar className="w-5 h-5 text-slate-500 dark:text-slate-400" />
                  <span className="text-lg">
                    {hotel.licenseExpiry
                      ? `Valid until ${new Date(hotel.licenseExpiry).toLocaleDateString('en-IN', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}`
                      : 'No active plan found.'
                    }
                  </span>
                </div>
                {!isExpired && (
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-cyan-500" />
                    <div>
                      <p className="text-2xl font-bold text-cyan-400">{daysLeft}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">days remaining</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {!isExpired && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleManualDownload}
                className="flex items-center gap-3 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 backdrop-blur-sm px-6 py-4 rounded-xl font-bold hover:from-blue-500/30 hover:to-cyan-500/30 text-white border border-slate-200 dark:border-slate-800 hover:border-blue-500/50 transition-all duration-300 group"
              >
                <Download className="w-5 h-5" />
                <span className="relative">
                  Download License File
                  <span className="absolute -bottom-1 left-0 w-0 group-hover:w-full h-0.5 bg-gradient-to-r from-blue-500 to-cyan-500 transition-all duration-300" />
                </span>
              </motion.button>
            )}
          </div>

          {/* Progress Bar */}
          {!isExpired && daysLeft > 0 && (
            <div className="mt-8">
              <div className="flex justify-between text-sm text-slate-500 dark:text-slate-400 mb-2">
                <span>License Status</span>
                <span>{daysLeft} days left</span>
              </div>
              <div className="h-2 bg-slate-100 dark:bg-slate-800/50 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(daysLeft / 30) * 100}%` }}
                  transition={{ duration: 1.5, delay: 0.3 }}
                  className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-full"
                />
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* PLANS SECTION */}
      <div>
        <div className="flex items-center gap-3 mb-8">
          <Crown className="w-7 h-7 text-yellow-500" />
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Available Plans</h3>
        </div>

        {plans.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-12 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-center text-slate-500 dark:text-slate-400 bg-white/30 dark:bg-black/30 backdrop-blur-sm"
          >
            <Gem className="w-12 h-12 mx-auto mb-4 text-slate-600" />
            <p className="text-lg">No plans available at the moment</p>
            <p className="text-sm mt-2">Please check back later</p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {plans.map((plan, index) => {
              const gst = plan.price * GST_RATE;
              const finalPrice = plan.price + gst;

              return (
                <motion.div
                  key={plan.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -5 }}
                  className="relative group"
                >
                  {/* Gradient Border */}
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 via-purple-500 to-cyan-500 rounded-3xl blur opacity-0 group-hover:opacity-30 transition duration-500" />

                  <div className="relative bg-white/50 dark:bg-black/50 backdrop-blur-sm rounded-3xl border border-slate-200 dark:border-slate-800 p-8 flex flex-col h-full group-hover:border-slate-300 dark:border-slate-700/50 transition-all duration-300">
                    <div className="mb-6">
                      <h4 className="text-xl font-bold text-slate-900 dark:text-white">{plan.name}</h4>
                    </div>

                    <div className="mb-6">
                      <div className="flex items-baseline gap-2">
                        <span className="text-4xl font-extrabold text-slate-900 dark:text-white">
                          ₹{plan.price}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">/ {plan.duration} days</span>
                      </div>
                      <p className="text-sm text-slate-500 mt-2">
                        + ₹{gst.toFixed(2)} (18% GST) =
                        <span className="font-bold text-slate-600 dark:text-slate-300"> ₹{finalPrice.toFixed(2)} Total</span>
                      </p>
                    </div>

                    <ul className="space-y-4 mb-8 flex-1">
                      <li className="flex items-center gap-3 text-sm"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Unlimited Offline Access</li>
                      <li className="flex items-center gap-3 text-sm"><Shield className="w-4 h-4 text-blue-400" /> Cloud Sync & Backup</li>
                      <li className="flex items-center gap-3 text-sm"><Sparkles className="w-4 h-4 text-purple-400" /> Priority Support</li>
                    </ul>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleBuyLicense(plan)}
                      disabled={processing}
                      className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white py-3 rounded-xl font-bold hover:shadow-lg hover:shadow-blue-500/25 disabled:opacity-50 transition-all"
                    >
                      {processing ? "Processing..." : "Choose Plan"}
                    </motion.button>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}

        {/* GST Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 p-6 bg-white dark:bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800"
        >
          <div className="flex items-start gap-4">
            <input
              type="checkbox"
              id="gst-checkbox"
              className="mt-1 h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              checked={gstDetails.wantsGstInvoice}
              onChange={(e) => setGstDetails({ ...gstDetails, wantsGstInvoice: e.target.checked })}
            />
            <div>
              <label htmlFor="gst-checkbox" className="text-lg font-bold text-slate-900 dark:text-white">I want a GST Invoice</label>
              <p className="text-slate-500 dark:text-slate-400 text-sm">Select this to enter your details for a tax invoice.</p>
            </div>
          </div>

          <AnimatePresence>
            {gstDetails.wantsGstInvoice && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 space-y-4"
              >
                <div>
                  <label className="text-sm font-medium text-slate-600 dark:text-slate-300">GST Number</label>
                  <input
                    type="text"
                    placeholder="e.g. 29ABCDE1234F1Z5"
                    className="w-full mt-1 p-2 rounded-md bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                    value={gstDetails.gstNumber}
                    onChange={(e) => setGstDetails({ ...gstDetails, gstNumber: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-600 dark:text-slate-300">Billing Address</label>
                  <textarea
                    placeholder="Enter your full billing address"
                    className="w-full mt-1 p-2 rounded-md bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                    rows={3}
                    value={gstDetails.billingAddress}
                    onChange={(e) => setGstDetails({ ...gstDetails, billingAddress: e.target.value })}
                  />
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </motion.div>

        {/* Information Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 p-6 bg-white dark:bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-200 dark:border-slate-800"
        >
          <div className="flex items-start gap-4">
            <div className="p-3 bg-blue-500/20 rounded-xl">
              <ShieldCheck className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-white mb-2">Secure Payments</h4>
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                All payments are processed securely through Razorpay. Your billing information is encrypted
                and never stored on our servers. For any issues, please check your Razorpay Dashboard configuration or contact support@dinesuite.com.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}