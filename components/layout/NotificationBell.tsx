'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Check, Trash, ShieldAlert, Sparkles, Trophy, ShoppingBag, Radio } from 'lucide-react';
import { useToast } from '@/components/ui/Toast';

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();

  // Fetch notifications
  const { data } = useQuery<{ data: NotificationItem[] }>({
    queryKey: ['notifications'],
    queryFn: () => fetch('/api/notifications').then((r) => r.json()),
    refetchInterval: 30000, // Poll every 30 seconds
  });

  const notifications = data?.data ?? [];
  const unreadCount = notifications.filter((n) => !n.read).length;
  const { toast } = useToast();

  const requestPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        new Notification('HarshVLR Notifications Enabled!', {
          body: 'You will now receive alerts for store skins, rank updates, and more.',
          icon: '/favicon.ico',
        });
        toast('Browser notifications enabled successfully!', 'success');
      } else {
        toast('Browser notifications blocked. Enable them in browser settings.', 'warning');
      }
    }
  };

  // Mark single or all as read mutation
  const markReadMutation = useMutation({
    mutationFn: async ({ id, readAll }: { id?: string; readAll?: boolean }) => {
      const res = await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, readAll }),
      });
      return res.json();
    },
    onSuccess: (_, variables) => {
      if (variables.readAll) {
        toast('All notifications marked as read', 'success');
      }

      // Optimistically update cache
      queryClient.setQueryData<{ data: NotificationItem[] }>(['notifications'], (old) => {
        if (!old) return old;
        return {
          ...old,
          data: old.data.map((n) => {
            if (variables.readAll || n.id === variables.id) {
              return { ...n, read: true };
            }
            return n;
          }),
        };
      });
    },
  });

  // Get matching icon based on notification type
  const getIcon = (type: string) => {
    switch (type) {
      case 'SKIN_FOUND':
        return <ShoppingBag size={14} className="text-[#fbbf24]" />;
      case 'RANK_UP':
      case 'RANK_DOWN':
        return <Trophy size={14} className="text-[#22c55e]" />;
      case 'LIVE_ALERT':
        return <Radio size={14} className="text-[#FF4655]" />;
      default:
        return <Sparkles size={14} className="text-[#a855f7]" />;
    }
  };

  return (
    <div className="relative">
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2.5 rounded-lg transition-colors cursor-pointer"
        style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}
      >
        <Bell size={18} className="text-[#8BA0B4] hover:text-white transition-colors" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[#FF4655] text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-[#0F1923]">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop overlay to close dropdown */}
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />

            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              className="absolute right-0 mt-2.5 w-80 max-w-sm rounded-xl overflow-hidden glass-card z-50 shadow-2xl"
              style={{ background: '#162028', borderColor: 'var(--border)' }}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: 'var(--border)' }}>
                <span className="font-semibold text-sm text-white flex items-center gap-1.5">
                  <Bell size={14} className="text-[#FF4655]" /> Notifications
                </span>
                {unreadCount > 0 && (
                  <button
                    onClick={() => markReadMutation.mutate({ readAll: true })}
                    className="text-xs hover:underline flex items-center gap-1 cursor-pointer"
                    style={{ color: '#FF4655' }}
                  >
                    <Check size={12} /> Mark all read
                  </button>
                )}
              </div>

              {/* List */}
              <div className="max-h-64 overflow-y-auto divide-y divide-[#2A3A4A]">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
                    No notifications
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => !n.read && markReadMutation.mutate({ id: n.id })}
                      className={`p-3.5 flex gap-3 transition-colors cursor-pointer ${
                        !n.read ? 'bg-[#FF4655]/5 hover:bg-[#FF4655]/10' : 'hover:bg-white/5'
                      }`}
                    >
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: 'var(--bg-surface)' }}
                      >
                        {getIcon(n.type)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-white truncate">{n.title}</div>
                        <div className="text-[11px] leading-relaxed mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                          {n.message}
                        </div>
                        <div className="text-[9px] mt-1.5" style={{ color: 'var(--text-muted)' }}>
                          {new Date(n.createdAt).toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Browser Permission Prompt footer */}
              {Notification.permission !== 'granted' && (
                <div className="p-3 bg-black/20 border-t text-center" style={{ borderColor: 'var(--border)' }}>
                  <button
                    onClick={requestPermission}
                    className="text-[11px] font-semibold hover:underline"
                    style={{ color: '#FF4655' }}
                  >
                    Enable Browser Push Notifications
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
