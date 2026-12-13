import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LoaderCircle, Send, Sparkles, Volume2 } from "lucide-react";
import { MicButton } from "@/components/Session";
import { Mascot } from "@/components/Mentor";
import { Button } from "@/components/ui/button";
import { correctSkillConversation } from "@/lib/skill-practice.functions";
import { speak } from "@/lib/speech";
import type { ConversationActivity } from "@/lib/skills/spec";

type Message = {
  role: "user" | "assistant";
  content: string;
  feedback?: string;
  improved?: string;
  strengths?: string[];
};

export function ConversationPractice({ classNumber, activity }: { classNumber: number; activity: ConversationActivity }) {
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant", content: activity.opening }]);
  const [text, setText] = useState("");
  const converseFn = useServerFn(correctSkillConversation);
  const turn = useMutation({ mutationFn: converseFn });

  const submit = (spoken?: string) => {
    const content = (spoken ?? text).trim();
    if (!content || turn.isPending) return;
    const userMessage: Message = { role: "user", content };
    const history = [...messages, userMessage].map(({ role, content: message }) => ({ role, content: message })).slice(-24);
    setMessages((current) => [...current, userMessage]);
    setText("");
    turn.mutate({ data: { classNumber, goal: activity.goal, history } }, {
      onSuccess: (result) => {
        setMessages((current) => [
          ...current.map((message, index) => index === current.length - 1 ? { ...message, feedback: result.feedback, improved: result.improved, strengths: result.strengths } : message),
          { role: "assistant", content: result.reply },
        ]);
        speak(result.reply, { lang: "en-US" });
      },
    });
  };

  return (
    <div>
      <section className="rounded-3xl border-2 border-primary/20 bg-card p-4">
        <h2 className="font-display text-2xl font-bold">{activity.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{activity.goal}</p>
        <p className="mt-2 text-xs font-semibold text-primary">Fala ou escreve livremente. A conversa não dá nota nem substitui exames.</p>
        <div className="mt-4 space-y-3" aria-live="polite">
          {messages.map((message, index) => (
            <div key={`${index}-${message.content.slice(0, 20)}`} className={message.role === "user" ? "ml-5" : "mr-5"}>
              <div className={`rounded-3xl p-3 ${message.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
                {message.role === "assistant" && <div className="mb-1 flex items-center gap-2 text-xs font-bold"><Mascot crop="avatar" className="h-8 w-8" />NanoLingo</div>}
                <p className="whitespace-pre-wrap leading-6">{message.content}</p>
                {message.role === "assistant" && <button type="button" onClick={() => speak(message.content, { lang: "en-US" })} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-primary underline"><Volume2 className="h-3 w-3" />Ouvir</button>}
              </div>
              {message.feedback && (
                <div className="mt-2 rounded-2xl border-2 border-success/30 bg-success/5 p-3 text-sm">
                  <p className="flex items-center gap-2 font-bold text-success"><Sparkles className="h-4 w-4" />Correção gentil</p>
                  {message.strengths?.map((strength) => <p key={strength} className="mt-1 text-success">✓ {strength}</p>)}
                  <p className="mt-2 whitespace-pre-wrap">{message.feedback}</p>
                  {message.improved && message.improved !== message.content && <p className="mt-2 rounded-xl bg-card p-2"><strong>Forma natural:</strong> {message.improved}</p>}
                </div>
              )}
            </div>
          ))}
          {turn.isPending && <p role="status" className="flex items-center justify-center gap-2 rounded-2xl bg-secondary p-3 text-sm"><LoaderCircle className="h-4 w-4 animate-spin" />A ouvir as tuas ideias e a preparar a resposta…</p>}
          {turn.isError && <p role="alert" className="rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">A conversa não respondeu. A tua última fala continua no ecrã; podes enviá-la novamente.</p>}
        </div>
      </section>

      <section className="mt-4 rounded-3xl border-2 border-primary/20 bg-card p-4">
        <label htmlFor="free-conversation" className="text-sm font-bold">A tua resposta em inglês</label>
        <textarea
          id="free-conversation"
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="mt-2 min-h-28 w-full rounded-2xl border-2 border-border bg-background p-3 outline-hidden focus:border-primary"
          placeholder="Say whatever you want…"
          maxLength={1600}
        />
        <div className="mt-3 grid items-center gap-3 sm:grid-cols-[auto_1fr]">
          <MicButton lang="en-US" compact onResult={(alternatives) => submit(alternatives[0])} />
          <Button type="button" className="h-12 w-full" disabled={!text.trim() || turn.isPending} onClick={() => submit()}><Send className="h-5 w-5" />Enviar resposta</Button>
        </div>
      </section>
    </div>
  );
}
