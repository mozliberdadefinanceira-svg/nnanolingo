/**
 * What the app may load, and when. A new account must reach the welcome questions at once, so the
 * heavy work (lesson recordings catalog, offline downloads) waits until it cannot delay a first screen.
 */

/** Screens that never play lesson lines: they open without waiting for the Sulafat catalogs. */
const NO_LESSON_VOICES = [/^\/auth$/, /^\/boas-vindas$/, /^\/administracao(\/|$)/, /^\/planos$/, /^\/parceiros$/, /^\/convidar$/];
export const needsCurriculumVoices = (pathname: string) => !NO_LESSON_VOICES.some((rule) => rule.test(pathname));

/** Sign-up, the welcome questions and the placement test or conversation: nothing may compete with them for the connection. */
const ONBOARDING = [/^\/auth$/, /^\/boas-vindas$/, /^\/teste-de-nivel$/, /^\/entrevista-de-nivel$/];
/** Offline downloads start only once the welcome questions are answered and the learner has left onboarding. */
export const offlinePreparationAllowed = (state: { pathname: string; hasProfile: boolean }) =>
  state.hasProfile && !ONBOARDING.some((rule) => rule.test(state.pathname));

/** Pause after a screen opens before background downloads begin, so its own files arrive first. */
export const BACKGROUND_START_MS = 4000;
