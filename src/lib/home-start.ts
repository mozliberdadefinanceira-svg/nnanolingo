import { guideSeen } from "./guidance";
import type { Progress } from "./progress";

/**
 * A new learner's home shows only the start button. The first tap on it is remembered in the synced
 * `guidesSeen` list, so the full home and its tabs stay open even when that first lesson is cancelled.
 */
export const HOME_OPENED = "home:started";
export const homeOpened = (p: Pick<Progress, "guidesSeen">) => (p.guidesSeen ?? []).includes(HOME_OPENED);
export const openHome = <T extends Pick<Progress, "guidesSeen">>(p: T): T => (homeOpened(p) ? p : { ...p, guidesSeen: guideSeen(p.guidesSeen, HOME_OPENED) });
