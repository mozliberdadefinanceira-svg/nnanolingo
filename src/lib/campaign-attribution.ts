import { supabase } from '@/integrations/supabase/client';
import { cleanCode } from './referral';
import { PUBLIC_APP_ORIGIN } from './whatsapp-share';

export const VISIT_TTL = 30 * 60 * 1000;
export type CampaignSource = 'meta' | 'tiktok' | 'direct';
export const SOURCE_LABELS: Record<CampaignSource, string> = { meta: 'Meta · Facebook e Instagram', tiktok: 'TikTok', direct: 'Direto' };
const KEY = 'nanolingo:campaign-visit';
type Visit = { token: string; source: CampaignSource; ref: string; seen: number; started: number };

export function campaignSource(params: URLSearchParams): CampaignSource {
  const source = params.get('utm_source')?.toLowerCase();
  if (source === 'meta' || source === 'facebook' || source === 'instagram') return 'meta';
  if (source === 'tiktok') return 'tiktok';
  if (params.has('fbclid')) return 'meta';
  if (params.has('ttclid')) return 'tiktok';
  return 'direct';
}
export function campaignLink(source: 'meta' | 'tiktok', code?: string | null) {
  const url = new URL('/', PUBLIC_APP_ORIGIN);
  if (code) url.searchParams.set('ref', cleanCode(code));
  url.searchParams.set('utm_source', source);
  return url.href;
}
export function maputoDay(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Maputo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const part = (type: string) => parts.find(p => p.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}
export function reusableVisit(visit: Visit, now: number) {
  return now - visit.seen < VISIT_TTL && now - visit.started < 24 * 60 * 60 * 1000;
}
function currentVisit(): Visit {
  const now = Date.now();
  try {
    const saved: Visit | null = JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
    if (saved && /^[a-f0-9-]{36}$/i.test(saved.token) && reusableVisit(saved, now)) return saved;
  } catch { /* Storage can be unavailable in private browsers. */ }
  const params = new URLSearchParams(window.location.search);
  const visit: Visit = { token: crypto.randomUUID(), source: campaignSource(params), ref: cleanCode(params.get('ref')), seen: now, started: now };
  saveVisit(visit);
  return visit;
}
function saveVisit(visit: Visit) {
  try { sessionStorage.setItem(KEY, JSON.stringify(visit)); } catch { /* No persistent identifier required. */ }
}
let active: Visit | null = null;
let initialRequest: Promise<unknown> | null = null;
async function send(action: 'start' | 'pulse' | 'leave') {
  if (!active || !navigator.onLine) return Promise.resolve();
  if (action === 'leave') {
    const url = import.meta.env['VITE_SUPABASE_URL'];
    const key = import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY'];
    if (url && key) {
      await fetch(`${url.replace(/\/$/, '')}/rest/v1/rpc/record_campaign_visit`, {
        method: 'POST', keepalive: true,
        headers: { apikey: key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ _token: active.token, _source: active.source, _ref: active.ref, _action: action }),
      });
      return;
    }
  }
  return supabase.rpc('record_campaign_visit', { _token: active.token, _source: active.source, _ref: active.ref, _action: action }).then(({ error }) => {
    if (error) throw error;
  });
}
export function observeCampaignVisits() {
  active = currentVisit();
  const start = () => { initialRequest = send('start').catch(() => undefined); };
  start();
  const pulse = () => {
    if (document.visibilityState !== 'visible') return;
    if (active && !reusableVisit(active, Date.now())) { active = currentVisit(); start(); }
    if (active) { active.seen = Date.now(); saveVisit(active); }
    void send('pulse').catch(() => undefined);
  };
  const leave = () => { void send('leave').catch(() => undefined); };
  const timer = window.setInterval(pulse, 60000);
  window.addEventListener('online', start);
  window.addEventListener('pageshow', pulse);
  window.addEventListener('pagehide', leave);
  document.addEventListener('visibilitychange', pulse);
  return () => {
    clearInterval(timer);
    window.removeEventListener('online', start);
    window.removeEventListener('pageshow', pulse);
    window.removeEventListener('pagehide', leave);
    document.removeEventListener('visibilitychange', pulse);
  };
}
export async function signupCampaignMetadata() {
  if (!active) active = currentVisit();
  if (!reusableVisit(active, Date.now())) active = currentVisit();
  // Retry at signup: telemetry must never prevent account creation.
  await Promise.race([initialRequest ?? Promise.resolve(), new Promise(resolve => setTimeout(resolve, 2000))]);
  await Promise.race([send('start').catch(() => undefined), new Promise(resolve => setTimeout(resolve, 2000))]);
  return { campaign_visit: active.token };
}