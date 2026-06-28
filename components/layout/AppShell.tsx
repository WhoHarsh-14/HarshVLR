'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  ShoppingBag,
  History,
  Radio,
  Brain,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { UserSession } from '@/types/valorant';
import { rankColor } from '@/lib/utils';
import { NotificationBell } from './NotificationBell';

const NAV_CATEGORIES = [
  {
    title: 'TRACKING & SHOP',
    items: [
      { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
      { href: '/store',     icon: ShoppingBag,     label: 'Store' },
      { href: '/matches',   icon: History,          label: 'Match History' },
    ]
  },
  {
    title: 'AI & INTELLIGENCE',
    items: [
      { href: '/live',      icon: Radio,            label: 'Live Match', pulse: true },
      { href: '/coach',     icon: Brain,            label: 'AI Coach' },
    ]
  },
  {
    title: 'PREFERENCES',
    items: [
      { href: '/settings',  icon: Settings,         label: 'Settings' },
    ]
  }
];

interface AppShellProps {
  session: UserSession;
  children: React.ReactNode;
}

export function AppShell({ session, children }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  const Sidebar = () => (
    <nav className="sidebar">
      {/* Logo */}
      <div className="p-6 border-b" style={{ borderColor: 'var(--border)' }}>
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="relative">
            <div className="w-8 h-8 bg-[#FF4655] clip-valorant-sm flex items-center justify-center">
              <span className="font-display font-bold text-white text-sm">H</span>
            </div>
            <div className="absolute inset-0 bg-[#FF4655] blur-md opacity-30 rounded" />
          </div>
          <span className="font-display font-bold text-lg tracking-wide">
            HARSH<span style={{ color: '#FF4655' }}>VLR</span>
          </span>
        </Link>
      </div>

      {/* User Profile */}
      <div className="p-5 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-full overflow-hidden flex-shrink-0"
               style={{ background: 'var(--bg-surface)', border: '2px solid rgba(255,70,85,0.4)' }}>
            {session.cardSmall ? (
              <img src={session.cardSmall} alt="Player card" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-bold text-[#FF4655]">
                {session.gameName[0]}
              </div>
            )}
          </div>
          <div className="min-w-0">
            <div className="font-semibold text-sm text-white truncate">{session.gameName}</div>
            <div className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>#{session.tagLine}</div>
          </div>
        </div>
      </div>

      {/* Nav Items */}
      <div className="flex-1 p-4 space-y-6 overflow-y-auto">
        {NAV_CATEGORIES.map((category) => (
          <div key={category.title} className="space-y-1.5">
            <div className="text-[9px] font-bold tracking-[0.18em] px-3 mb-2" style={{ color: 'var(--text-muted)' }}>
              {category.title}
            </div>
            {category.items.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group relative"
                  style={{
                    background: active ? 'rgba(255,70,85,0.12)' : 'transparent',
                    color: active ? '#FF4655' : 'var(--text-secondary)',
                  }}
                >
                  {active && (
                    <motion.div
                      layoutId={`nav-active-${category.title}`}
                      className="absolute inset-0 rounded-lg"
                      style={{ background: 'rgba(255,70,85,0.1)', border: '1px solid rgba(255,70,85,0.2)' }}
                    />
                  )}
                  <div className="relative flex items-center gap-3">
                    <item.icon size={17} />
                    <span className="text-sm font-semibold">{item.label}</span>
                  </div>
                  {item.pulse && (
                    <div className="ml-auto flex items-center gap-1.5 relative">
                      <div className="w-2 h-2 rounded-full bg-[#FF4655] animate-pulse" />
                    </div>
                  )}
                  {active && <ChevronRight size={14} className="ml-auto relative" />}
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      {/* Bottom */}
      <div className="p-3 border-t space-y-1" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2 px-3 py-2 text-xs" style={{ color: 'var(--text-muted)' }}>
          <Wifi size={12} />
          <span>Lv. {session.accountLevel}</span>
          <span className="ml-auto" style={{ color: 'var(--text-muted)' }}>{session.region.toUpperCase()}</span>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors"
          style={{ color: 'var(--text-muted)' }}
          onMouseEnter={e => (e.currentTarget.style.color = '#FF4655')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </nav>
  );

  return (
    <div className="page-layout">
      {/* Desktop sidebar */}
      <Sidebar />

      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Main content */}
      <main className="main-content">
        <div className="main-container">
          {/* Unified Top Header */}
          <div className="flex items-center justify-between pb-4 mb-6 border-b" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center gap-3">
              {/* Mobile menu toggle */}
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-lg lg:hidden cursor-pointer"
                style={{ background: 'var(--bg-surface)' }}
              >
                {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
              </button>

              {/* Mobile Logo */}
              <span className="font-display font-bold text-lg lg:hidden">
                HARSH<span style={{ color: '#FF4655' }}>VLR</span>
              </span>

              {/* Status indicator (Desktop only) */}
              <div className="hidden lg:flex">
                <span className="bg-[#22c55e]/10 border border-[#22c55e]/20 text-[#22c55e] rounded-md px-2.5 py-1 text-[9px] font-bold tracking-wider uppercase flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e]" />
                  Riot Live connected
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <NotificationBell />
            </div>
          </div>

          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}
