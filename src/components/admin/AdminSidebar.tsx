'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils/cn';
import {
  LayoutDashboard,
  GraduationCap,
  FolderOpen,
  PlayCircle,
  Monitor,
  Users,
  UserCheck,
  Presentation,
  CreditCard,
  Bot,
  Link2,
  BarChart3,
  Menu,
  X,
  LogOut,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/admin', icon: <LayoutDashboard className="w-4 h-4" /> },
  { label: 'Formations', href: '/admin/formations', icon: <GraduationCap className="w-4 h-4" /> },
  { label: 'Categories', href: '/admin/categories', icon: <FolderOpen className="w-4 h-4" /> },
  { label: 'Videos', href: '/admin/videos', icon: <PlayCircle className="w-4 h-4" /> },
  { label: 'Mode veille', href: '/admin/screensaver', icon: <Monitor className="w-4 h-4" /> },
  { label: 'Utilisateurs', href: '/admin/users', icon: <Users className="w-4 h-4" /> },
  { label: 'Coachs', href: '/admin/coachs', icon: <UserCheck className="w-4 h-4" /> },
  { label: 'Masterclass', href: '/admin/masterclass', icon: <Presentation className="w-4 h-4" /> },
  { label: 'Paiements', href: '/admin/payments', icon: <CreditCard className="w-4 h-4" /> },
  { label: 'Agent GPT', href: '/admin/agent', icon: <Bot className="w-4 h-4" /> },
  { label: 'Liens', href: '/admin/links', icon: <Link2 className="w-4 h-4" /> },
  { label: 'Analytics', href: '/admin/analytics', icon: <BarChart3 className="w-4 h-4" /> },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin';
    return pathname.startsWith(href);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-6 border-b border-[#2A2A2A]">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#D4A532] to-[#E8C547] flex items-center justify-center">
          <span className="text-[#0A0A0A] font-bold text-sm">E</span>
        </div>
        <div>
          <h1 className="text-sm font-bold text-white tracking-wide">ETHIERA</h1>
          <p className="text-[10px] text-[#D4A532] uppercase tracking-widest">Admin</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'group flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm',
                'transition-all duration-150 relative',
                active
                  ? 'bg-[#D4A532]/10 text-[#D4A532]'
                  : 'text-[#A0A0A0] hover:bg-[#1A1A1A] hover:text-white',
              )}
            >
              {active && (
                <motion.div
                  layoutId="admin-nav-indicator"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full bg-[#D4A532]"
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}
              <span className={cn(active ? 'text-[#D4A532]' : 'text-[#666666] group-hover:text-[#A0A0A0]')}>
                {item.icon}
              </span>
              <span className="flex-1">{item.label}</span>
              {active && <ChevronRight className="w-3.5 h-3.5 text-[#D4A532]/60" />}
            </Link>
          );
        })}
      </nav>

      {/* Sign out */}
      <div className="px-3 py-4 border-t border-[#2A2A2A]">
        <button
          onClick={signOut}
          className={cn(
            'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm w-full',
            'text-[#A0A0A0] hover:bg-red-500/10 hover:text-red-400',
            'transition-colors duration-150',
          )}
        >
          <LogOut className="w-4 h-4" />
          <span>Deconnexion</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-[#111111] border border-[#2A2A2A] text-[#A0A0A0] hover:text-white"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-60 h-screen bg-[#0A0A0A] border-r border-[#2A2A2A] fixed left-0 top-0 z-40">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 bg-black/60 z-40"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="lg:hidden fixed left-0 top-0 w-60 h-screen bg-[#0A0A0A] border-r border-[#2A2A2A] z-50"
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-[#A0A0A0] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
