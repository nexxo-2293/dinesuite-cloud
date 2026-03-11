"use client";

import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";
import { motion } from "framer-motion";

import Image from "next/image";

export function Navbar() {
  return (
    <motion.header 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", stiffness: 100, damping: 20 }}
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-background/80 backdrop-blur-lg border-b border-border/50"
    >
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden">
          <Image src="/logo.png" alt="DineSuite POS Logo" width={32} height={32} />
        </div>
        <Link href="/" className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
          DineSuite POS
        </Link>
      </div>

      <nav className="hidden md:flex items-center gap-8 font-medium text-sm text-foreground/80">
        <a href="#features" className="hover:text-primary transition-colors">Features</a>
        <a href="#stats" className="hover:text-primary transition-colors">Impact</a>
        <a href="#integrations" className="hover:text-primary transition-colors">Integrations</a>
        <a href="#contact" className="hover:text-primary transition-colors">Contact</a>
      </nav>

      <div className="flex items-center gap-4">
        <ThemeToggle />
        <a 
          href="#contact" 
          className="hidden md:inline-flex items-center justify-center px-5 py-2 text-sm font-semibold text-white transition-all bg-primary rounded-full hover:bg-primary/90 hover:shadow-lg hover:-translate-y-0.5"
        >
          Book Demo
        </a>
      </div>
    </motion.header>
  );
}
