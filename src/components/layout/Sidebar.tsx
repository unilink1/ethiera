"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Search,
  BookOpen,
  FolderOpen,
  TrendingUp,
  Star,
  Video,
  List,
  User,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface NavItem {
  label: string;
  icon: React.ElementType;
  href: string;
}

const navItems: NavItem[] = [
  { label: "Accueil", icon: Home, href: "/" },
  { label: "Rechercher", icon: Search, href: "/rechercher" },
  { label: "Mes Formations", icon: BookOpen, href: "/mes-formations" },
  { label: "Catégories", icon: FolderOpen, href: "/categories" },
  { label: "Nouveautés & Tendances", icon: TrendingUp, href: "/nouveautes" },
  { label: "Formations Premium", icon: Star, href: "/premium" },
  { label: "Coaching & Masterclass", icon: Video, href: "/coaching" },
  { label: "Ma Liste", icon: List, href: "/ma-liste" },
  { label: "Mon Compte", icon: User, href: "/compte" },
  { label: "Paramètres", icon: Settings, href: "/parametres" },
];

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  collapsed: boolean;
  onCollapse: (collapsed: boolean) => void;
}

export default function Sidebar({
  isOpen,
  onToggle,
  collapsed,
  onCollapse,
}: SidebarProps) {
  const [activeItem, setActiveItem] = useState("/");
  const [accountOpen, setAccountOpen] = useState(false);

  const sidebarContent = (
    <div
      className={cn(
        "flex h-full flex-col border-r border-[#2A2A2A] bg-[#111111] transition-[width] duration-300",
        collapsed ? "w-[72px]" : "w-[260px]"
      )}
    >
      {/* Logo */}
      <div
        className={cn(
          "flex items-center gap-2.5 border-b border-[#2A2A2A] px-4 py-5",
          collapsed && "justify-center px-2"
        )}
      >
        <Star className="h-6 w-6 shrink-0 fill-[#D4A532] text-[#D4A532]" />
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden whitespace-nowrap font-display text-xl font-bold tracking-wider text-white"
            >
              ETHIERA
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* User section */}
      <div
        className={cn(
          "border-b border-[#2A2A2A] px-4 py-4",
          collapsed && "px-2"
        )}
      >
        <button
          onClick={() => !collapsed && setAccountOpen(!accountOpen)}
          className={cn(
            "flex w-full items-center gap-3 rounded-lg p-2 transition-colors hover:bg-[#1A1A1A]",
            collapsed && "justify-center"
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#D4A532] to-[#E8C547]">
            <User className="h-4 w-4 text-[#0A0A0A]" />
          </div>
          {!collapsed && (
            <>
              <div className="flex-1 overflow-hidden text-left">
                <p className="truncate font-body text-sm font-medium text-white">
                  Jade Lourenco
                </p>
                <p className="truncate font-body text-xs text-white/50">
                  jade@ethiera.com
                </p>
              </div>
              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 text-white/40 transition-transform duration-200",
                  accountOpen && "rotate-180"
                )}
              />
            </>
          )}
        </button>

        <AnimatePresence>
          {accountOpen && !collapsed && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-2 space-y-1 pl-2">
                <button className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-white/60 transition-colors hover:bg-[#1A1A1A] hover:text-white">
                  <User className="h-3.5 w-3.5" />
                  <span className="font-body">Voir le profil</span>
                </button>
                <button className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-white/60 transition-colors hover:bg-[#1A1A1A] hover:text-white">
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="font-body">Se déconnecter</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = activeItem === item.href;
            const Icon = item.icon;

            return (
              <li key={item.href}>
                <motion.a
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveItem(item.href);
                    if (window.innerWidth < 1024) {
                      onToggle();
                    }
                  }}
                  className={cn(
                    "relative flex items-center gap-3 rounded-lg px-3 py-2.5 font-body text-sm transition-colors",
                    collapsed && "justify-center px-2",
                    isActive
                      ? "text-[#D4A532]"
                      : "text-white/60 hover:bg-[#1A1A1A] hover:text-white"
                  )}
                  whileHover={{ x: collapsed ? 0 : 4 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                >
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-active"
                      className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-[#D4A532]"
                      transition={{
                        type: "spring",
                        stiffness: 350,
                        damping: 30,
                      }}
                    />
                  )}

                  <Icon
                    className={cn(
                      "h-[18px] w-[18px] shrink-0",
                      isActive ? "text-[#D4A532]" : "text-white/40"
                    )}
                  />

                  {!collapsed && (
                    <span className="truncate">{item.label}</span>
                  )}
                </motion.a>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Collapse toggle - desktop only */}
      <div className="hidden border-t border-[#2A2A2A] px-3 py-3 lg:block">
        <button
          onClick={() => onCollapse(!collapsed)}
          className={cn(
            "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/40 transition-colors hover:bg-[#1A1A1A] hover:text-white",
            collapsed && "justify-center px-2"
          )}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <>
              <ChevronLeft className="h-4 w-4" />
              <span className="font-body">Réduire</span>
            </>
          )}
        </button>
      </div>

      {/* Version */}
      <div
        className={cn(
          "border-t border-[#2A2A2A] px-4 py-3",
          collapsed && "px-2 text-center"
        )}
      >
        <span className="font-accent text-[10px] uppercase tracking-widest text-white/20">
          {collapsed ? "v1" : "v1.0"}
        </span>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar - always visible */}
      <div className="hidden lg:block">
        <div
          className={cn(
            "sticky top-0 h-dvh transition-[width] duration-300",
            collapsed ? "w-[72px]" : "w-[260px]"
          )}
        >
          {sidebarContent}
        </div>
      </div>

      {/* Mobile sidebar - overlay */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={onToggle}
            />
            <motion.div
              className="fixed left-0 top-0 z-50 h-dvh lg:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              {sidebarContent}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
