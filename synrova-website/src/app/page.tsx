"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, Variants } from "framer-motion";
import {
  ArrowRight,
  Calculator,
  ChefHat,
  Coffee,
  Store,
  Truck,
  Pizza,
  Building2,
  TrendingUp,
  ShieldCheck,
  Zap,
  LineChart,
  Users,
  MessageSquareQuote,
  CheckCircle2,
} from "lucide-react";

export default function Home() {
  const fadeUpVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.8, ease: "easeOut" },
    }),
  } as Variants;

  const [formData, setFormData] = useState({ name: "", brand: "", phone: "", email: "", city: "" });
  const [formState, setFormState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone) {
      setErrorMsg("Please fill in Name, Email, and Phone.");
      setFormState("error");
      return;
    }
    setFormState("loading");
    setErrorMsg("");
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        setFormState("success");
        setFormData({ name: "", brand: "", phone: "", email: "", city: "" });
      } else {
        setErrorMsg(data.error || "Something went wrong.");
        setFormState("error");
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
      setFormState("error");
    }
  };

  return (
    <div className="flex flex-col min-h-screen pt-20 overflow-hidden font-sans">
      
      {/* 1. Hero Section - Value Proposition directly inspired by enterprise SaaS */}
      <section className="relative w-full min-h-[90vh] flex flex-col items-center justify-center p-6 lg:p-12 overflow-hidden bg-background">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/10 blur-[150px] rounded-full mix-blend-screen pointer-events-none" />
        
        <div className="relative z-10 w-full max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial="hidden"
            animate="visible"
            className="flex flex-col items-start text-left"
          >
            <motion.div custom={0} variants={fadeUpVariants} className="inline-flex items-center gap-2 px-3 py-1 mb-8 rounded-full bg-muted border border-border text-sm font-semibold text-primary">
              <span className="flex h-2 w-2 rounded-full bg-secondary animate-pulse" />
              All-In-One Restaurant Management Platform
            </motion.div>

            <motion.h1 custom={1} variants={fadeUpVariants} className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-[1.1]">
              Restaurant POS Software<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-blue-500 to-secondary hidden dark:inline-block">Made Simple.</span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-800 dark:hidden">Made Simple.</span>
            </motion.h1>

            <motion.p custom={2} variants={fadeUpVariants} className="text-xl md:text-2xl text-muted-foreground mb-10 leading-relaxed max-w-xl">
              Manage all your restaurant operations efficiently so you can grow your brand like a real boss. Billing, Inventory, CRM, and robust Analytics in one ecosystem.
            </motion.p>

            <motion.div custom={3} variants={fadeUpVariants} className="flex flex-col sm:flex-row items-center gap-4">
              <a
                href="#contact"
                className="inline-flex items-center gap-2 h-14 px-10 rounded-full bg-primary text-primary-foreground font-bold text-lg hover:bg-primary/90 transition-all shadow-xl shadow-primary/30 hover:-translate-y-0.5"
              >
                Book a Demo <ArrowRight className="w-5 h-5" />
              </a>
              <a
                href="#features"
                className="inline-flex items-center gap-2 h-14 px-8 rounded-full border border-border font-semibold text-foreground hover:bg-muted transition-all"
              >
                Explore Features
              </a>
            </motion.div>
            
            <motion.p custom={4} variants={fadeUpVariants} className="mt-4 text-sm text-muted-foreground font-medium flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-green-500" /> No credit card required. Free 14-day trial.
            </motion.p>
          </motion.div>

          <motion.div
            custom={5}
            initial="hidden"
            animate="visible"
            variants={fadeUpVariants}
            className="relative lg:h-[600px] flex items-center justify-center"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-secondary/10 rounded-3xl transform rotate-3 scale-105" />
            <div className="relative w-full rounded-3xl shadow-2xl overflow-hidden border border-border/50">
              <Image
                src="/dashboard.png"
                alt="DineSuite POS Dashboard - Live table management and billing interface"
                width={1280}
                height={720}
                className="w-full h-auto object-cover"
                priority
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Stats Section - Building Trust */}
      <section className="w-full py-16 bg-primary text-primary-foreground">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-center text-sm font-bold uppercase tracking-widest mb-10 opacity-80">Trusted by modern food businesses globally</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-primary-foreground/20">
            {[
              { value: "50,000+", label: "Restaurants Powering with Us" },
              { value: "10+", label: "Years of Excellence" },
              { value: "5M+", label: "Orders Processed Daily" },
              { value: "0%", label: "Downtime during peaks" },
            ].map((stat, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
                className="flex flex-col items-center text-center px-4"
              >
                <h3 className="text-4xl md:text-5xl font-extrabold mb-2">{stat.value}</h3>
                <p className="font-medium opacity-90">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Pillars / Solutions (What our solutions can do for you) */}
      <section id="features" className="relative w-full py-32 bg-muted/30 border-b border-border">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Our Ecosystem - Integrated Solutions for Every Task</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              We combine deep industry expertise with creative problem-solving to craft products that drive efficiency, reduce wastage, and unlock new possibilities.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {[
              {
                title: "Restaurant POS",
                desc: "An all-rounder billing solution designed for speed. Supports KOT routing, split billing, offline mode, and complex modifiers.",
                icon: Calculator,
                link: "Explore Billing Solutions"
              },
              {
                title: "CRM & Loyalty",
                desc: "Turn walk-ins into regulars. Run targeted SMS campaigns, digital loyalty programs, and capture deep guest analytics.",
                icon: Users,
                link: "Explore Marketing Tools"
              },
              {
                title: "Live Dashboard Reporting",
                desc: "Get an aerial view of your empire. Download 80+ dynamic reports on item performance, staff shifts, and daily P&L.",
                icon: LineChart,
                link: "Explore Analytics"
              },
              {
                title: "Task Automation",
                desc: "Assign, supervise, and verify opening/closing tasks for staff. Ensure high standards of operational consistency daily.",
                icon: Zap,
                link: "Explore Operations"
              },
              {
                title: "Multi-Property Centralization",
                desc: "Manage menus, pricing policies, and access controls for hundreds of outlets directly from a single centralized headquarters.",
                icon: Building2,
                link: "Explore Enterprise Features"
              },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
                className="p-8 rounded-3xl bg-background border border-border shadow-sm hover:shadow-xl hover:border-primary/40 transition-all group flex flex-col"
              >
                <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-8 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <feature.icon className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold mb-4">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed flex-1 mb-8 text-lg">{feature.desc}</p>
                <button className="text-primary font-bold flex items-center gap-2 group-hover:gap-4 transition-all w-max py-2">
                  {feature.link} <ArrowRight className="w-5 h-5" />
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Formats Section (Tailored for every industry) */}
      <section className="w-full py-32 bg-background">
         <div className="max-w-7xl mx-auto px-6 text-center">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Tailored for Every Food Business Format</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-16">
              Our robust architecture adapts natively to meet a wide range of operational requirements, from roadside cafes to luxury multi-chain hotels.
            </p>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {[
                { label: "Fine Dine", icon: ChefHat },
                { label: "QSR / Fast Food", icon: Zap },
                { label: "Cafes & Bakeries", icon: Coffee },
                { label: "Cloud Kitchens", icon: Store },
                { label: "Pizzerias", icon: Pizza },
                { label: "Food Trucks", icon: Truck },
              ].map((format, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="flex flex-col items-center justify-center p-6 bg-muted/40 rounded-3xl border border-transparent hover:border-primary/30 hover:bg-muted transition-colors cursor-pointer"
                >
                  <format.icon className="w-10 h-10 text-primary mb-4" />
                  <h4 className="font-bold">{format.label}</h4>
                </motion.div>
              ))}
            </div>
         </div>
      </section>

      {/* 5. Testimonials Section (Hear from our clients) */}
      <section id="testimonials" className="w-full py-32 bg-muted/50 border-y border-border">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Hear from our Partners</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              We focus on quality, ease of use, and great performance to make our clients lives easier. Don't just take our word for it.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-10">
            {[
              {
                quote: "DineSuite POS provides detailed financial reports and analytics for sales and profits, along with exceptional customer service for troubleshooting. I highly recommend them.",
                author: "Vihaan Agarwal",
                role: "Co-founder",
                hotel: "Burgerama Group",
              },
              {
                quote: "DineSuite POS simplifies restaurant management by handling online orders, and menu updates. The user-friendly POS frees up time for pure brand growth.",
                author: "Aditi Reddy",
                role: "Founder",
                hotel: "Yangkiez Dumplings",
              },
              {
                quote: "To run multiple outlets, you need a technological solution that perfectly syncs with all other processes. DineSuite POS has done a phenomenal job in helping us scale effortlessly.",
                author: "Kabir Advani",
                role: "Managing Partner",
                hotel: "Berco's Fine Dine",
              },
            ].map((testimonial, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.2, duration: 0.6 }}
                className="p-10 rounded-3xl bg-background border border-border shadow-md flex flex-col relative group hover:border-primary/50 transition-all hover:shadow-2xl hover:-translate-y-2"
              >
                <MessageSquareQuote className="w-12 h-12 text-primary/30 mb-8 group-hover:text-primary transition-colors" />
                <p className="text-foreground leading-relaxed font-medium flex-1 mb-10 text-lg">
                  "{testimonial.quote}"
                </p>
                <div className="flex items-center gap-4 mt-auto">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold text-xl shadow-inner">
                    {testimonial.author.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">{testimonial.author}</h4>
                    <p className="text-sm text-muted-foreground font-medium">{testimonial.role} @ <span className="text-primary">{testimonial.hotel}</span></p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Integrations (Ecosystem) */}
      <section id="integrations" className="w-full py-24 bg-background relative overflow-hidden flex flex-col items-center text-center">
        <div className="max-w-4xl mx-auto px-6 relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-4xl md:text-5xl font-bold mb-8">Seamlessly Integrating With Your World</h2>
            <p className="text-xl text-muted-foreground mb-12">
              Our ecosystem empowers SMEs through integrated third-party solutions. From Swiggy and Zomato to Razorpay and accounting tools, manage it all from one terminal.
            </p>
            <div className="inline-flex items-center gap-3 px-8 py-4 rounded-full bg-primary/10 text-primary font-bold text-lg border border-primary/20">
              <span className="w-3 h-3 rounded-full bg-primary animate-pulse" />
              Over 200+ Integrations Arriving Q3
            </div>
          </motion.div>
        </div>
      </section>

      {/* 7. Footer / Final CTA */}
      <footer id="contact" className="w-full bg-primary text-primary-foreground pt-24 pb-12 rounded-t-[3rem] mt-8">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-12 mb-20 border-b border-white/10 pb-20">
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-5xl font-extrabold mb-6 text-white">Ready to grow and expand?</h2>
              <p className="text-2xl opacity-90 mb-8 max-w-lg">
                Book a personalized demo and discover how our products can help your business thrive.
              </p>
              <ul className="space-y-4 mb-8 text-lg font-medium opacity-90 inline-block text-left">
                  <li className="flex items-center gap-3"><CheckCircle2 className="text-secondary w-6 h-6" /> Zero Implementation Cost</li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="text-secondary w-6 h-6" /> 24x7 Customer Support</li>
                  <li className="flex items-center gap-3"><CheckCircle2 className="text-secondary w-6 h-6" /> Free Hardware Evaluation</li>
              </ul>
            </div>
            
            <div className="w-full max-w-md bg-background text-foreground rounded-3xl p-8 shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-[100px] pointer-events-none" />
              <h3 className="text-2xl font-bold mb-8 text-center">Schedule your Free Demo</h3>

              {formState === "success" ? (
                <div className="flex flex-col items-center justify-center py-10 text-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8 text-green-600" />
                  </div>
                  <h4 className="text-xl font-bold text-foreground">Request Sent!</h4>
                  <p className="text-muted-foreground">Check your email — our team will reach out within 24 hours to confirm your demo slot.</p>
                  <button onClick={() => setFormState("idle")} className="mt-2 text-sm text-primary font-semibold hover:underline">
                    Submit another request
                  </button>
                </div>
              ) : (
                <form className="space-y-4" onSubmit={handleSubmit}>
                  <input
                    type="text" name="name" value={formData.name} onChange={handleChange}
                    placeholder="Your Name *"
                    className="w-full px-5 py-4 rounded-xl bg-muted border-none focus:ring-2 focus:ring-primary font-medium outline-none"
                    required
                  />
                  <input
                    type="text" name="brand" value={formData.brand} onChange={handleChange}
                    placeholder="Restaurant / Brand Name"
                    className="w-full px-5 py-4 rounded-xl bg-muted border-none focus:ring-2 focus:ring-primary font-medium outline-none"
                  />
                  <input
                    type="email" name="email" value={formData.email} onChange={handleChange}
                    placeholder="Email Address *"
                    className="w-full px-5 py-4 rounded-xl bg-muted border-none focus:ring-2 focus:ring-primary font-medium outline-none"
                    required
                  />
                  <input
                    type="tel" name="phone" value={formData.phone} onChange={handleChange}
                    placeholder="Phone Number *"
                    className="w-full px-5 py-4 rounded-xl bg-muted border-none focus:ring-2 focus:ring-primary font-medium outline-none"
                    required
                  />
                  <select
                    name="city" value={formData.city} onChange={handleChange}
                    className="w-full px-5 py-4 rounded-xl bg-muted border-none focus:ring-2 focus:ring-primary font-medium text-foreground/80 appearance-none outline-none"
                  >
                    <option value="">Select City / Region</option>
                    <option value="dubai">Dubai, UAE</option>
                    <option value="mumbai">Mumbai, India</option>
                    <option value="delhi">Delhi, India</option>
                    <option value="bangalore">Bangalore, India</option>
                    <option value="other">Other</option>
                  </select>

                  {formState === "error" && (
                    <p className="text-red-500 text-sm font-medium px-1">{errorMsg}</p>
                  )}

                  <button
                    type="submit"
                    disabled={formState === "loading"}
                    className="w-full h-14 rounded-xl bg-primary text-primary-foreground font-bold hover:opacity-90 transition-all text-lg shadow-xl shadow-primary/30 mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {formState === "loading" ? "Sending..." : "Request Demo"}
                  </button>
                </form>
              )}
            </div>
          </div>
          
          <div className="flex flex-col md:flex-row justify-between items-center text-sm font-medium opacity-80 gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-primary overflow-hidden">
                <Image src="/logo.png" alt="DineSuite POS Logo" width={32} height={32} />
              </div>
              <span className="text-xl font-bold text-white tracking-wide">DineSuite POS</span>
            </div>
            <p>
              &copy; {new Date().getFullYear()} DineSuite POS. All rights reserved. <br/>
              <a href="https://www.synrova.com" target="_blank" rel="noreferrer" className="text-white hover:underline opacity-80 mt-1 inline-block">
                Powered by Synrova Technologies
              </a>
            </p>
            <div className="flex gap-8">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

