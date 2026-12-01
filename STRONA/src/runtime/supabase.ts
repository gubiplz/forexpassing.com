// Supabase client for the partner portal.
//
// The whole portal is optional: if VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY
// are not set in the Vercel project, `supabase` is null and the portal page
// says so instead of throwing. The build must never depend on these being
// present — every other page has to keep working without them.
//
// The anon key is public by design; what protects the data is row level
// security (see supabase/schema.sql). There is no service-role key anywhere:
// the function that counts clicks uses this same anon key via record_click().

import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const PORTAL_ENABLED = Boolean(url && anonKey);

// Read before createClient below: the client takes the tokens out of the
// address and clears it, and by then the portal can no longer tell that the
// visitor came from a password-reset email rather than an ordinary sign-in.
const arrivalHash = typeof window === 'undefined' ? '' : window.location.hash.replace(/^#/, '');
const arrival = new URLSearchParams(arrivalHash);

/** Opened from the reset email with a valid link: ask for a new password. */
export const ARRIVED_FROM_RESET = arrival.get('type') === 'recovery';

/** Opened from a reset email whose link was expired or already used. */
export const RESET_LINK_FAILED = arrival.has('error_code');

// The reset email links straight to /partner-portal?token_hash=…&type=recovery
// on our own domain (supabase/email-templates/reset-password.html), and the
// portal redeems the token itself with verifyOtp. The older link went through
// Supabase's /auth/v1/verify first — a supabase.co address in our email, and a
// one-time token that mail scanners (Outlook Safe Links, Gmail) could spend by
// "clicking" it before the partner did. The hash flow above stays for links
// already sitting in inboxes.
const arrivalQuery = new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search);

/** One-time token from the reset email, still to be redeemed. Empty otherwise. */
export const RESET_TOKEN_HASH =
  arrivalQuery.get('type') === 'recovery' ? (arrivalQuery.get('token_hash') ?? '') : '';

// Same pattern for the "Confirm sign up" email
// (supabase/email-templates/confirm-signup.html): /partner-portal?token_hash=…&type=email.
// Redeeming it signs the partner in, and the dashboard then creates their partners row.
/** One-time token from the confirm-sign-up email, still to be redeemed. Empty otherwise. */
export const CONFIRM_TOKEN_HASH = ['email', 'signup'].includes(arrivalQuery.get('type') ?? '')
  ? (arrivalQuery.get('token_hash') ?? '')
  : '';

/** Where the reset email sends people back to. Must be on the Supabase redirect allow-list. */
export function resetRedirectUrl(): string {
  return `${window.location.origin}/partner-portal`;
}

export const supabase: SupabaseClient | null = PORTAL_ENABLED
  ? createClient(url as string, anonKey as string, {
      auth: { persistSession: true, autoRefreshToken: true },
    })
  : null;

export type PartnerStats = {
  slug: string;
  display_name: string;
  clicks: number;
  confirmed: number;
  pending: number;
  tier: string;
  next_tier: string | null;
  to_next_tier: number;
};

export type Referral = {
  id: string;
  email: string;
  account_size: string | null;
  status: 'pending' | 'confirmed' | 'rejected';
  created_at: string;
};

/** Aggregates for the signed-in partner. `null` when signed out or not set up. */
export async function fetchStats(): Promise<PartnerStats | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('partner_stats');
  if (error || !data || !data.length) return null;
  return data[0] as PartnerStats;
}

export async function fetchReferrals(): Promise<Referral[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('referrals')
    .select('id, email, account_size, status, created_at')
    .order('created_at', { ascending: false });
  return error || !data ? [] : (data as Referral[]);
}

/** Slug proposal from a display name — the same shape the schema enforces. */
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
}

export const SLUG_RE = /^[a-z0-9][a-z0-9-]{2,31}$/;

/** The public link a partner shares. */
export function referralUrl(slug: string): string {
  const origin = typeof window === 'undefined' ? 'https://forexpassing.com' : window.location.origin;
  return `${origin.replace(/^https?:\/\//, '')}/r/${slug}`;
}
