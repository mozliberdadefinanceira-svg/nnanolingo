/** Fixed-rate PCM is verified and measured on the server; client timing is never a billing input. */
export const TEACHER_SAMPLE_RATE = 16000;
export function teacherPcmWav(samples: Float32Array, sampleRate = TEACHER_SAMPLE_RATE) {
  const bytes = new Uint8Array(44 + samples.length * 2);
  const view = new DataView(bytes.buffer);
  const label = (at: number, text: string) => { for (let i = 0; i < text.length; i++) bytes[at + i] = text.charCodeAt(i); };
  label(0, 'RIFF'); view.setUint32(4, bytes.length - 8, true); label(8, 'WAVE'); label(12, 'fmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true); view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true); view.setUint16(34, 16, true); label(36, 'data'); view.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => view.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, s)) * 32767), true));
  return bytes;
}
function wavSamples(bytes: Uint8Array, fixedRate: boolean) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const label = (at: number) => String.fromCharCode(...bytes.slice(at, at + 4));
  if (bytes.length < 44 || label(0) !== 'RIFF' || label(8) !== 'WAVE' || view.getUint32(4, true) !== bytes.length - 8) throw new Error('Invalid PCM recording');
  let rate = 0, dataAt = 0, size = 0;
  for (let at = 12; at + 8 <= bytes.length;) {
    const length = view.getUint32(at + 4, true);
    if (at + 8 + length > bytes.length) throw new Error('Truncated PCM recording');
    if (label(at) === 'fmt ') {
      if (length < 16 || view.getUint16(at + 8, true) !== 1 || view.getUint16(at + 10, true) !== 1 || view.getUint16(at + 22, true) !== 16) throw new Error('Unsupported PCM recording');
      rate = view.getUint32(at + 12, true);
      if (view.getUint32(at + 16, true) !== rate * 2 || view.getUint16(at + 20, true) !== 2) throw new Error('Invalid PCM rate');
    }
    if (label(at) === 'data') { if (dataAt) throw new Error('Multiple PCM tracks'); dataAt = at + 8; size = length; }
    at += 8 + length + (length % 2);
  }
  if (!dataAt || size % 2 || rate < 8000 || rate > 48000 || (fixedRate && rate !== TEACHER_SAMPLE_RATE)) throw new Error('Invalid PCM recording');
  const samples = new Float32Array(size / 2);
  for (let i = 0; i < samples.length; i++) samples[i] = view.getInt16(dataAt + i * 2, true) / 32768;
  return { samples, rate };
}
/** Keep voiced 20ms windows only; measured samples are exactly the audio sent for transcription. */
export function measureTeacherRecording(bytes: Uint8Array) {
  const { samples, rate } = wavSamples(bytes, true);
  if (samples.length > rate * 120) throw new Error('Recording too long');
  const kept: Float32Array[] = [];
  const window = Math.round(rate * 0.02);
  for (let at = 0; at < samples.length; at += window) {
    const frame = samples.subarray(at, at + window);
    let energy = 0;
    for (const s of frame) energy += s * s;
    if (Math.sqrt(energy / frame.length) >= 0.012) kept.push(frame);
  }
  const count = kept.reduce((sum, frame) => sum + frame.length, 0);
  if (!count) throw new Error('Empty recording');
  const voiced = new Float32Array(count);
  let at = 0; for (const frame of kept) { voiced.set(frame, at); at += frame.length; }
  return { seconds: count / rate, bytes: teacherPcmWav(voiced) };
}
export function teacherWavSpeechSeconds(bytes: Uint8Array) {
  const { samples, rate } = wavSamples(bytes, false);
  const window = Math.round(rate * 0.02);
  let count = 0;
  for (let at = 0; at < samples.length; at += window) {
    const frame = samples.subarray(at, at + window);
    let energy = 0; for (const s of frame) energy += s * s;
    if (Math.sqrt(energy / frame.length) >= 0.012) count += frame.length;
  }
  return count / rate;
}
/** Resample captured audio to the one accepted upload format; server revalidates every byte. */
export async function teacherRecordingWav(blob: Blob) {
  const context = new AudioContext();
  try {
    const audio = await context.decodeAudioData(await blob.arrayBuffer());
    if (audio.duration > 120) throw new Error('A gravação ficou demasiado longa. Grava até dois minutos.');
    const offline = new OfflineAudioContext(1, Math.ceil(audio.duration * TEACHER_SAMPLE_RATE), TEACHER_SAMPLE_RATE);
    const source = offline.createBufferSource(); source.buffer = audio; source.connect(offline.destination); source.start();
    const rendered = await offline.startRendering();
    return teacherPcmWav(rendered.getChannelData(0));
  } finally { await context.close(); }
}
