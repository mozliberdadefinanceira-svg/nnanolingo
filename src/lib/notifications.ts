import { LEVELS } from "./content";
import { startTopicId, topicPosition } from "./plans";
import type { Progress } from "./progress";

export type NotificationCategory = "study" | "sales" | "account";
export type NotificationKind =
  | "signup_1h" | "signup_1d" | "signup_3d" | "signup_7d"
  | "first_lesson_done" | "trial_ending_2d" | "trial_inactive_1d" | "trial_ended" | "promo_mz_3h" | "payment_abandoned"
  | "away_1d" | "away_2d" | "away_4d" | "away_7d" | "away_14d" | "away_monthly"
  | "daily_goal" | "review_due" | "progress_milestone"
  | "payment_approved" | "payment_rejected" | "lilas_released" | "lilas_adjusted"
  | "referral_pending" | "referral_available" | "plan_renewal_7d" | "plan_expired" | "admin_test" | "area_event";

export type NotificationLogSummary = { dedupeKey: string; kind: string; sentAt: string };
export type NotificationCandidate = {
  userId: string;
  name: string;
  country: string;
  createdAt: string;
  timezone: string;
  preferredHour: number;
  studyReminders: boolean;
  sales: boolean;
  account: boolean;
  lastActivityAt: string | null;
  progressUpdatedAt: string | null;
  progress: Progress;
  paidPlan: "free" | "basic" | "advanced" | "premium";
  planExpiresAt: string | null;
  trial: { started_at: string; expires_at: string; last_progress_at: string; revoked_at: string | null } | null;
  launchOfferExpiresAt: string | null;
  paymentCheckoutAt: string | null;
  latestPaymentAt: string | null;
  recentLogs: NotificationLogSummary[];
};

export type NotificationDraft = {
  kind: NotificationKind;
  category: NotificationCategory;
  dedupeKey: string;
  title: string;
  body: string;
  url: string;
  ttl: number;
  localDay: string | null;
};

type Copy = { title: string; bodies: readonly [string, string, string] };
const C = (title: string, ...bodies: readonly [string, string, string]): Copy => ({ title, bodies });

export const NOTIFICATION_COPY: Record<NotificationKind, Copy> = {
  signup_1h: C("A tua primeira aula está pronta", "{name}, a tua primeira aula grátis está pronta. Começa agora em 5 minutos! 🇬🇧", "{name}, reserva 5 minutos: a primeira aula grátis já te está à espera. 🇬🇧", "{name}, que tal começares hoje? A primeira aula grátis já está preparada. 🇬🇧"),
  signup_1d: C("Vem testar o teu inglês", "{name}, vem testar grátis e vê o teu inglês evoluir já na primeira aula.", "{name}, a primeira aula continua guardada para ti. Experimenta grátis hoje.", "{name}, um pequeno começo já mostra como podes evoluir. Faz a aula grátis."),
  signup_3d: C("Dez minutos já fazem diferença", "{name}, quem estuda 10 minutos por dia já se apresenta em inglês na primeira semana. Experimenta!", "{name}, dez minutinhos hoje podem ser o começo das tuas primeiras conversas em inglês.", "{name}, a tua rotina de inglês pode começar com só 10 minutos. Vamos experimentar?"),
  signup_7d: C("O teu acesso continua guardado", "{name}, o teu acesso grátis continua guardado. Vamos começar hoje?", "{name}, ainda podes abrir a primeira aula grátis e continuar daqui. Vamos?", "{name}, o NanoLingo guardou o teu lugar. Que tal fazeres a primeira aula hoje?"),
  first_lesson_done: C("Parabéns pela primeira aula! 🎉", "{name}, parabéns pela primeira aula! Continua com o plano Básico e tem todas as classes.", "{name}, já concluíste a primeira aula! 🎉 O plano Básico abre toda a tua trilha.", "{name}, o primeiro passo já está dado! Continua a aprender com todas as classes no plano Básico."),
  trial_ending_2d: C("O teu teste está a terminar", "{name}, faltam 2 dias do teu teste. Garante o teu plano e não percas o progresso.", "{name}, restam 2 dias de teste. Escolhe um plano e mantém a tua trilha aberta.", "{name}, o teste termina em 2 dias. O teu progresso pode continuar com um plano."),
  trial_inactive_1d: C("Um tópico mantém o teu teste", "{name}, faz um tópico hoje para manter o teu acesso grátis e continuar a avançar.", "{name}, que tal um tópico curto hoje? Assim manténs o teste e o teu ritmo.", "{name}, a próxima aula está pronta. Avança um tópico hoje no teu teste grátis."),
  trial_ended: C("O teu progresso está guardado", "{name}, o teu progresso está guardado. Ativa um plano e continua de onde paraste.", "{name}, podes retomar a aula onde paraste: escolhe um plano e mantém o progresso.", "{name}, o que aprendeste continua contigo. Ativa um plano para seguir em frente."),
  promo_mz_3h: C("A promoção termina em 3 horas", "{name}, faltam 3 horas: o Básico ainda sai por 150 MT em vez de 197 MT.", "{name}, restam 3 horas para o Básico por 150 MT; depois volta a 197 MT.", "{name}, aproveita nas próximas 3 horas: Básico por 150 MT em vez de 197 MT."),
  payment_abandoned: C("Falta só o comprovativo", "{name}, falta só enviar o comprovativo para libertar o teu plano.", "{name}, o teu plano fica pronto assim que enviares o comprovativo do pagamento.", "{name}, já escolheste o plano. Envia o comprovativo para concluir a ativação."),
  away_1d: C("Um bom dia com inglês ☀️", "{name}, bom dia! ☀️ Que tal 5 minutinhos de inglês antes do café?", "{name}, bom dia! Uma aula curta de inglês combina bem com o começo do dia.", "{name}, que tal abrires o dia com 5 minutos de inglês? A próxima aula espera por ti."),
  away_2d: C("A Teacher Nano está à tua espera 💜", "{name}, a Teacher Nano está com saudades tuas! 💜 A tua próxima aula está à tua espera.", "{name}, a Teacher Nano guardou a tua próxima aula. Vamos conversar um pouco hoje?", "{name}, uma aula curta com a Teacher Nano é uma boa forma de voltares ao ritmo. 💜"),
  away_4d: C("O teu próximo objetivo aproxima-se", "{name}, cada dia de inglês aproxima-te de um emprego melhor. Volta hoje, é rapidinho!", "{name}, uma aula curta hoje é mais um passo para as oportunidades que procuras.", "{name}, o teu sonho continua válido. Retoma o inglês por alguns minutos hoje."),
  away_7d: C("O que aprendeste merece continuar 📚", "{name}, já aprendeste {palavras} palavras. Faz uma revisão rápida e mantém esse progresso! 📚", "{name}, as {palavras} palavras que aprendeste podem ganhar vida numa revisão curta.", "{name}, tens {palavras} palavras no teu percurso. Vamos revê-las por alguns minutos? 📚"),
  away_14d: C("O teu lugar continua guardado", "{name}, sentimos a tua falta. O teu lugar no NanoLingo continua guardado. Vamos recomeçar?", "{name}, podes recomeçar com calma: a tua aula e o teu lugar continuam guardados.", "{name}, uma aula curta pode ser um novo começo. O NanoLingo continua à tua espera."),
  away_monthly: C("Vamos retomar o teu inglês?", "{name}, o teu percurso continua guardado. Que tal uma aula curta este mês?", "{name}, uma pequena revisão pode reabrir a tua trilha. Vamos continuar de onde paraste?", "{name}, o NanoLingo lembra-se do teu progresso. Volta para uma aula leve quando puderes."),
  daily_goal: C("A meta de hoje está perto 🇬🇧", "{name}, faltam {n} tópicos para a meta de hoje. Bora, são só 10 minutos! 🇬🇧", "{name}, hoje faltam {n} tópicos para a meta. Uma aula curta já ajuda.", "{name}, a meta de hoje precisa de mais {n} tópicos. Vamos fazer isso juntos? 🇬🇧"),
  review_due: C("Uma revisão rápida para ti 📚", "{name}, tens {n} palavras para rever antes que te esqueças.", "{name}, uma revisão curta ajuda a conservar as {n} palavras pendentes.", "{name}, há {n} palavras prontas para revisão. Alguns minutos chegam para começar."),
  progress_milestone: C("Falta pouco para o próximo certificado", "{name}, já aprendeste {palavras} palavras! Falta pouco para o certificado da Classe {n}.", "{name}, a Classe {n} está quase concluída e já tens {palavras} palavras aprendidas!", "{name}, o certificado da Classe {n} está mais perto. Continua com as tuas {palavras} palavras!"),
  payment_approved: C("Pagamento aprovado! 🎉", "{name}, pagamento aprovado! O teu plano {plano} já está ativo e as {lilas} Lilas também. 🎉", "{name}, o plano {plano} está ativo e recebeste {lilas} Lilas. Bom estudo! 🎉", "{name}, está tudo pronto: plano {plano} ativo e {lilas} Lilas na tua carteira. 🎉"),
  payment_rejected: C("Detalhes do teu pagamento", "{name}, o teu pagamento não foi aprovado: {motivo}. Toca para ver os detalhes.", "{name}, precisamos rever o pagamento: {motivo}. Abre os detalhes para continuar.", "{name}, o pagamento não foi confirmado. Motivo: {motivo}. Podes consultar os detalhes aqui."),
  lilas_released: C("As tuas Lilas chegaram", "{name}, as tuas {n} Lilas foram libertadas. A Teacher Nano está à tua espera!", "{name}, recebeste {n} Lilas. Que tal continuares a conversa com a Teacher Nano?", "{name}, já tens mais {n} Lilas disponíveis para aprender com a Teacher Nano!"),
  lilas_adjusted: C("Saldo de Lilas atualizado", "{name}, o teu saldo de Lilas foi atualizado: {motivo}.", "{name}, houve uma atualização nas tuas Lilas: {motivo}.", "{name}, abre a tua carteira: as Lilas foram atualizadas. Motivo: {motivo}."),
  referral_pending: C("O teu convidado chegou 🎁", "{name}, o teu amigo entrou! Tens uma comissão pendente.", "{name}, o teu convite funcionou! A tua comissão está pendente de confirmação.", "{name}, um amigo começou pelo teu convite. A comissão já aparece como pendente."),
  referral_available: C("Comissão disponível 💰", "{name}, a tua comissão já está disponível. 💰", "{name}, a comissão do teu convidado foi confirmada e já está disponível. 💰", "{name}, boas notícias: já podes consultar a tua comissão disponível. 💰"),
  plan_renewal_7d: C("O teu plano vence em 7 dias", "{name}, o teu plano vence em 7 dias. Renova para manter o acesso.", "{name}, restam 7 dias de plano. Um novo comprovativo mantém a tua trilha aberta.", "{name}, prepara a renovação: o plano termina em 7 dias e o progresso fica guardado."),
  plan_expired: C("O teu progresso continua guardado", "{name}, o teu plano terminou. O progresso está guardado: renova para continuar.", "{name}, renova o plano para voltares às aulas; tudo o que aprendeste está guardado.", "{name}, o plano chegou ao fim, mas o teu percurso não se perdeu. Renova quando puderes."),
  area_event: C("Aviso NanoLingo", "{name}, tens um novo aviso no NanoLingo.", "{name}, há uma novidade à tua espera.", "{name}, abre o NanoLingo para ver o aviso."),
  admin_test: C("Teste de notificação NanoLingo", "{name}, este é um teste: as notificações estão ligadas neste aparelho.", "{name}, teste concluído: o NanoLingo já pode avisar-te aqui.", "{name}, esta mensagem confirma que o aviso chegou ao teu aparelho."),
};

const URLS: Partial<Record<NotificationKind, string>> = {
  first_lesson_done: "/planos", trial_ending_2d: "/planos", trial_ended: "/planos", promo_mz_3h: "/planos",
  payment_abandoned: "/planos", payment_approved: "/", payment_rejected: "/planos", lilas_released: "/teacher-nano",
  lilas_adjusted: "/lilas", referral_pending: "/convidar", referral_available: "/convidar", plan_renewal_7d: "/planos", plan_expired: "/planos",
  daily_goal: "/", review_due: "/revisao", admin_test: "/definicoes",
};

export function localParts(date: Date, timezone: string): { day: string; hour: number; minute: number; month: string } {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(date);
    const get = (type: string) => parts.find(part => part.type === type)?.value ?? "0";
    return { day: `${get("year")}-${get("month")}-${get("day")}`, month: `${get("year")}-${get("month")}`, hour: Number(get("hour")), minute: Number(get("minute")) };
  } catch {
    return localParts(date, "Africa/Maputo");
  }
}

export function notificationHoursAllowed(date: Date, timezone: string): boolean {
  const hour = localParts(date, timezone).hour;
  return hour >= 8 && hour <= 21;
}

function dayNumber(day: string): number { return Math.floor(Date.parse(`${day}T00:00:00Z`) / 86400000); }
export function calendarDaysBetween(earlier: string, later: string): number { return dayNumber(later) - dayNumber(earlier); }
function elapsed(now: Date, at: string): number { return now.getTime() - Date.parse(at); }
function firstName(name: string): string { return name.trim().split(/\s+/)[0] || "Olá"; }

export function notificationTopic(progress: Progress): { id: string; title: string } {
  const start = startTopicId(progress.profile?.level);
  const topic = LEVELS.flatMap(level => level.topics).find(item => topicPosition(item.id) >= topicPosition(start) && !progress.topicsDone.includes(item.id));
  const fallback = LEVELS.flatMap(level => level.topics).find(item => item.id === start) ?? LEVELS[0]?.topics[0];
  const selected = topic ?? fallback;
  return selected ? { id: selected.id, title: selected.title } : { id: "1.1", title: "Cumprimentos" };
}

export function dailyTopicCount(progress: Progress, day: string): number {
  const recorded = progress.topicDays?.[day];
  if (recorded) return new Set(recorded).size;
  return progress.lastDay === day ? 1 : 0;
}

export function dueReviewCount(progress: Progress, day: string): number {
  return Object.values(progress.words).filter(stat => stat.status === "red" || (!!stat.due && stat.due <= day)).length;
}

export function wordsLearned(progress: Progress): number {
  return new Set([...Object.keys(progress.words), ...LEVELS.flatMap(level => level.topics.filter(topic => progress.topicsDone.includes(topic.id)).flatMap(topic => topic.words.map(word => word.id)))]).size;
}

function milestone(progress: Progress): number | null {
  for (const level of LEVELS) {
    const total = level.topics.length;
    const done = level.topics.filter(topic => progress.topicsDone.includes(topic.id)).length;
    if (total >= 3 && total - done > 0 && total - done <= 2) return level.n;
  }
  return null;
}

function draft(candidate: NotificationCandidate, kind: NotificationKind, now: Date, options?: { dedupeKey?: string; variables?: Record<string, string | number>; localDay?: string | null; ttl?: number; url?: string; random?: number }): NotificationDraft {
  const copy = NOTIFICATION_COPY[kind];
  const topic = notificationTopic(candidate.progress);
  const variables: Record<string, string | number> = { name: firstName(candidate.name), aula: topic.title, palavras: wordsLearned(candidate.progress), ...options?.variables };
  const variant = Math.min(2, Math.floor((options?.random ?? Math.random()) * 3));
  const render = (text: string) => text.replace(/\{([a-z]+)\}/gi, (_match, key: string) => String(variables[key] ?? ""));
  const local = localParts(now, candidate.timezone);
  const category: NotificationCategory = ["payment_approved", "payment_rejected", "lilas_released", "lilas_adjusted", "referral_pending", "referral_available", "plan_renewal_7d", "plan_expired", "admin_test", "area_event"].includes(kind) ? "account" : ["away_1d", "away_2d", "away_4d", "away_7d", "away_14d", "away_monthly", "daily_goal", "review_due", "progress_milestone"].includes(kind) ? "study" : "sales";
  return {
    kind, category,
    dedupeKey: options?.dedupeKey ?? `${kind}:${local.day}`,
    title: copy.title,
    body: render(copy.bodies[variant] ?? copy.bodies[0]),
    url: options?.url ?? URLS[kind] ?? `/licao/${topic.id}`,
    ttl: options?.ttl ?? 86400,
    localDay: options?.localDay === undefined ? (category === "account" ? null : local.day) : options.localDay,
  };
}

export function accountNotification(candidate: Pick<NotificationCandidate, "name" | "timezone"> & Partial<NotificationCandidate>, kind: NotificationKind, dedupeKey: string, variables: Record<string, string | number> = {}, now = new Date(), random?: number): NotificationDraft {
  const base = candidate as NotificationCandidate;
  return draft(base, kind, now, { dedupeKey, variables, localDay: null, ttl: kind === "payment_approved" || kind === "payment_rejected" ? 259200 : 86400, ...(random === undefined ? {} : { random }) });
}

function accountSchedule(candidate: NotificationCandidate, now: Date): NotificationDraft[] {
  if (!candidate.account || !candidate.planExpiresAt) return [];
  const remaining = Date.parse(candidate.planExpiresAt) - now.getTime();
  if (remaining > 0 && remaining <= 7 * 86400000 && candidate.paidPlan !== "free") {
    return [draft(candidate, "plan_renewal_7d", now, { dedupeKey: `plan_renewal_7d:${candidate.planExpiresAt}`, localDay: null, url: "/planos" })];
  }
  if (remaining <= 0 && remaining >= -86400000) {
    return [draft(candidate, "plan_expired", now, { dedupeKey: `plan_expired:${candidate.planExpiresAt}`, localDay: null, url: "/planos", ttl: 259200 })];
  }
  return [];
}

/** Pure scheduler policy: one study/sale per local day, with account notices independent. */
export function scheduledNotifications(candidate: NotificationCandidate, now = new Date(), random = Math.random): NotificationDraft[] {
  if (!notificationHoursAllowed(now, candidate.timezone)) return [];
  const local = localParts(now, candidate.timezone);
  const used = new Set(candidate.recentLogs.map(log => log.dedupeKey));
  const fresh = (item: NotificationDraft) => !used.has(item.dedupeKey);
  const accounts = accountSchedule(candidate, now).filter(fresh);
  const todayUsed = candidate.recentLogs.some(log => localParts(new Date(log.sentAt), candidate.timezone).day === local.day && !/^(payment_|lilas_|referral_|plan_|admin_test|area_event)/.test(log.kind));
  if (todayUsed) return accounts;
  const lastActivity = [candidate.lastActivityAt, candidate.progressUpdatedAt].filter((value): value is string => !!value).sort().at(-1) ?? null;
  const away = lastActivity ? Math.max(0, calendarDaysBetween(localParts(new Date(lastActivity), candidate.timezone).day, local.day)) : 0;
  const paid = candidate.paidPlan !== "free";
  const topicsDone = candidate.progress.topicsDone.length;
  const started = topicsDone > 0 || Object.keys(candidate.progress.words).length > 0;
  const preferred = local.hour === candidate.preferredHour;
  const ttlDay = Math.max(60, ((23 - local.hour) * 60 + (59 - local.minute)) * 60);
  let selected: NotificationDraft | null = null;
  const choose = (kind: NotificationKind, options?: Parameters<typeof draft>[3]) => {
    const item = draft(candidate, kind, now, { ...options, random: random() });
    if (fresh(item)) selected = item;
  };

  // Trial expiry and launch promotion outrank absence and ordinary sales.
  if (!paid && candidate.sales && candidate.trial && !candidate.trial.revoked_at) {
    const left = Date.parse(candidate.trial.expires_at) - now.getTime();
    if (left > 0 && left <= 2 * 86400000) choose("trial_ending_2d", { dedupeKey: `trial_ending_2d:${candidate.trial.expires_at}`, url: "/planos" });
  }
  if (!selected && !paid && candidate.sales && candidate.country === "MZ" && candidate.launchOfferExpiresAt) {
    const left = Date.parse(candidate.launchOfferExpiresAt) - now.getTime();
    if (left > 0 && left <= 3 * 3600000) choose("promo_mz_3h", { dedupeKey: `promo_mz_3h:${candidate.launchOfferExpiresAt}`, ttl: Math.max(60, Math.floor(left / 1000)), url: "/planos" });
  }
  if (!selected && candidate.studyReminders && away > 0) {
    if (away === 1 && local.hour === 8) choose("away_1d", { ttl: ttlDay });
    else if (away === 2 && preferred) choose("away_2d");
    else if (away === 4 && preferred) choose("away_4d");
    else if (away === 7 && preferred) choose("away_7d", { variables: { palavras: wordsLearned(candidate.progress) } });
    else if (away === 14 && preferred) choose("away_14d");
    else if (away > 14 && preferred) {
      const monthly = `away_monthly:${local.month}`;
      const recentMonthly = candidate.recentLogs.some(log => log.kind === "away_monthly" && now.getTime() - Date.parse(log.sentAt) < 30 * 86400000);
      if (!recentMonthly) choose("away_monthly", { dedupeKey: monthly });
    }
  }
  if (!selected && !paid && candidate.sales) {
    if (candidate.trial?.revoked_at || (candidate.trial && Date.parse(candidate.trial.expires_at) <= now.getTime())) {
      const end = candidate.trial.revoked_at ?? candidate.trial.expires_at;
      choose("trial_ended", { dedupeKey: `trial_ended:${end}`, url: "/planos", ttl: 259200 });
    } else if (candidate.trial && elapsed(now, candidate.trial.last_progress_at) >= 86400000) {
      choose("trial_inactive_1d", { variables: { aula: notificationTopic(candidate.progress).title } });
    } else if (topicsDone > 0 && lastActivity && elapsed(now, lastActivity) <= 86400000) {
      choose("first_lesson_done", { dedupeKey: `first_lesson_done:${candidate.progress.topicsDone[0] ?? "done"}`, url: "/planos", ttl: 259200 });
    } else if (!started && elapsed(now, candidate.createdAt) >= 7 * 86400000) choose("signup_7d", { dedupeKey: "signup_7d" });
    else if (topicsDone === 0 && elapsed(now, candidate.createdAt) >= 3 * 86400000) choose("signup_3d", { dedupeKey: "signup_3d" });
    else if (topicsDone === 0 && elapsed(now, candidate.createdAt) >= 86400000) choose("signup_1d", { dedupeKey: "signup_1d" });
    else if (!started && elapsed(now, candidate.createdAt) >= 3600000) choose("signup_1h", { dedupeKey: "signup_1h" });
    else if (candidate.paymentCheckoutAt && elapsed(now, candidate.paymentCheckoutAt) >= 2 * 3600000 && (!candidate.latestPaymentAt || Date.parse(candidate.latestPaymentAt) < Date.parse(candidate.paymentCheckoutAt))) {
      choose("payment_abandoned", { dedupeKey: `payment_abandoned:${candidate.paymentCheckoutAt}`, url: "/planos" });
    }
  }
  if (!selected && candidate.studyReminders && preferred) {
    const classNumber = milestone(candidate.progress);
    const reviews = dueReviewCount(candidate.progress, local.day);
    const reviewCountThisWeek = candidate.recentLogs.filter(log => log.kind === "review_due" && now.getTime() - Date.parse(log.sentAt) < 7 * 86400000).length;
    if (classNumber !== null) choose("progress_milestone", { dedupeKey: `progress_milestone:${classNumber}`, variables: { n: classNumber, palavras: wordsLearned(candidate.progress) }, url: `/licao/${notificationTopic(candidate.progress).id}` });
    else if (reviews >= 5 && reviewCountThisWeek < 2) choose("review_due", { variables: { n: reviews }, url: "/revisao" });
    else {
      const count = dailyTopicCount(candidate.progress, local.day);
      if (count < 2) choose("daily_goal", { variables: { n: 2 - count }, ttl: ttlDay, url: `/licao/${notificationTopic(candidate.progress).id}` });
    }
  }
  if (selected && !fresh(selected)) selected = null;
  return selected ? [...accounts, selected] : accounts;
}
