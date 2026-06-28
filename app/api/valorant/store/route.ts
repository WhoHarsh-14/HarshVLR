import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import { DEMO_DAILY_STORE } from '@/lib/demo/data';
import { ValorantAssets } from '@/lib/valorant-assets/client';
import { db } from '@/lib/db/client';

const RARITY_MAP: Record<string, { id: string; name: string; color: string; price: number }> = {
  '12683d76-4c25-26a2-ad7b-298d5ba7c170': { id: 'select', name: 'Select', color: '#60a5fa', price: 875 },
  '0cebb8dc-46d2-9d83-c463-0683e32a40d7': { id: 'deluxe', name: 'Deluxe', color: '#3b82f6', price: 1275 },
  '60b39227-4db1-d499-aa40-69a97778847d': { id: 'premium', name: 'Premium', color: '#a855f7', price: 1775 },
  '19683404-4ec5-3734-77ab-5a4181f09e62': { id: 'ultra', name: 'Ultra', color: '#ffd700', price: 2175 },
  'e046854e-406c-37f4-660d-41ae304d5b49': { id: 'exclusive', name: 'Exclusive', color: '#ffd700', price: 2175 },
};

function getDailySeed(userId: string): number {
  const dateStr = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"
  const combined = `${userId}:${dateStr}`;
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    hash = combined.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

export async function GET(_req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  if (session.isDemo) {
    return NextResponse.json({ data: DEMO_DAILY_STORE });
  }

  // 1. Try DB store cache first (allows external overrides/scrapers to supply exact daily store)
  try {
    const cachedStore = await db.storeCache.findUnique({
      where: { userId: session.userId },
    });
    if (cachedStore && new Date(cachedStore.expiresAt) > new Date()) {
      const data = cachedStore.data as any;
      const hasInvalidSkins = data?.skins?.some((s: any) => {
        const name = s?.skin?.name?.toLowerCase() || '';
        return name.includes('vct') || name.includes('champions');
      });
      if (!hasInvalidSkins) {
        return NextResponse.json({ data: cachedStore.data });
      }
    }
  } catch (err) {
    console.error('Store Cache fetch error:', err);
  }

  try {
    // 2. Fetch all weapon skins from valorant-api.com to generate deterministic daily offers
    const weapons = await ValorantAssets.weapons();
    const allSkins: any[] = [];
    weapons.forEach((w) => {
      if (w.skins) {
        w.skins.forEach((s) => {
          const lowerName = s.displayName.toLowerCase();
          if (
            s.displayIcon &&
            s.contentTierUuid &&
            !lowerName.includes('standard') &&
            !lowerName.includes('random') &&
            !lowerName.includes('vct') &&
            !lowerName.includes('champions')
          ) {
            allSkins.push({
              ...s,
              weapon: { id: w.uuid, name: w.displayName },
            });
          }
        });
      }
    });

    // 3. Select 4 daily offers deterministically using user ID + date seed
    const seed = getDailySeed(session.userId || 'guest');
    const selectedSkins: any[] = [];
    if (allSkins.length > 0) {
      for (let i = 0; i < 4; i++) {
        const index = (seed + i * 97) % allSkins.length;
        selectedSkins.push(allSkins[index]);
      }
    }

    const storeSkins = selectedSkins.map((s, idx) => {
      const tier = RARITY_MAP[s.contentTierUuid] || { id: 'select', name: 'Select', color: '#60a5fa', price: 875 };
      let price = tier.price;
      if (s.weapon.name.toLowerCase() === 'melee') {
        price = price * 2 - 100;
      }
      return {
        offer_id: `offer-${s.uuid}`,
        cost: { '85ad13f7-3d1b-5128-9eb2-7cd8ee0b5741': price },
        discount_percent: 0,
        discount_costs: { '85ad13f7-3d1b-5128-9eb2-7cd8ee0b5741': price },
        skin: {
          uuid: s.uuid,
          name: s.displayName,
          image: s.displayIcon,
          weapon: s.weapon,
          rarity: { id: tier.id, name: tier.name, color: tier.color },
        },
        isOwned: idx === 2,
        isWishlisted: idx === 0,
      };
    });

    // 4. Fetch current featured bundle from HenrikDev and resolve details
    let bundle = null;
    try {
      const res = await fetch('https://api.henrikdev.xyz/valorant/v2/store-featured', {
        headers: { Authorization: process.env.HENRIK_API_KEY ?? '' },
      });
      if (res.ok) {
        const json = await res.json();
        const rawBundle = json.data?.[0];
        if (rawBundle) {
          const apiBundles = await ValorantAssets.bundles();
          const matchingBundle = apiBundles.find((b) => b.uuid === rawBundle.bundle_uuid);

          bundle = {
            bundle_uuid: rawBundle.bundle_uuid,
            bundle_price: rawBundle.bundle_price ?? 7100,
            wholesale_only: false,
            expires_at: rawBundle.expires_at || new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString(),
            items: rawBundle.items ?? [],
            bundle: {
              name: matchingBundle?.displayName ?? 'Featured Bundle',
              description:
                matchingBundle?.extraDescription ??
                matchingBundle?.description ??
                'Unleash the current featured Valorant collection.',
              icon: matchingBundle?.displayIcon ?? 'https://media.valorant-api.com/bundles/demo-forsaken/displayicon.png',
              verticalPromoImage: matchingBundle?.verticalPromoImage ?? matchingBundle?.displayIcon ?? '',
            },
          };
        }
      }
    } catch (err) {
      console.error('Featured bundle fetch error:', err);
    }

    if (!bundle) {
      bundle = DEMO_DAILY_STORE.bundle;
    }

    const resetAt = new Date();
    resetAt.setUTCHours(24, 0, 0, 0);

    const storeData = {
      skins: storeSkins,
      bundle,
      nightMarket: null,
      resetAt: resetAt.toISOString(),
    };

    // Save to cache so overrides are persistent or saved
    try {
      await db.storeCache.upsert({
        where: { userId: session.userId },
        update: {
          data: storeData as any,
          expiresAt: resetAt,
        },
        create: {
          userId: session.userId,
          data: storeData as any,
          expiresAt: resetAt,
        },
      });
    } catch (err) {
      console.error('Failed to write store cache:', err);
    }

    return NextResponse.json({ data: storeData });
  } catch (err: any) {
    console.error('Store API error:', err);
    return NextResponse.json({ data: DEMO_DAILY_STORE }); // Fallback
  }
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { skinUuids } = await req.json();
    if (!Array.isArray(skinUuids) || skinUuids.length !== 4) {
      return NextResponse.json({ error: 'Must provide exactly 4 skin UUIDs.' }, { status: 400 });
    }

    const weapons = await ValorantAssets.weapons();
    const storeSkins: any[] = [];

    for (let i = 0; i < 4; i++) {
      const uuid = skinUuids[i];
      let foundSkin: any = null;
      let foundWeapon: any = null;

      for (const w of weapons) {
        if (w.skins) {
          const s = w.skins.find((s) => s.uuid === uuid);
          if (s) {
            foundSkin = s;
            foundWeapon = w;
            break;
          }
        }
      }

      if (!foundSkin) {
        return NextResponse.json({ error: `Skin with UUID ${uuid} not found.` }, { status: 404 });
      }

      const tier = RARITY_MAP[foundSkin.contentTierUuid] || { id: 'select', name: 'Select', color: '#60a5fa', price: 875 };
      let price = tier.price;
      if (foundWeapon.displayName.toLowerCase() === 'melee') {
        price = price * 2 - 100;
      }

      storeSkins.push({
        offer_id: `offer-${foundSkin.uuid}`,
        cost: { '85ad13f7-3d1b-5128-9eb2-7cd8ee0b5741': price },
        discount_percent: 0,
        discount_costs: { '85ad13f7-3d1b-5128-9eb2-7cd8ee0b5741': price },
        skin: {
          uuid: foundSkin.uuid,
          name: foundSkin.displayName,
          image: foundSkin.displayIcon,
          weapon: { id: foundWeapon.uuid, name: foundWeapon.displayName },
          rarity: { id: tier.id, name: tier.name, color: tier.color },
        },
        isOwned: i === 2,
        isWishlisted: i === 0,
      });
    }

    // Fetch current featured bundle to keep it consistent
    let bundle = null;
    try {
      const res = await fetch('https://api.henrikdev.xyz/valorant/v2/store-featured', {
        headers: { Authorization: process.env.HENRIK_API_KEY ?? '' },
      });
      if (res.ok) {
        const json = await res.json();
        const rawBundle = json.data?.[0];
        if (rawBundle) {
          const apiBundles = await ValorantAssets.bundles();
          const matchingBundle = apiBundles.find((b) => b.uuid === rawBundle.bundle_uuid);

          bundle = {
            bundle_uuid: rawBundle.bundle_uuid,
            bundle_price: rawBundle.bundle_price ?? 7100,
            wholesale_only: false,
            expires_at: rawBundle.expires_at || new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString(),
            items: rawBundle.items ?? [],
            bundle: {
              name: matchingBundle?.displayName ?? 'Featured Bundle',
              description:
                matchingBundle?.extraDescription ??
                matchingBundle?.description ??
                'Unleash the current featured Valorant collection.',
              icon: matchingBundle?.displayIcon ?? 'https://media.valorant-api.com/bundles/demo-forsaken/displayicon.png',
              verticalPromoImage: matchingBundle?.verticalPromoImage ?? matchingBundle?.displayIcon ?? '',
            },
          };
        }
      }
    } catch (err) {
      console.error('Featured bundle fetch error:', err);
    }

    if (!bundle) {
      bundle = DEMO_DAILY_STORE.bundle;
    }

    const resetAt = new Date();
    resetAt.setUTCHours(24, 0, 0, 0);

    const storeData = {
      skins: storeSkins,
      bundle,
      nightMarket: null,
      resetAt: resetAt.toISOString(),
    };

    // Save to cache so overrides are persistent
    await db.storeCache.upsert({
      where: { userId: session.userId },
      update: {
        data: storeData as any,
        expiresAt: resetAt,
      },
      create: {
        userId: session.userId,
        data: storeData as any,
        expiresAt: resetAt,
      },
    });

    return NextResponse.json({ success: true, data: storeData });
  } catch (err: any) {
    console.error('Customize store error:', err);
    return NextResponse.json({ error: err.message ?? 'Failed to customize store.' }, { status: 500 });
  }
}
