"use client";

import { motion } from "framer-motion";
import { Menu, Star, User } from "lucide-react";

interface TopBarProps {
  onMenuToggle: () => void;
}

export default function TopBar({ onMenuToggle }: TopBarProps) {
  return (
    <motion.header
      className="sticky top-0 z-30 flex items-center justify-between border-b border-[#2A2A2A] bg-[#111111]/90 px-4 py-3 backdrop-blur-md lg:hidden"
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      {/* Hamburger */}
      <button
        onClick={onMenuToggle}
        className="flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-[#1A1A1A]"
        aria-label="Ouvrir le menu"
      >
        <Menu className="h-5 w-5 text-white/80" />
      </button>

      {/* Logo */}
      <div className="flex items-center gap-2">
        <Star className="h-5 w-5 fill-[#D4A532] text-[#D4A532]" />
        <span className="font-display text-lg font-bold tracking-wider text-white">
          ETHIERA
        </span>
      </div>

      {/* User avatar */}
      <button
        className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#D4A532] to-[#E8C547]"
        aria-label="Mon compte"
      >
        <User className="h-4 w-4 text-[#0A0A0A]" />
      </button>
    </motion.header>
  );
}
