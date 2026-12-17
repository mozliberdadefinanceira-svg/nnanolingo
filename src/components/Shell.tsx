import { Link } from "@tanstack/react-router";
import { Home, MessageCircle, Gamepad2, CalendarCheck, Settings, GraduationCap } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { FirstVisitGuide } from "@/components/FirstVisitGuide";
import { AdminLink } from "@/components/AdminLink";
import { UnreadBadge } from "@/components/AreaInbox";
import { AppNotifications } from "@/components/AppNotifications";
import { PaymentNotice } from "@/components/PaymentNotice";
import { useProgress } from "@/lib/progress";
import { setSpeechPace } from "@/lib/speech-pace";
import { InstallBanner } from "@/components/InstallApp";
import { PushPermissionCard } from "@/components/PushPermissionCard";
import { LocalDailyReminders } from "@/components/LocalDailyReminders";

export function Shell({ children, nav = true, fullScreen = false, guide = true, payments = true }: { children: ReactNode; nav?: boolean; fullScreen?: boolean; guide?: boolean; /** "status" keeps payment decisions but hides the "no plan yet" bar. */ payments?: boolean | "status" }) {
  const [missingVoice, setMissingVoice] = useState(false);
  const progress = useProgress();
  const pace = progress.speechPace;
  useEffect(() => { setSpeechPace(pace); }, [pace]);
  useEffect(() => {
    const onVoice = (event: Event) => {
      if (event instanceof CustomEvent) setMissingVoice(event.detail === false);
    };
    window.addEventListener("nanolingo:portuguese-voice", onVoice);
    return () => window.removeEventListener("nanolingo:portuguese-voice", onVoice);
  }, []);
  const item = "flex flex-col items-center gap-0.5 text-xs font-semibold text-muted-foreground [&.active]:text-primary";
  return (
    <div className={fullScreen ? "mx-auto flex h-dvh max-h-dvh max-w-md flex-col overflow-hidden bg-background" : "mx-auto flex min-h-screen max-w-md flex-col bg-background"}>
      {!fullScreen && progress.profile && <InstallBanner />}
      <main className={fullScreen ? "flex min-h-0 flex-1 flex-col px-4 pb-3 pt-3" : "flex flex-1 flex-col px-5 pb-24 pt-3"}>
        {missingVoice && <p role="alert" className="mb-4 border-l-4 border-primary bg-secondary p-3 text-sm text-secondary-foreground">Não encontrei uma voz portuguesa neste aparelho. Nas definições de voz do aparelho, ativa português (Portugal ou Brasil) e depois toca em Ouvir novamente. Podes continuar com as mensagens na tela.</p>}
        {nav && <AdminLink />}
        {guide && <FirstVisitGuide />}{payments && <PaymentNotice statusOnly={payments === "status"} />}{nav && <AppNotifications />}{nav && <LocalDailyReminders />}{nav && <PushPermissionCard />}{children}
      </main>
      {nav && (
        <nav className="fixed inset-x-0 bottom-0 mx-auto flex max-w-md justify-around border-t border-border bg-card/95 py-3 backdrop-blur">
          <Link to="/" className={item} activeOptions={{ exact: true }}><Home className="h-6 w-6" />Início</Link>
          <Link to="/teacher-nano" className={item}><GraduationCap className="h-6 w-6" />Teacher</Link>
          <Link to="/dialogos" className={item}><MessageCircle className="h-6 w-6" />Diálogos</Link>
          <Link to="/jogos" className={item}><Gamepad2 className="h-6 w-6" />Jogos</Link>
          <Link to="/coisas" className={item}><CalendarCheck className="h-6 w-6" />Exercícios</Link>
          <Link to="/definicoes" className={`${item} relative`}><Settings className="h-6 w-6" /><UnreadBadge area="partner" className="absolute -top-1.5 left-1/2 ml-1" />Definições</Link>
        </nav>
      )}
    </div>
  );
}

export function Dot({ s }: { s?: "green" | "yellow" | "red" | undefined }) {
  return <span>{s === "green" ? "🟢" : s === "red" ? "🔴" : s === "yellow" ? "🟡" : "⚪"}</span>;
}
