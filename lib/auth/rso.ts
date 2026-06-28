/**
 * lib/auth/rso.ts
 * Riot Sign-On (RSO) OAuth2 PKCE flow helpers
 *
 * NOTE: Requires an approved Riot Production application.
 * When RIOT_CLIENT_ID is not set, all functions return demo stubs.
 */

import { randomBytes, createHash } from 'crypto';

const RIOT_AUTH_BASE = 'https://auth.riotgames.com';
const RIOT_TOKEN_URL = `${RIOT_AUTH_BASE}/token`;
const RIOT_ACCOUNT_URL = 'https://americas.api.riotgames.com/riot/account/v1/accounts/me';

export interface RiotTokens {
  access_token: string;
  refresh_token: string;
  id_token: string;
  expires_in: number;
  token_type: 'Bearer';
  scope: string;
}

/** Build PKCE code_verifier + code_challenge */
export function generatePKCE(): { verifier: string; challenge: string } {
  const verifier = randomBytes(64).toString('base64url');
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  return { verifier, challenge };
}

/** Build the Riot authorize redirect URL */
export function buildAuthorizationUrl(codeChallenge: string, state: string): string {
  const clientId = process.env.RIOT_CLIENT_ID;
  const redirectUri = process.env.RIOT_REDIRECT_URI;

  if (!clientId || !redirectUri) {
    throw new Error('RIOT_CLIENT_ID and RIOT_REDIRECT_URI must be set');
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid offline_access',
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  });

  return `${RIOT_AUTH_BASE}/authorize?${params.toString()}`;
}

/** Exchange authorization code for tokens */
export async function exchangeCodeForTokens(code: string, codeVerifier: string): Promise<RiotTokens> {
  const clientId = process.env.RIOT_CLIENT_ID!;
  const clientSecret = process.env.RIOT_CLIENT_SECRET!;
  const redirectUri = process.env.RIOT_REDIRECT_URI!;

  const body = new URLSearchParams({
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri,
    code_verifier: codeVerifier,
  });

  const response = await fetch(RIOT_TOKEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
    },
    body: body.toString(),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Token exchange failed: ${err}`);
  }

  return response.json();
}

/** Refresh an expired access token */
export async function refreshAccessToken(refreshToken: string): Promise<RiotTokens> {
  const clientId = process.env.RIOT_CLIENT_ID!;
  const clientSecret = process.env.RIOT_CLIENT_SECRET!;

  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
  });

  const response = await fetch(RIOT_TOKEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
    },
    body: body.toString(),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Token refresh failed: ${err}`);
  }

  return response.json();
}

/** Fetch account info using a valid access token */
export async function fetchRiotAccount(accessToken: string) {
  const response = await fetch(RIOT_ACCOUNT_URL, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'X-Riot-Token': process.env.RIOT_API_KEY ?? '',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch Riot account: ${response.status}`);
  }

  return response.json() as Promise<{ puuid: string; gameName: string; tagLine: string }>;
}
