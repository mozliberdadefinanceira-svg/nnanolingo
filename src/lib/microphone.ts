/**
 * One hardware owner across recognition, offline practice and saved voice capsules.
 * A new request always wins: the previous owner is told to stop, so a leftover
 * capture can never lock the microphone forever.
 */
let owner: { token: symbol; preempt?: (() => void) | undefined } | null = null;
export function acquireMicrophone(preempt?: () => void): () => void {
  const previous = owner;
  const token = Symbol("microphone");
  owner = { token, preempt };
  if (previous) { try { previous.preempt?.(); } catch { /* best effort */ } }
  return () => {
    if (owner?.token !== token) return;
    owner = null;
    idleWaiters.splice(0).forEach((resume) => resume());
  };
}
const idleWaiters: Array<() => void> = [];
/** Resolves once nothing is recording. Background downloads wait on it, so they never starve the voice service of data. */
export function whenMicrophoneIdle(): Promise<void> {
  return owner ? new Promise((resolve) => { idleWaiters.push(resolve); }) : Promise.resolve();
}
export const microphoneBusy = () => owner !== null;
