'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Heart, Bell, CheckCircle, Clock, Zap, Package, ShoppingBag } from 'lucide-react';
import { useState, useEffect } from 'react';
import { rarityColor, formatVP, countdown } from '@/lib/utils';
import type { DailyStore, StoreSkin } from '@/types/valorant';
import { useToast } from '@/components/ui/Toast';

const VP_ICON = '//media.valorant-api.com/currencies/85ad13f7-3d1b-5128-9eb2-7cd8ee0b5741/displayicon.png';

function useCountdown(targetIso: string) {
  const [text, setText] = useState('');
  useEffect(() => {
    const update = () => setText(countdown(targetIso));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [targetIso]);
  return text;
}

function SkinCard({ skin, onWishlist }: { skin: StoreSkin; onWishlist: (skin: StoreSkin) => void }) {
  const vpCost = Object.values(skin.cost)[0] ?? 0;
  const rColor = rarityColor(skin.skin.rarity?.name ?? '');

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -4 }}
      className="glass-card overflow-hidden group relative cursor-pointer"
      style={{ borderColor: skin.isOwned ? 'rgba(34,197,94,0.3)' : `${rColor}30` }}
    >
      {/* Rarity glow top bar */}
      <div className="h-0.5 w-full" style={{ background: `linear-gradient(90deg, transparent, ${rColor}, transparent)` }} />

      {/* Skin Image */}
      <div className="relative h-40 flex items-center justify-center p-4 overflow-hidden"
           style={{ background: `radial-gradient(ellipse at center, ${rColor}10 0%, transparent 70%)` }}>
        <img
          src={skin.skin.image}
          alt={skin.skin.name}
          className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-110 drop-shadow-2xl"
          onError={e => {
            (e.target as HTMLImageElement).src = '';
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
        {/* Owned badge */}
        {skin.isOwned && (
          <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold"
               style={{ background: 'rgba(34,197,94,0.2)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.3)' }}>
            <CheckCircle size={10} /> Owned
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="mb-1">
          <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
                style={{ background: `${rColor}20`, color: rColor }}>
            {skin.skin.rarity?.name ?? 'Select'}
          </span>
        </div>
        <h3 className="font-semibold text-sm text-white mb-0.5 truncate">{skin.skin.name}</h3>
        <p className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>{skin.skin.weapon.name}</p>

        {/* Price + Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <img src={`https:${VP_ICON}`} alt="VP" className="w-4 h-4"
                 onError={e => (e.target as HTMLImageElement).style.display = 'none'} />
            <span className="font-bold text-sm text-white">{formatVP(vpCost)}</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onWishlist(skin)}
              className="p-1.5 rounded-lg transition-all"
              style={{ background: skin.isWishlisted ? 'rgba(255,70,85,0.2)' : 'var(--bg-surface)' }}
              title="Add to wishlist"
            >
              <Heart size={14} fill={skin.isWishlisted ? '#FF4655' : 'none'} color={skin.isWishlisted ? '#FF4655' : 'var(--text-muted)'} />
            </button>
            <button
              className="p-1.5 rounded-lg transition-all"
              style={{ background: 'var(--bg-surface)' }}
              title="Notify me when this returns"
            >
              <Bell size={14} color="var(--text-muted)" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function StoreClient() {
  const qc = useQueryClient();
  const { toast } = useToast();

  const [allSkins, setAllSkins] = useState<any[]>([]);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [searchQueries, setSearchQueries] = useState<string[]>(['', '', '', '']);
  const [selectedSkins, setSelectedSkins] = useState<any[]>([null, null, null, null]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isCustomizing && allSkins.length === 0) {
      fetch('https://valorant-api.com/v1/weapons/skins')
        .then(r => r.json())
        .then(json => {
          const filtered = (json.data ?? []).filter((s: any) => {
            const name = s.displayName.toLowerCase();
            return (
              s.displayIcon &&
              s.contentTierUuid &&
              !name.includes('standard') &&
              !name.includes('random') &&
              !name.includes('vct') &&
              !name.includes('champions')
            );
          });
          setAllSkins(filtered);
        })
        .catch(err => console.error('Failed to fetch skins pool:', err));
    }
  }, [isCustomizing, allSkins]);

  const { data, isLoading } = useQuery<{ data: DailyStore }>({
    queryKey: ['store'],
    queryFn: () => fetch('/api/valorant/store').then(r => r.json()),
    staleTime: 60 * 1000,
  });

  const store = data?.data;
  const resetTimer = useCountdown(store?.resetAt ?? new Date(Date.now() + 86400000).toISOString());
  const bundleTimer = useCountdown(store?.bundle?.expires_at ?? new Date(Date.now() + 5 * 86400000).toISOString());

  function handleWishlist(skin: StoreSkin) {
    const isAdding = !skin.isWishlisted;
    toast(
      isAdding
        ? `Added ${skin.skin.name} to wishlist!`
        : `Removed ${skin.skin.name} from wishlist.`,
      isAdding ? 'success' : 'info'
    );

    // Optimistic toggle
    qc.setQueryData<{ data: DailyStore }>(['store'], (old) => {
      if (!old) return old;
      return {
        ...old,
        data: {
          ...old.data,
          skins: old.data.skins.map(s =>
            s.offer_id === skin.offer_id ? { ...s, isWishlisted: !s.isWishlisted } : s
          ),
        },
      };
    });
  }

  async function handleSaveCustomization() {
    if (selectedSkins.some(s => s === null)) return;
    setIsSaving(true);

    try {
      const res = await fetch('/api/valorant/store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skinUuids: selectedSkins.map(s => s.uuid),
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? 'Failed to update store.');
      }

      toast('Store updated successfully!', 'success');
      qc.invalidateQueries({ queryKey: ['store'] });
      setIsCustomizing(false);
      setSelectedSkins([null, null, null, null]);
    } catch (err: any) {
      console.error(err);
      toast(err.message ?? 'Failed to save store.', 'error');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display font-bold text-4xl text-white mb-1">Daily Store</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Your personal Valorant shop</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsCustomizing(true)}
            className="glass-card px-4 py-3 text-xs font-bold text-[#FF4655] hover:bg-[#FF4655]/5 transition-all border border-[#FF4655]/30 cursor-pointer"
          >
            CUSTOMIZE SHOP
          </button>
          <div className="glass-card px-4 py-3 text-right">
            <div className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>STORE RESETS IN</div>
            <div className="font-display font-bold text-xl text-white">{resetTimer}</div>
          </div>
        </div>
      </div>

      {/* Customize Panel */}
      {isCustomizing && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 mb-8 border-[#FF4655]/40"
        >
          <div className="flex items-center justify-between mb-4 pb-2 border-b" style={{ borderColor: 'var(--border)' }}>
            <h2 className="font-semibold text-white text-base">Customize Store Offers</h2>
            <button
              onClick={() => setIsCustomizing(false)}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <p className="text-xs mb-6" style={{ color: 'var(--text-muted)' }}>
            Search and select exactly which 4 skins should appear in your daily store offers.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            {[0, 1, 2, 3].map((idx) => {
              const selected = selectedSkins[idx];
              const query = searchQueries[idx];
              const options = query.trim().length >= 2
                ? allSkins.filter(s => s.displayName.toLowerCase().includes(query.toLowerCase())).slice(0, 5)
                : [];

              return (
                <div key={idx} className="relative">
                  <label className="block text-[10px] font-bold tracking-wider text-slate-400 mb-2 uppercase">
                    Offer Slot {idx + 1}
                  </label>

                  {selected ? (
                    <div className="p-3 bg-slate-950/40 border border-slate-900 rounded-xl flex items-center gap-3">
                      <img src={selected.displayIcon} alt={selected.displayName} className="w-10 h-8 object-contain" />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-semibold text-white truncate">{selected.displayName}</div>
                      </div>
                      <button
                        onClick={() => {
                          const next = [...selectedSkins];
                          next[idx] = null;
                          setSelectedSkins(next);
                        }}
                        className="text-[10px] text-[#FF4655] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div>
                      <input
                        type="text"
                        placeholder="Search skin (e.g. Reaver)..."
                        value={query}
                        onChange={(e) => {
                          const next = [...searchQueries];
                          next[idx] = e.target.value;
                          setSearchQueries(next);
                        }}
                        className="w-full bg-slate-950/40 border border-slate-900 focus:border-[#FF4655] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 outline-none"
                      />

                      {options.length > 0 && (
                        <div className="absolute z-20 left-0 right-0 mt-1 bg-[#121824] border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
                          {options.map((opt) => (
                            <button
                              key={opt.uuid}
                              type="button"
                              onClick={() => {
                                const nextSkins = [...selectedSkins];
                                nextSkins[idx] = opt;
                                setSelectedSkins(nextSkins);
                                const nextQueries = [...searchQueries];
                                nextQueries[idx] = '';
                                setSearchQueries(nextQueries);
                              }}
                              className="w-full text-left px-3 py-2 hover:bg-[#FF4655]/10 text-xs text-white border-b border-slate-900/60 last:border-0 flex items-center gap-3 cursor-pointer"
                            >
                              <img src={opt.displayIcon} alt={opt.displayName} className="w-8 h-6 object-contain" />
                              <span className="truncate">{opt.displayName}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex justify-end gap-3">
            <button
              onClick={handleSaveCustomization}
              disabled={isSaving || selectedSkins.some(s => s === null)}
              className="bg-[#FF4655] hover:bg-[#ff5c6b] disabled:bg-slate-800 disabled:text-slate-600 text-white text-xs font-bold px-6 py-2.5 rounded-lg active:scale-95 transition-all shadow-lg flex items-center gap-2 cursor-pointer"
            >
              {isSaving ? 'Saving...' : 'Save Configuration'}
            </button>
          </div>
        </motion.div>
      )}

      {/* Daily Offers */}
      <section className="mb-12">
        <div className="flex items-center gap-2 mb-6">
          <ShoppingBag size={18} color="#FF4655" />
          <h2 className="font-semibold text-lg text-white">Daily Offers</h2>
          <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(255,70,85,0.15)', color: '#FF4655' }}>
            4 skins
          </span>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="glass-card h-64 skeleton" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">
            {(store?.skins ?? []).map(skin => (
              <SkinCard key={skin.offer_id} skin={skin} onWishlist={handleWishlist} />
            ))}
          </div>
        )}
      </section>

      {/* Featured Bundle */}
      {(isLoading || store?.bundle) && (
        <section className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Package size={18} color="#a855f7" />
            <h2 className="font-semibold text-lg text-white">Featured Bundle</h2>
          </div>

          {isLoading ? (
            <div className="glass-card h-40 skeleton" />
          ) : store?.bundle && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-6 relative overflow-hidden"
              style={{ borderColor: 'rgba(168,85,247,0.3)' }}
            >
              <div className="absolute inset-0 opacity-5"
                   style={{ background: 'radial-gradient(ellipse at right, #a855f7 0%, transparent 50%)' }} />
              <div className="flex items-center gap-6 relative">
                <div className="flex-1">
                  <div className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: '#a855f7' }}>
                    Bundle
                  </div>
                  <h3 className="font-display font-bold text-2xl text-white mb-2">
                    {store.bundle.bundle.name}
                  </h3>
                  <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
                    {store.bundle.bundle.description}
                  </p>
                  <div className="flex items-center gap-6">
                    <div>
                      <div className="text-xs mb-0.5" style={{ color: 'var(--text-muted)' }}>Bundle Price</div>
                      <div className="font-bold text-xl text-white flex items-center gap-1.5">
                        <img src={`https:${VP_ICON}`} alt="VP" className="w-5 h-5" />
                        {formatVP(store.bundle.bundle_price)}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs mb-0.5" style={{ color: 'var(--text-muted)' }}>Expires In</div>
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <Clock size={14} color="#a855f7" />
                        {bundleTimer}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </section>
      )}

      {/* Night Market */}
      {store?.nightMarket && store.nightMarket.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Zap size={18} color="#fbbf24" />
            <h2 className="font-semibold text-lg text-white">Night Market</h2>
            <span className="text-xs px-2 py-0.5 rounded-full"
                  style={{ background: 'rgba(251,191,36,0.15)', color: '#fbbf24' }}>
              Active
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {store.nightMarket.map(skin => (
              <SkinCard key={skin.offer_id} skin={skin} onWishlist={handleWishlist} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
