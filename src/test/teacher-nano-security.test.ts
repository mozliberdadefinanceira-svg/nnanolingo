import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { readRecentTeacherHistory } from '@/lib/teacher-nano-history';
import { measureTeacherRecording, teacherPcmWav, teacherWavSpeechSeconds, TEACHER_SAMPLE_RATE } from '@/lib/teacher-nano-audio';
const speech = (seconds: number) => new Float32Array(Math.round(seconds * TEACHER_SAMPLE_RATE)).fill(0.2);
describe('Teacher Nano security rules', () => {
  it('fetches the latest 30 messages and presents them chronologically', async () => {
    const messages = Array.from({ length: 50 }, (_, i) => ({ id: `${i}`, role: i % 2 ? 'assistant' : 'user', content: `message ${i}`, created_at: `${i}` }));
    let descending = false;
    const query = { select: vi.fn().mockReturnThis(), eq: vi.fn().mockReturnThis(), order: vi.fn((_field, options) => { descending = options.ascending === false; return query; }), limit: vi.fn(async (count) => ({ data: (descending ? [...messages].reverse() : messages).slice(0, count), error: null })) };
    const client = { from: vi.fn(() => query) } as unknown as SupabaseClient<Database>;
    const result = await readRecentTeacherHistory(client, 'student', 'thread');
    expect(result).toHaveLength(30); expect(result[0]?.content).toBe('message 20'); expect(result.at(-1)?.content).toBe('message 49');
    expect(query.eq).toHaveBeenCalledWith('user_id', 'student'); expect(query.eq).toHaveBeenCalledWith('thread_id', 'thread');
  });
  it('measures actual voiced samples, excludes silence and never uses browser timing', () => {
    const samples = new Float32Array(TEACHER_SAMPLE_RATE * 3); samples.set(speech(1), TEACHER_SAMPLE_RATE);
    const result = measureTeacherRecording(teacherPcmWav(samples));
    expect(result.seconds).toBe(1); expect(teacherWavSpeechSeconds(result.bytes)).toBe(1);
    expect(measureTeacherRecording(teacherPcmWav(speech(60))).seconds).toBe(60);
  });
  it('rejects forged sample rates, compressed bytes, truncated payloads and empty audio', () => {
    const forged = teacherPcmWav(speech(1)); new DataView(forged.buffer).setUint32(24, 48000, true);
    expect(() => measureTeacherRecording(forged)).toThrow();
    expect(() => measureTeacherRecording(new Uint8Array(1000))).toThrow();
    expect(() => measureTeacherRecording(teacherPcmWav(speech(1)).subarray(0, 80))).toThrow();
    expect(() => measureTeacherRecording(teacherPcmWav(new Float32Array(TEACHER_SAMPLE_RATE)))).toThrow();
  });
});
