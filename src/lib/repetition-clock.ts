/** Short device-local cues, deliberately separate from success/error rewards. */
let clockAudio: AudioContext | undefined;
export function unlockRepetitionClock() {
  try {
    clockAudio ??= new AudioContext();
    void clockAudio.resume().catch(() => {});
  } catch { /* The visual clock remains usable on devices without Web Audio. */ }
}
export function repetitionCue(ended = false) {
  const audio = clockAudio;
  if (!audio || audio.state !== 'running') return;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.value = ended ? 440 : 900;
  const start = audio.currentTime;
  const length = ended ? 0.22 : 0.035;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(ended ? 0.07 : 0.035, start + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + length + 0.01);
}
