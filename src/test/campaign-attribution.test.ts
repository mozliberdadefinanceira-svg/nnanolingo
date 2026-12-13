import { beforeEach, describe, expect, it, vi } from 'vitest';
const rpc = vi.hoisted(() => vi.fn(async () => ({ error: null })));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc } }));
import { campaignLink, campaignSource, maputoDay, observeCampaignVisits, reusableVisit, signupCampaignMetadata } from '@/lib/campaign-attribution';

describe('campaign origin rules', () => {
  beforeEach(() => { sessionStorage.clear(); rpc.mockClear(); });
  it('identifies the explicit Meta tag', () => expect(campaignSource(new URLSearchParams('utm_source=meta'))).toBe('meta'));
  it('identifies the explicit TikTok tag', () => expect(campaignSource(new URLSearchParams('utm_source=tiktok'))).toBe('tiktok'));
  it('recognizes automatic Meta click marks without storing them', () => expect(campaignSource(new URLSearchParams('fbclid=example'))).toBe('meta'));
  it('recognizes automatic TikTok click marks', () => expect(campaignSource(new URLSearchParams('ttclid=example'))).toBe('tiktok'));
  it('counts untagged entries as direct', () => expect(campaignSource(new URLSearchParams())).toBe('direct'));
  it('keeps an explicit source ahead of automatic click marks', () => expect(campaignSource(new URLSearchParams('utm_source=tiktok&fbclid=example'))).toBe('tiktok'));
  it('builds the admin Meta link at the requested domain', () => expect(campaignLink('meta')).toBe('https://nanolingo.ducma.online/?utm_source=meta'));
  it('builds the admin TikTok link at the requested domain', () => expect(campaignLink('tiktok')).toBe('https://nanolingo.ducma.online/?utm_source=tiktok'));
  it('adds the partner code alongside the Meta origin', () => expect(campaignLink('meta', 'PARCEIRO')).toBe('https://nanolingo.ducma.online/?ref=PARCEIRO&utm_source=meta'));
  it('adds the partner code alongside the TikTok origin', () => expect(campaignLink('tiktok', 'PARCEIRO')).toBe('https://nanolingo.ducma.online/?ref=PARCEIRO&utm_source=tiktok'));
  it('uses the Mozambique day across midnight UTC', () => expect(maputoDay(new Date('2026-12-03T22:30:00Z'))).toBe('2026-12-04'));
  it('starts a new session at 30 minutes of inactivity', () => {
    expect(reusableVisit({ token: 'x', source: 'direct', ref: '', seen: 0, started: 0 }, 1800000)).toBe(false);
    expect(reusableVisit({ token: 'x', source: 'direct', ref: '', seen: 0, started: 0 }, 1799999)).toBe(true);
  });
  it('does not duplicate a visit when the root remounts or the page reloads', async () => {
    const stop = observeCampaignVisits();
    const first = await signupCampaignMetadata();
    stop();
    const stopAgain = observeCampaignVisits();
    const second = await signupCampaignMetadata();
    expect(first.campaign_visit).toBe(second.campaign_visit);
    expect(rpc).toHaveBeenCalledWith('record_campaign_visit', expect.objectContaining({ _token: first.campaign_visit, _action: 'start' }));
    stopAgain();
  });
  it('does not block signup when the visit collector fails', async () => {
    rpc.mockResolvedValueOnce({ error: new Error('offline') } as never);
    const stop = observeCampaignVisits();
    expect((await signupCampaignMetadata()).campaign_visit).toMatch(/^[\da-f-]{36}$/i);
    stop();
  });
});