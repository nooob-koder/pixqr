import { createClient } from '@supabase/supabase-js';

const OWNER_STORAGE_KEY = 'pixqr-owner-id-v1';
const LEGACY_OWNER_STORAGE_KEY = 'qrcraft-owner-id-v1';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

function getOrCreateOwnerId() {
  if (typeof window === 'undefined') return 'server-build-owner';
  try {
    let existing =
      localStorage.getItem(OWNER_STORAGE_KEY) || localStorage.getItem(LEGACY_OWNER_STORAGE_KEY);
    if (!existing || existing.length < 8) {
      existing =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `qr_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
    }
    localStorage.setItem(OWNER_STORAGE_KEY, existing);
    return existing;
  } catch {
    return `qr_mem_${Date.now()}`;
  }
}

export const ownerId = getOrCreateOwnerId();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      global: {
        headers: {
          'x-owner-id': ownerId,
        },
      },
    })
  : null;

function generateSlug(length = 7) {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}

/**
 * Fetches all cloud-saved QR codes belonging to this browser's owner token,
 * including aggregated scan counts.
 */
export async function fetchMyQrCodes() {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('qr_codes')
    .select('*, qr_scans(count)')
    .eq('owner_id', ownerId)
    .order('updated_at', { ascending: false })
    .limit(30);

  if (error) throw error;
  return (data || []).map((row) => ({
    ...row,
    scanCount: row.qr_scans?.[0]?.count ?? 0,
  }));
}

/**
 * Saves or updates a QR code record in Supabase.
 */
export async function saveQrCodeToCloud({
  editingId,
  title,
  contentType,
  payload,
  content,
  style,
  logo,
  isDynamic,
  isPublic,
}) {
  if (!supabase) throw new Error('Supabase is not configured');

  const safeLogo = logo.mode === 'image' ? { ...logo, imageDataUrl: '' } : logo;
  const cleanTitle = (title || payload || 'Untitled QR').trim().slice(0, 120);

  if (editingId) {
    const { data, error } = await supabase
      .from('qr_codes')
      .update({
        title: cleanTitle,
        content_type: contentType,
        payload,
        content,
        style,
        logo: safeLogo,
        is_dynamic: Boolean(isDynamic),
        is_public: Boolean(isPublic || isDynamic),
      })
      .eq('id', editingId)
      .select('*, qr_scans(count)')
      .single();

    if (error) throw error;
    return {
      ...data,
      scanCount: data.qr_scans?.[0]?.count ?? 0,
    };
  }

  const slug = generateSlug(7);
  const { data, error } = await supabase
    .from('qr_codes')
    .insert({
      slug,
      owner_id: ownerId,
      title: cleanTitle,
      content_type: contentType,
      payload,
      content,
      style,
      logo: safeLogo,
      is_dynamic: Boolean(isDynamic),
      is_public: Boolean(isPublic || isDynamic),
    })
    .select('*, qr_scans(count)')
    .single();

  if (error) throw error;
  return {
    ...data,
    scanCount: data.qr_scans?.[0]?.count ?? 0,
  };
}

/**
 * Deletes a cloud-saved QR code owned by the current browser token.
 */
export async function deleteQrCodeFromCloud(id) {
  if (!supabase) return;
  const { error } = await supabase.from('qr_codes').delete().eq('id', id);
  if (error) throw error;
}

/**
 * Resolves a public or dynamic QR code by slug and optionally logs a scan event.
 */
export async function resolveQrBySlug(slug, { recordScan = false } = {}) {
  if (!supabase) throw new Error('Supabase is not configured');

  const { data, error } = await supabase
    .from('qr_codes')
    .select('*, qr_scans(count)')
    .eq('slug', slug)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  let scanCount = data.qr_scans?.[0]?.count ?? 0;
  if (recordScan && data.is_dynamic) {
    const { error: scanErr } = await supabase.from('qr_scans').insert({ qr_id: data.id });
    if (!scanErr) scanCount += 1;
  }

  return {
    ...data,
    scanCount,
  };
}
