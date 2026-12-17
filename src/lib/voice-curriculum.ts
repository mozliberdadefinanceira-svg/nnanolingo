import curriculumPack from './voice-pack-classes-8-16.json';
import classesTwoSevenPack from './voice-pack-classes-2-7.json';
import additionsPack from './voice-pack-sulafat-additions.json';
import foundationPack from './voice-pack-foundation.json';

/**
 * Sulafat takes for Classes 2–16 and the B1/B2 listening. About 8 MB of text, so it is loaded
 * on its own, after the first screen: sign-up and the welcome questions must not wait for it.
 */
// Additions come first so an earlier exact take always wins over a line recorded later.
export const CURRICULUM_ROWS = [...foundationPack, ...additionsPack, ...curriculumPack, ...classesTwoSevenPack];
