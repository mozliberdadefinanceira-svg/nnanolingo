import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { dailyTopicCount, dueReviewCount, localParts, notificationTopic } from "@/lib/notifications";
import { useProgress } from "@/lib/progress";
import { useLessonAccess } from "@/lib/lesson-access-query";
import { freeTrialActive } from "@/lib/free-trial";

/** Device-local reminders remain available without internet; no push or native alarm is promised. */
export function LocalDailyReminders() {
  const progress = useProgress();
  const access = useLessonAccess();
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update(); window.addEventListener("online", update); window.addEventListener("offline", update);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);
  if (!offline) return null;
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "Africa/Maputo";
  const day = localParts(new Date(), zone).day;
  const remaining = Math.max(0, 2 - dailyTopicCount(progress, day));
  const reviews = dueReviewCount(progress, day);
  const trial = access.data?.trial;
  const ending = trial && freeTrialActive(trial, access.now.getTime()) && Date.parse(trial.expires_at) - access.now.getTime() <= 2 * 86400000;
  if (!remaining && !reviews && !ending) return null;
  return <aside aria-label="Lembretes offline" className="mb-4 rounded-2xl border border-primary/25 bg-secondary p-3 text-sm">
    <p className="font-bold">O teu plano de hoje, mesmo sem internet</p>
    {remaining > 0 && <p className="mt-1">Faltam {remaining} {remaining === 1 ? "tópico" : "tópicos"} para a meta de hoje. <Link to="/licao/$id" params={{ id: notificationTopic(progress).id }} className="font-bold text-primary underline">Continuar a aula</Link></p>}
    {reviews > 0 && <p className="mt-1">Tens {reviews} {reviews === 1 ? "palavra" : "palavras"} para rever. <Link to="/revisao" className="font-bold text-primary underline">Rever agora</Link></p>}
    {ending && <p className="mt-1">O teu teste grátis está a acabar. O prazo continua guardado neste aparelho.</p>}
  </aside>;
}
