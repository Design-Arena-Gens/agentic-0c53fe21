"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowUpCircle,
  CalendarDays,
  Loader2,
  NotebookPen,
  ShieldAlert,
  Sparkles,
  Stethoscope,
} from "lucide-react";

import type { AssistantInsights, ChatMessage } from "@/types/chat";

const quickPrompts = [
  "Draft a follow-up note for today's crown prep on Sarah Miller. Include at-home care instructions and confirm the temporary crown check.",
  "Summarize patient Jake Lopez's periodontal charting and flag any sites that need intervention at his next visit.",
  "Map out the insurance pre-authorization steps for an implant on tooth #19 for Mia Chen with Delta Dental.",
];

const INITIAL_GREETING: ChatMessage = {
  role: "assistant",
  content:
    "Hi, I'm Pearl — your Factory-powered dental operations copilot. Share a patient case, a scheduling puzzle, or anything you'd like handled and I'll get to work.",
  createdAt: new Date().toISOString(),
};

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_GREETING]);
  const [draft, setDraft] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [insights, setInsights] = useState<AssistantInsights | null>(null);
  const [references, setReferences] = useState<Array<{ title: string; url: string }>>([]);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isLoading]);

  const lastUpdated = useMemo(() => {
    if (!insights) return null;
    const latestMessage = messages.at(-1);
    return latestMessage ? new Date(latestMessage.createdAt) : new Date();
  }, [messages, insights]);

  async function submitPrompt(prompt: string) {
    if (!prompt.trim().length || isLoading) return;

    const userMessage: ChatMessage = {
      role: "user",
      content: prompt.trim(),
      createdAt: new Date().toISOString(),
    };

    const workingTranscript = [...messages, userMessage];
    setMessages(workingTranscript);
    setDraft("");
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ messages: workingTranscript }),
      });

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      const data = (await response.json()) as {
        reply: string;
        insights: AssistantInsights;
        references?: Array<{ title: string; url: string }>;
      };

      const assistantMessage: ChatMessage = {
        role: "assistant",
        content: data.reply,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setInsights(data.insights);
      setReferences(data.references ?? []);
    } catch (fetchError) {
      console.error(fetchError);
      setError(
        "I ran into trouble reaching Factory. Try again in a moment or check your network connection.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 pb-20 font-sans text-slate-100">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-10 md:px-8">
        <header className="flex flex-col gap-3 rounded-3xl border border-slate-800 bg-slate-900/60 p-8 shadow-2xl shadow-slate-900/60 backdrop-blur">
          <div className="flex items-center gap-3 text-slate-300">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/10">
              <Sparkles className="h-5 w-5 text-emerald-400" />
            </span>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-300">
                Factory Dental Ops
              </p>
              <h1 className="text-2xl font-medium text-slate-100 md:text-3xl">
                Pearl — chairside, ops, and patient comms in one AI workspace.
              </h1>
            </div>
          </div>
          <p className="max-w-3xl text-sm text-slate-400">
            Automate chart summaries, treatment planning, and front-office follow-through. Pearl
            keeps your dental team aligned with HIPAA-conscious reasoning powered by Factory.
          </p>
        </header>

        <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="flex h-[70vh] flex-col rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900/80 via-slate-900/60 to-slate-950 shadow-2xl shadow-slate-950/70 backdrop-blur">
            <div className="flex items-center justify-between border-b border-slate-800/60 px-6 py-4">
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/10">
                  <Stethoscope className="h-5 w-5 text-emerald-400" />
                </span>
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-500">Live session</p>
                  <p className="text-sm font-semibold text-slate-200">Chairside Copilot</p>
                </div>
              </div>
              {isLoading ? (
                <span className="flex items-center gap-2 text-sm text-emerald-300">
                  <Loader2 className="h-4 w-4 animate-spin" /> Thinking with Factory…
                </span>
              ) : (
                <span className="text-xs text-slate-500">
                  {messages.length - 1} exchanges captured
                </span>
              )}
            </div>

            <div
              ref={listRef}
              className="flex-1 space-y-6 overflow-y-auto px-6 py-6 text-sm leading-relaxed text-slate-200 md:text-[15px]"
            >
              {messages.map((message, index) => (
                <div
                  key={`${message.createdAt}-${index}`}
                  className={`group relative flex flex-col gap-2 rounded-2xl border border-slate-800/80 px-5 py-4 ${
                    message.role === "assistant"
                      ? "bg-slate-900/70"
                      : "bg-slate-950/60 shadow-inner shadow-slate-900/60"
                  }`}
                >
                  <div className="flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-slate-500">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full ${
                        message.role === "assistant"
                          ? "bg-emerald-500/10 text-emerald-300"
                          : "bg-sky-500/10 text-sky-300"
                      }`}
                    >
                      {message.role === "assistant" ? <Sparkles className="h-4 w-4" /> : "You"}
                    </span>
                    {message.role === "assistant" ? "Pearl" : "Team member"}
                    <span className="h-1 w-1 rounded-full bg-slate-600" />
                    <time className="text-[10px] uppercase tracking-[0.3em] text-slate-600">
                      {new Date(message.createdAt).toLocaleTimeString([], {
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </time>
                  </div>
                  <div className="whitespace-pre-line text-sm text-slate-200">{message.content}</div>
                </div>
              ))}

              {isLoading && (
                <div className="flex items-center gap-2 rounded-2xl border border-slate-800/80 bg-slate-900/40 px-5 py-4 text-sm text-slate-400">
                  <Loader2 className="h-4 w-4 animate-spin text-emerald-300" />
                  Drafting response…
                </div>
              )}
            </div>

            <div className="border-t border-slate-800/60 px-6 py-4">
              {error && (
                <div className="mb-3 rounded-2xl border border-red-500/30 bg-red-950/30 px-4 py-3 text-xs text-red-200">
                  {error}
                </div>
              )}

              <div className="flex flex-wrap gap-2 pb-3">
                {quickPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => submitPrompt(prompt)}
                    className="rounded-full border border-slate-700/70 bg-slate-900/50 px-4 py-2 text-xs text-slate-300 transition hover:border-emerald-400/30 hover:text-emerald-200"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  submitPrompt(draft);
                }}
                className="flex items-end gap-3 rounded-2xl border border-slate-800/80 bg-slate-950/70 p-4 shadow-inner shadow-slate-950/70"
              >
                <textarea
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder="Capture chart updates, hand-offs, or patient asks…"
                  rows={3}
                  className="flex-1 resize-none bg-transparent text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!draft.trim().length || isLoading}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-200 transition hover:bg-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowUpCircle className="h-5 w-5" />
                  )}
                </button>
              </form>
            </div>
          </div>

          <aside className="flex h-[70vh] flex-col gap-4 rounded-3xl border border-slate-800 bg-slate-950/70 p-6 shadow-2xl shadow-slate-950/70 backdrop-blur">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-slate-200">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-500/10">
                  <NotebookPen className="h-4 w-4 text-sky-300" />
                </span>
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-slate-600">Insights</p>
                  <p className="text-sm font-semibold text-slate-100">Practice Briefing</p>
                </div>
              </div>
              <span className="rounded-full border border-slate-800 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-slate-500">
                {lastUpdated ? `Updated ${timeAgo(lastUpdated)}` : "Ready"}
              </span>
            </div>

            <div className="space-y-4 overflow-y-auto pr-2 text-sm leading-relaxed text-slate-300">
              <InsightCard
                icon={<Sparkles className="h-4 w-4 text-emerald-300" />}
                title="Clinical Summary"
                body={insights?.summary ?? "Pearl is ready to consolidate chairside notes."}
              />
              <InsightCard
                icon={<CalendarDays className="h-4 w-4 text-sky-300" />}
                title="Next Steps"
                items={
                  insights?.suggestedNextSteps?.length
                    ? insights.suggestedNextSteps
                    : defaultNextSteps
                }
              />
              <InsightCard
                icon={<Stethoscope className="h-4 w-4 text-indigo-300" />}
                title="Scheduling Blocks"
                items={
                  insights?.schedulingNotes?.length
                    ? insights.schedulingNotes
                    : ["Open 60-minute restorative block for crown seating within 10 days."]
                }
              />
              <InsightCard
                icon={<ShieldAlert className="h-4 w-4 text-amber-300" />}
                title="Risk Checks"
                items={
                  insights?.riskAlerts?.length
                    ? insights.riskAlerts
                    : ["No immediate risks flagged. Continue standard infection control protocols."]
                }
              />

              {insights?.patientProfile && (
                <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4">
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">
                    Patient profile
                  </h3>
                  <dl className="grid grid-cols-2 gap-3 text-[13px] text-slate-300">
                    {Object.entries(insights.patientProfile).map(([key, value]) => (
                      <div key={key} className="flex flex-col">
                        <dt className="text-[11px] uppercase tracking-[0.25em] text-slate-600">
                          {key.replace(/([A-Z])/g, " $1")}
                        </dt>
                        <dd className="text-slate-200">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {references.length > 0 && (
                <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4">
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">
                    Referenced sources
                  </h3>
                  <ul className="space-y-2 text-[13px] text-slate-300">
                    {references.map((ref) => (
                      <li key={ref.url}>
                        <a
                          href={ref.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-emerald-300 underline underline-offset-2 transition hover:text-emerald-200"
                        >
                          {ref.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}

function InsightCard({
  title,
  body,
  items,
  icon,
}: {
  title: string;
  body?: string;
  items?: string[];
  icon: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-4 shadow-inner shadow-slate-950/50">
      <div className="mb-2 flex items-center gap-2 text-slate-200">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/80">
          {icon}
        </span>
        <h3 className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">{title}</h3>
      </div>
      {body && <p className="text-sm text-slate-300">{body}</p>}
      {items && (
        <ul className="space-y-2 text-sm text-slate-300">
          {items.map((item) => (
            <li key={item} className="rounded-xl border border-slate-800/60 bg-slate-950/60 px-3 py-2">
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const defaultNextSteps = [
  "Capture intraoral photos for the restorative consult recap.",
  "Send insurance estimate PDF to the patient portal.",
  "Confirm lab case arrival before the seating appointment.",
];

function timeAgo(date: Date) {
  const diff = Date.now() - date.getTime();
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.round(diff / 60_000)} min ago`;
  if (diff < 86_400_000) return `${Math.round(diff / 3_600_000)} hr ago`;
  return date.toLocaleDateString();
}
