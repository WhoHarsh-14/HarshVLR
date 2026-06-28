'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Search, AlertCircle, Loader2, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [riotId, setRiotId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedId = riotId.trim();
    if (!trimmedId) {
      setError('Please enter your Riot ID.');
      return;
    }

    const parts = trimmedId.split('#');
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      setError('Invalid format. Please enter as Name#TAG (e.g., TenZ#NA1).');
      return;
    }

    const [gameName, tagLine] = parts;
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login-ign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameName: gameName.trim(),
          tagLine: tagLine.trim(),
          region: 'ap', // Hardcoded to Asia (ap) per requirements
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? 'Failed to authenticate.');
      }

      router.push('/dashboard');
      router.refresh();
    } catch (err: any) {
      console.error(err);
      setError(err.message ?? 'Riot ID not found. Verify spelling and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-6 bg-[#080d14]">
      {/* Background artwork */}
      <div className="absolute inset-0 z-0">
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle 900px at 50% 50%, rgba(255, 70, 85, 0.08) 0%, transparent 60%), #080d14',
          }}
        />
        {/* Decorative Grid lines matching tracker.gg */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-lg flex flex-col items-center">
        {/* Title / Logo Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center mb-10 text-center"
        >
          <div className="relative mb-4">
            <div className="w-16 h-16 bg-[#FF4655] clip-valorant flex items-center justify-center shadow-xl">
              <span className="font-display font-black text-white text-3xl">H</span>
            </div>
            <div className="absolute inset-0 bg-[#FF4655] blur-xl opacity-35 rounded" />
          </div>
          <h1 className="font-display font-extrabold text-4xl tracking-wider text-white">
            HARSH<span className="text-[#FF4655]">VLR</span>
          </h1>
          <p className="text-[10px] mt-1 text-[#8BA0B4] tracking-[0.2em] font-semibold uppercase">
            AI Valorant Stats & Coaching
          </p>
        </motion.div>

        {/* Login Form Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="w-full"
        >
          <div className="glass-card p-8 md:p-10 shadow-2xl relative border border-slate-800/60 rounded-2xl">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-white mb-1.5 flex items-center gap-2">
                <Shield size={18} className="text-[#FF4655]" />
                Track Player Stats
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Enter your Riot ID and tagline to view competitive metrics, daily shop offers, and dynamic AI coaching analysis.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative flex items-center bg-slate-950/40 border border-slate-800 hover:border-[#FF4655]/40 focus-within:border-[#FF4655] rounded-xl p-1.5 transition-all duration-300">
                <div className="pl-4 pr-2 text-slate-500">
                  <Search size={18} />
                </div>
                <input
                  type="text"
                  placeholder="Enter Riot ID (e.g. TenZ#NA1)"
                  value={riotId}
                  onChange={(e) => setRiotId(e.target.value)}
                  disabled={isLoading}
                  className="w-full bg-transparent border-0 outline-none text-white text-base py-3 px-2 placeholder-slate-500 font-semibold"
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="bg-[#FF4655] hover:bg-[#ff5c6b] disabled:bg-slate-700 text-white font-bold text-sm px-6 py-3.5 rounded-lg flex items-center gap-2 cursor-pointer transition-all shadow-lg active:scale-95 flex-shrink-0"
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Searching...
                    </>
                  ) : (
                    <>
                      Search
                    </>
                  )}
                </button>
              </div>

              {/* Error message */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="p-4 bg-[#FF4655]/10 border border-[#FF4655]/20 rounded-xl flex items-start gap-3 text-xs text-[#FF4655]"
                  >
                    <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-semibold">Lookup Error:</span> {error}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </div>
        </motion.div>

        {/* Region notice */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-center mt-8 text-[11px] text-slate-500 space-y-2 max-w-xs"
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#1A2433]/30 border border-[#2A3A4A]/50 rounded-full text-[10px] text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
            <span>Region Locked: Asia Pacific (AP)</span>
          </div>
          <p className="leading-relaxed">
            Data is fetched directly from the official HenrikDev Valorant database.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
