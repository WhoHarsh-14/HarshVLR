'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, ArrowRight } from 'lucide-react';

export default function MockRsoPage() {
  const router = useRouter();
  const [riotId, setRiotId] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedId = riotId.trim();
    if (!trimmedId) {
      setError('Please enter your Riot ID (Name#TAG).');
      return;
    }

    const parts = trimmedId.split('#');
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      setError('Please enter in Name#TAG format (e.g. TenZ#NA1).');
      return;
    }

    setIsLoading(true);

    try {
      // Set temporary cookie for callback to read the mock identity
      document.cookie = `mock_riot_id=${encodeURIComponent(trimmedId)}; path=/; max-age=300`;
      
      // Redirect to RSO callback route
      router.push('/api/auth/callback?code=mock-oauth-code-123&state=mock-state');
    } catch (err) {
      setError('Failed to initiate mock authentication.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0d0d0d] p-6 text-white font-sans">
      {/* Background overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,70,85,0.06)_0%,transparent_70%)] pointer-events-none" />

      <div className="w-full max-w-md bg-[#161616] border border-neutral-800 rounded-2xl p-10 shadow-2xl relative z-10">
        {/* Riot Logo */}
        <div className="flex justify-center mb-8">
          <div className="w-14 h-14 bg-[#ee3c4c] flex items-center justify-center rounded-xl rotate-12 shadow-lg shadow-red-600/20">
            <span className="font-extrabold text-2xl -rotate-12 select-none">R</span>
          </div>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold tracking-tight">Sign in with Riot</h1>
          <p className="text-xs text-neutral-400 mt-1.5">Enter your account name and password to connect</p>
        </div>

        <form onSubmit={handleSignIn} className="space-y-5">
          <div>
            <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-2">
              Riot ID (e.g. TenZ#NA1)
            </label>
            <input
              type="text"
              placeholder="Username#TAG"
              value={riotId}
              onChange={(e) => setRiotId(e.target.value)}
              className="w-full bg-[#202020] border border-neutral-800 focus:border-[#ee3c4c] rounded-xl px-4 py-3 text-sm outline-none transition-all placeholder-neutral-600"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-2">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#202020] border border-neutral-800 focus:border-[#ee3c4c] rounded-xl px-4 py-3 text-sm outline-none transition-all placeholder-neutral-600"
              disabled={isLoading}
            />
          </div>

          {error && (
            <div className="text-xs text-[#ee3c4c] font-semibold bg-[#ee3c4c]/10 border border-[#ee3c4c]/20 rounded-lg p-3">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#ee3c4c] hover:bg-[#f35260] disabled:bg-neutral-800 text-white font-bold text-sm py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 mt-2"
          >
            {isLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <div className="text-center mt-8 text-[10px] text-neutral-500">
          This is a simulated Riot Sign-On portal to authenticate your account and fetch Valorant companion telemetry.
        </div>
      </div>
    </div>
  );
}
