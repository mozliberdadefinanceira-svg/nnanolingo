import { useEffect, useState, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Download, Share, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { promptInstallation, useInstallation } from "@/lib/install";

export function InstallInvitation({ onContinue, later = "Pular para mais tarde" }: { onContinue: () => void; later?: string }) {
  const installation = useInstallation();
  const [instructions, setInstructions] = useState(false);
  const [busy, setBusy] = useState(false);
  const [waiting, setWaiting] = useState(false);
  useEffect(() => { if (installation.standalone || installation.installed) onContinue(); }, [installation.standalone, installation.installed, onContinue]);
  async function install() {
    setBusy(true);
    const outcome = await promptInstallation();
    setBusy(false);
    if (outcome === "accepted") setWaiting(true);
    else if (outcome === "unavailable") setInstructions(true);
  }
  return <div className="flex flex-col items-center gap-5 text-center">
    <img src="/icon-192.png" alt="NanoLingo" width={88} height={88} className="rounded-2xl shadow-lg" />
    <div><h1 className="font-display text-3xl font-extrabold text-primary">Leva o NanoLingo contigo</h1><p className="mt-2 text-sm text-muted-foreground">Instala o aplicativo e mantém as aulas guardadas neste aparelho.</p></div>
    <Button className="h-auto w-full whitespace-normal py-4 text-lg font-bold" disabled={busy} onClick={() => void install()}><Download />{busy ? "A abrir instalação…" : "Instalar aplicativo"}</Button>
    {waiting && <p role="status" className="text-sm text-muted-foreground">A concluir a instalação… Podes continuar enquanto termina.</p>}
    {(installation.ios || instructions) && <div className="w-full border-y border-border py-4 text-left text-sm">
      {installation.ios ? <><p className="mb-2 font-bold">No iPhone ou iPad</p><p className="flex items-center gap-2"><Share className="size-5 shrink-0 text-primary" />Tocar em Compartilhar → Adicionar à Tela de Início.</p><p className="mt-2 text-muted-foreground">Se essa opção não aparecer, abre esta página no Safari.</p></> : <><p className="font-bold">No menu do navegador</p><p className="mt-2">Escolhe “Instalar aplicativo” ou “Adicionar à tela de início”. Se não aparecer, continua aqui e tenta mais tarde no Chrome ou Edge.</p></>}
      <Button variant="outline" className="mt-4 w-full" onClick={onContinue}><Smartphone />Já instalei, continuar</Button>
    </div>}
    <Button variant="ghost" className="w-full text-muted-foreground" onClick={onContinue}>{later}<ArrowRight /></Button>
  </div>;
}

export function InstallBanner() {
  const { standalone } = useInstallation();
  const [open, setOpen] = useState(false);
  if (standalone) return null;
  return <>
    <div className="sticky top-0 z-40 border-b border-primary/25 bg-card/95 px-3 py-2 backdrop-blur">
      <div className="mx-auto flex max-w-md items-center justify-between gap-3"><span className="flex min-w-0 items-center gap-2 text-sm font-bold"><Smartphone className="size-5 shrink-0 text-primary" />NanoLingo no teu aparelho</span><Button size="sm" onClick={() => setOpen(true)}><Download />Instalar</Button></div>
    </div>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto pt-10"><DialogTitle className="sr-only">Instalar NanoLingo</DialogTitle><DialogDescription className="sr-only">Adicionar o aplicativo à tela de início.</DialogDescription><InstallInvitation onContinue={() => setOpen(false)} /></DialogContent></Dialog>
  </>;
}

export function StartLessonButton({ id, children, className, onStart }: { id: string; children: ReactNode; className?: string; onStart?: () => void }) {
  const nav = useNavigate();
  const { standalone } = useInstallation();
  const [open, setOpen] = useState(false);
  const start = () => { setOpen(false); void nav({ to: "/licao/$id", params: { id } }); };
  return <>
    <Button className={className} onClick={() => { onStart?.(); if (standalone) start(); else setOpen(true); }}>{children}</Button>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto pt-10"><DialogTitle className="sr-only">Começar no NanoLingo</DialogTitle><DialogDescription className="sr-only">Instala ou continua a aprendizagem neste navegador.</DialogDescription><InstallInvitation onContinue={start} later="Continuar no navegador" /><p className="mt-2 text-center text-xs text-muted-foreground">Já instalado? Abre o ícone NanoLingo na tela de início para entrar pelo aplicativo.</p></DialogContent></Dialog>
  </>;
}