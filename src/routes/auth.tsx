import { createFileRoute, useNavigate, useRouter, redirect } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { REFERRAL_KEY, cleanCode, referralFormState } from "@/lib/referral";
import { supabase } from "@/integrations/supabase/client";
import { COUNTRIES, authPassword, countryOf, guessCountry, limitNationalPhone, maxPhoneDigits, phoneLogin } from "@/lib/account";
import { authFormSchema } from "@/lib/auth-validation";
import { activateLocalAccount } from "@/lib/local-account";
import { update } from "@/lib/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Cloud, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { signupCampaignMetadata } from "@/lib/campaign-attribution";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [
    { title: "Entrar ou criar conta — NanoLingo" },
    { name: "description", content: "Escolhe o teu país, cria a conta NanoLingo com celular ou e-mail e guarda o progresso na nuvem." },
    { property: "og:title", content: "Entrar ou criar conta — NanoLingo" },
    { property: "og:description", content: "Conta NanoLingo com celular ou e-mail; o progresso fica guardado e sincronizado na nuvem." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  validateSearch: (search: Record<string, unknown>): { ref?: string; mode?: "login" | "signup"; from?: "sales" } => ({
    ...(typeof search["ref"] === "string" && cleanCode(search["ref"]) ? { ref: cleanCode(search["ref"]) } : {}),
    ...(search["mode"] === "login" || search["mode"] === "signup" ? { mode: search["mode"] } : {}),
    ...(search["from"] === "sales" ? { from: "sales" as const } : {}),
  }),
  beforeLoad: ({ search }) => { if (search.ref && search.from !== "sales") throw redirect({ to: "/", search: { ref: search.ref } }); },
  component: AuthPage,
});

type Mode = "signup" | "login";
type Method = "phone" | "email";
const COUNTRY_KEY = "nanolingo:country";
/** Survives the page remount that an account change triggers, so the form never reappears while the account opens. */
let entering = false;

function CloudSyncNote() {
  return (
    <div className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-primary/5 px-3 py-2 text-center" role="status">
      <Cloud className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      <p className="text-xs font-semibold text-muted-foreground">Entra com os dados ligados para conseguir salvar o teu progresso na tua conta.</p>
    </div>
  );
}

function AuthPage() {
  const nav = useNavigate();
  const router = useRouter();
  const search = Route.useSearch();
  const [mode, setMode] = useState<Mode>(search.mode ?? "signup");
  const [method, setMethod] = useState<Method>("phone");
  const [country, setCountry] = useState("MZ");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(entering);
  const [refCode, setRefCode] = useState("");
  const [lockedRefCode, setLockedRefCode] = useState("");
  useEffect(() => {
    const fromLink = cleanCode(search.ref);
    if (fromLink) localStorage.setItem(REFERRAL_KEY, fromLink);
    const invitation = referralFormState(fromLink, localStorage.getItem(REFERRAL_KEY));
    setRefCode(invitation.code);
    setLockedRefCode(invitation.locked ? invitation.code : "");
  }, [search.ref]);
  useEffect(() => {
    // The country is preselected from the last choice or the device region; no separate step.
    const saved = localStorage.getItem(COUNTRY_KEY);
    setCountry(saved && COUNTRIES.some((k) => k.code === saved) ? saved : guessCountry(Intl.DateTimeFormat().resolvedOptions().timeZone, navigator.language));
    // Have the next screens ready so the account opens without a pause.
    void router.preloadRoute({ to: "/boas-vindas" }).catch(() => undefined);
    void router.preloadRoute({ to: "/" }).catch(() => undefined);
  }, [router]);
  const c = countryOf(country);
  const phoneLimit = maxPhoneDigits(c);

  function chooseCountry(code: string) {
    setCountry(code);
    localStorage.setItem(COUNTRY_KEY, code);
    setContact((value) => (method === "phone" ? limitNationalPhone(value, countryOf(code)) : value));
    setError("");
  }

  function switchMode() {
    // Same form, same country and contact: only the purpose changes.
    setMode(mode === "signup" ? "login" : "signup");
    setPassword("");
    setConfirmPw("");
    setError("");
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const result = authFormSchema.safeParse({ mode, method, country, name, contact, password, confirmPw });
    if (!result.success) return setError(result.error.issues.map((issue) => issue.message).join(" "));
    if (!navigator.onLine) return setError("Precisas de internet ou dados móveis para entrar pela primeira vez.");
    const login = method === "phone" ? phoneLogin(contact, c.dial) : contact.trim().toLowerCase();
    const fail = (message: string) => { entering = false; setBusy(false); setError(message); };
    entering = true;
    setBusy(true);
    try {
      if (mode === "signup") {
        const invitation = lockedRefCode || refCode;
        const campaign = await signupCampaignMetadata();
        const { data, error: err } = await supabase.auth.signUp({ email: login, password: authPassword(password), options: { emailRedirectTo: window.location.origin, data: { name: name.trim(), country, contact_method: method, ...campaign, ...(invitation ? { ref: invitation } : {}) } } });
        if (err) return fail(/registered|exists/i.test(err.message) ? "Esta conta já existe. Toca em “Já tenho conta” para entrar." : "Não foi possível criar a conta. Tenta de novo.");
        if (!data.session) return fail("Conta criada. Toca em “Já tenho conta” para entrar.");
        localStorage.removeItem(REFERRAL_KEY);
        activateLocalAccount(data.session.user.id);
        update((p) => ({ ...p, locale: c.locale }));
      } else {
        const { data, error: err } = await supabase.auth.signInWithPassword({ email: login, password: authPassword(password) });
        if (err) return fail(method === "phone" ? "Número ou palavra-passe incorretos. Confirma também o país." : "E-mail ou palavra-passe incorretos.");
        if (data.user) activateLocalAccount(data.user.id);
      }
      await nav({ to: mode === "signup" ? "/boas-vindas" : "/", replace: true });
      entering = false;
    } catch { fail("Não consegui ligar à tua conta. Verifica a internet e tenta novamente."); }
  }

  if (busy && entering) return (
    <main className="mx-auto flex h-dvh max-w-md flex-col items-center justify-center gap-4 bg-background px-4 text-center" role="status" aria-live="polite">
      <p className="font-display text-3xl font-bold leading-none text-primary">NanoLingo</p>
      <LoaderCircle className="size-9 animate-spin text-primary motion-reduce:animate-none" aria-hidden="true" />
      <p className="text-sm font-semibold text-muted-foreground">{mode === "signup" ? "A abrir a tua conta…" : "A entrar…"}</p>
    </main>
  );

  const tab = (on: boolean) => `h-8 flex-1 rounded-lg text-xs font-bold ${on ? "bg-card text-primary shadow-sm" : "text-muted-foreground"}`;
  const countryPicker = (compact: boolean) => (
    <Select value={country} onValueChange={chooseCountry}>
      <SelectTrigger aria-label={`País: ${c.name}, indicativo mais ${c.dial}`} className={compact ? "h-9 w-auto shrink-0 gap-1 bg-muted px-2 text-xs font-bold" : "h-9 gap-2 text-sm font-semibold"}>
        <span className="flex items-center gap-1.5"><span aria-hidden="true">{c.flag}</span>{compact ? `+${c.dial}` : <>{c.name} <span className="text-muted-foreground">+{c.dial}</span></>}</span>
      </SelectTrigger>
      <SelectContent>
        {COUNTRIES.map((k) => <SelectItem key={k.code} value={k.code}><span className="flex items-center gap-2"><span aria-hidden="true">{k.flag}</span>{k.name}<span className="text-muted-foreground">+{k.dial}</span></span></SelectItem>)}
      </SelectContent>
    </Select>
  );
  return (
    <main className="mx-auto flex h-dvh max-h-dvh max-w-md flex-col justify-center overflow-hidden bg-background px-4 py-3">
      <div className="mb-3 text-center">
        <p className="font-display text-3xl font-bold leading-none text-primary">NanoLingo</p>
        <p className="mt-1 text-xs font-semibold text-muted-foreground">A tua voz. O teu inglês. O teu progresso.</p>
      </div>
      {refCode && mode === "signup" && <p role="status" className="mb-3 rounded-xl bg-secondary px-3 py-2 text-center text-xs font-semibold text-secondary-foreground">🎁 Convite de um amigo · {refCode}</p>}
      <h1 className="mb-2 text-center font-display text-xl font-bold leading-tight">{mode === "signup" ? "Cria a tua conta" : "Bem-vindo de volta!"}</h1>
      <form onSubmit={submit} noValidate className="space-y-1.5 rounded-2xl border border-border bg-card p-2.5 shadow-sm">
        {mode === "signup" && (
          <div className="space-y-1"><Label htmlFor="name" className="text-xs">O teu nome</Label><Input id="name" required maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="h-9" /></div>
        )}
        <div className="flex gap-1 rounded-xl bg-muted p-1" role="group" aria-label="Entrar com">
          <button type="button" className={tab(method === "phone")} aria-pressed={method === "phone"} onClick={() => { setMethod("phone"); setContact(""); setError(""); }}>📱 Celular</button>
          <button type="button" className={tab(method === "email")} aria-pressed={method === "email"} onClick={() => { setMethod("email"); setContact(""); setError(""); }}>✉️ E-mail</button>
        </div>
        {method === "phone" ? (
          <div className="space-y-1">
            <Label htmlFor="contact" className="text-xs">Número de celular</Label>
            <div className="flex items-center gap-2">
              {countryPicker(true)}
              <Input
                id="contact"
                required
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="tel-national"
                maxLength={phoneLimit}
                aria-describedby="phone-help"
                value={contact}
                onChange={(e) => setContact(limitNationalPhone(e.target.value, c))}
                onPaste={(e) => { e.preventDefault(); setContact(limitNationalPhone(e.clipboardData.getData("text"), c)); }}
                className="h-9 min-w-0"
              />
            </div>
            <p id="phone-help" className="text-[11px] font-semibold text-muted-foreground">{c.name} · {c.phoneLengths.join(" ou ")} dígitos, sem o +{c.dial} · {contact.length}/{phoneLimit}</p>
          </div>
        ) : (
          <>
            <div className="space-y-1"><Label htmlFor="contact" className="text-xs">E-mail</Label><Input id="contact" required maxLength={255} type="email" autoComplete="email" value={contact} onChange={(e) => setContact(e.target.value)} className="h-9" /></div>
            {mode === "signup" && <div className="space-y-1"><p className="text-xs font-medium">País</p>{countryPicker(false)}</div>}
          </>
        )}
        <div className="space-y-1"><Label htmlFor="password" className="text-xs">Palavra-passe</Label>
          <div className="relative"><Input id="password" required type={showPw ? "text" : "password"} autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} className="h-9 pr-10" />
            <button type="button" onClick={() => setShowPw(!showPw)} aria-label={showPw ? "Ocultar palavra-passe" : "Mostrar palavra-passe"} className="absolute inset-y-0 right-0 grid w-10 place-items-center text-muted-foreground">{showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div></div>
        {mode === "signup" && (
          <div className="space-y-1"><Label htmlFor="confirm" className="text-xs">Confirmar palavra-passe</Label><Input id="confirm" required type={showPw ? "text" : "password"} autoComplete="new-password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} className="h-9" />
            {confirmPw && confirmPw !== password && <p className="text-[11px] font-semibold text-destructive">Ainda não são iguais.</p>}</div>
        )}
        {mode === "signup" && (
          <div className="space-y-1"><Label htmlFor="ref" className="text-xs">Código de convite {!lockedRefCode && <span className="font-normal text-muted-foreground">(opcional)</span>}</Label><Input id="ref" maxLength={16} autoCapitalize="characters" autoComplete="off" value={lockedRefCode || refCode} disabled={Boolean(lockedRefCode)} onChange={(e) => { if (!lockedRefCode) setRefCode(cleanCode(e.target.value)); }} className="h-9 uppercase disabled:opacity-100" /></div>
        )}
        {error && <p role="alert" className="line-clamp-2 rounded-lg bg-destructive/10 px-2.5 py-1.5 text-[11px] font-semibold leading-tight text-destructive">{error}</p>}
        <Button type="submit" disabled={busy} className="h-10 w-full text-sm font-bold">{busy ? "Um momento…" : mode === "signup" ? "Criar conta" : "Entrar"}</Button>
      </form>
      {!error && !(refCode && mode === "signup") && !(confirmPw && confirmPw !== password) && <CloudSyncNote />}
      <button type="button" onClick={switchMode} className="mt-2 h-7 shrink-0 text-center text-xs font-bold text-primary">
        {mode === "signup" ? "Já tenho conta · Entrar" : "Ainda não tenho conta · Criar conta"}
      </button>
    </main>
  );
}
