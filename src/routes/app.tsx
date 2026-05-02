import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Plus,
  Send,
  Sparkles,
  LogOut,
  MessageSquare,
  Trash2,
  Loader2,
  Eye,
  Pencil,
  Check,
  X,
  Square,
  RotateCcw,
  Copy,
  Settings,
  Crown,
  Zap,
  Brain,
  Sparkle,
  ChevronDown,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useProfile } from "@/lib/profile";
import { Avatar } from "@/components/Avatar";
import { toast } from "sonner";
import { ProjectPreview, extractProjectFiles, hasProjectFiles } from "@/components/ProjectPreview";
import { Logo } from "@/components/Logo";

export const Route = createFileRoute("/app")({
  head: () => ({ meta: [{ title: "ArgonAI — Workspace" }] }),
  component: AppPage,
});

interface Conversation {
  id: string;
  title: string;
  updated_at: string;
}
interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  conversation_id: string;
  created_at?: string;
}

function AppPage() {
  const { user, loading } = useAuth();
  const { profile } = useProfile(user?.id);
  const navigate = useNavigate();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [previewFiles, setPreviewFilesState] = useState<Record<string, string> | null>(null);
  const setPreviewForActive = (files: Record<string, string> | null) => {
    setPreviewFilesState(files);
    if (activeId) writeSavedPreview(activeId, files);
  };
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [historyLoading, setHistoryLoading] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [model, setModel] = useState<string>(() => {
    if (typeof window === "undefined") return "google/gemini-2.5-flash";
    return window.localStorage.getItem("argon:model") || "google/gemini-2.5-flash";
  });
  useEffect(() => {
    if (typeof window !== "undefined") window.localStorage.setItem("argon:model", model);
  }, [model]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) loadConversations();
  }, [user]);

  useEffect(() => {
    // Cancel in-flight stream when switching projects
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (activeId) loadMessages(activeId);
    else setMessages([]);
  }, [activeId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  const loadConversations = async () => {
    const { data, error } = await supabase
      .from("conversations")
      .select("id,title,updated_at")
      .order("updated_at", { ascending: false });
    if (error) return toast.error(error.message);
    setConversations(data ?? []);
    if (!activeId && data && data.length) setActiveId(data[0].id);
  };

  const loadMessages = async (id: string) => {
    setHistoryLoading(true);
    const { data, error } = await supabase
      .from("messages")
      .select("id,role,content,conversation_id,created_at")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true });
    setHistoryLoading(false);
    if (error) return toast.error(error.message);
    const msgs = (data ?? []) as Message[];
    setMessages(msgs);

    const saved = readSavedPreview(id);
    if (saved) {
      setPreviewFilesState(saved);
      return;
    }
    const lastA = [...msgs].reverse().find((m) => m.role === "assistant");
    const files = lastA ? extractProjectFiles(lastA.content) : {};
    const hasFiles = Object.keys(files).length > 0;
    setPreviewFilesState(hasFiles ? files : null);
    writeSavedPreview(id, hasFiles ? files : null);
  };

  const newChat = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from("conversations")
      .insert({ user_id: user.id, title: "New project" })
      .select()
      .single();
    if (error) return toast.error(error.message);
    setConversations((c) => [data as Conversation, ...c]);
    setActiveId(data.id);
    setMessages([]);
    setPreviewForActive(null);
  };

  const deleteChat = async (id: string) => {
    if (!confirm("Delete this project? This can't be undone.")) return;
    const { error } = await supabase.from("conversations").delete().eq("id", id);
    if (error) return toast.error(error.message);
    setConversations((c) => c.filter((x) => x.id !== id));
    clearSavedPreview(id);
    if (activeId === id) setActiveId(null);
  };

  const startRename = (c: Conversation) => {
    setRenamingId(c.id);
    setRenameValue(c.title);
  };

  const commitRename = async () => {
    if (!renamingId) return;
    const newTitle = renameValue.trim() || "Untitled";
    const { error } = await supabase
      .from("conversations")
      .update({ title: newTitle })
      .eq("id", renamingId);
    if (error) return toast.error(error.message);
    setConversations((c) => c.map((x) => (x.id === renamingId ? { ...x, title: newTitle } : x)));
    setRenamingId(null);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  };

  const stop = () => {
    abortRef.current?.abort();
  };

  // Core stream runner — uses an explicit history (so regenerate can re-use prior history without re-inserting user msg)
  const runStream = async (
    convoId: string,
    history: { role: string; content: string }[],
  ) => {
    if (!user) return;
    setSending(true);
    const assistantId = `streaming-${Date.now()}`;
    setMessages((m) => [
      ...m,
      {
        id: assistantId,
        role: "assistant",
        content: "",
        conversation_id: convoId,
        created_at: new Date().toISOString(),
      },
    ]);

    const controller = new AbortController();
    abortRef.current = controller;
    let acc = "";
    let aborted = false;

    try {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;
      const resp = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
        body: JSON.stringify({ messages: history, model }),
        signal: controller.signal,
      });

      if (!resp.ok || !resp.body) {
        const err = await resp.json().catch(() => ({ error: "Request failed" }));
        throw new Error(err.error || "Request failed");
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() || "";
        for (const line of lines) {
          const t = line.trim();
          if (!t.startsWith("data:")) continue;
          const payload = t.slice(5).trim();
          if (payload === "[DONE]") continue;
          try {
            const json = JSON.parse(payload);
            const delta = json.choices?.[0]?.delta?.content ?? "";
            if (delta) {
              acc += delta;
              setMessages((m) =>
                m.map((x) => (x.id === assistantId ? { ...x, content: acc } : x)),
              );
            }
          } catch {
            /* ignore partial */
          }
        }
      }
    } catch (e: any) {
      if (e?.name === "AbortError") {
        aborted = true;
      } else {
        toast.error(e.message ?? "Chat failed");
        setMessages((m) => m.filter((x) => x.id !== assistantId));
        setSending(false);
        abortRef.current = null;
        return;
      }
    }

    // Persist whatever we got (full or partial)
    if (acc.trim()) {
      const finalContent = aborted ? acc + "\n\n_⏹ Stopped_" : acc;
      setMessages((m) =>
        m.map((x) => (x.id === assistantId ? { ...x, content: finalContent } : x)),
      );
      await supabase
        .from("messages")
        .insert({
          role: "assistant",
          content: finalContent,
          conversation_id: convoId,
          user_id: user.id,
        });
      await supabase
        .from("conversations")
        .update({ updated_at: new Date().toISOString() })
        .eq("id", convoId);
      setConversations((c) =>
        [...c]
          .map((x) => (x.id === convoId ? { ...x, updated_at: new Date().toISOString() } : x))
          .sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1)),
      );

      const files = extractProjectFiles(acc);
      if (Object.keys(files).length > 0) setPreviewForActive(files);
    } else {
      // nothing arrived — drop the placeholder
      setMessages((m) => m.filter((x) => x.id !== assistantId));
    }

    setSending(false);
    abortRef.current = null;
  };

  const send = async () => {
    if (!input.trim() || sending || !user) return;
    let convoId = activeId;
    const isFirstMessage = messages.length === 0;

    if (!convoId) {
      const { data, error } = await supabase
        .from("conversations")
        .insert({ user_id: user.id, title: input.slice(0, 50) })
        .select()
        .single();
      if (error) return toast.error(error.message);
      convoId = data.id;
      setConversations((c) => [data as Conversation, ...c]);
      setActiveId(convoId);
    }

    const userText = input.trim();
    const userMsg = { role: "user" as const, content: userText, conversation_id: convoId! };
    setInput("");

    const tempId = `temp-${Date.now()}`;
    setMessages((m) => [
      ...m,
      { ...userMsg, id: tempId, created_at: new Date().toISOString() } as Message,
    ]);

    await supabase.from("messages").insert({ ...userMsg, user_id: user.id });

    if (isFirstMessage) {
      await supabase
        .from("conversations")
        .update({ title: userText.slice(0, 50), updated_at: new Date().toISOString() })
        .eq("id", convoId!);
      setConversations((c) =>
        c.map((x) =>
          x.id === convoId
            ? { ...x, title: userText.slice(0, 50), updated_at: new Date().toISOString() }
            : x,
        ),
      );
    }

    const history = [...messages, userMsg].map((m) => ({ role: m.role, content: m.content }));
    await runStream(convoId!, history);
  };

  const regenerate = async () => {
    if (sending || !activeId || !user) return;
    // Find last assistant message, delete it, then re-stream using the history up to that point.
    const lastAssistantIdx = [...messages].map((m) => m.role).lastIndexOf("assistant");
    if (lastAssistantIdx === -1) return;
    const lastAssistant = messages[lastAssistantIdx];
    // Delete from DB if it's a real row
    if (!lastAssistant.id.startsWith("streaming-") && !lastAssistant.id.startsWith("temp-")) {
      await supabase.from("messages").delete().eq("id", lastAssistant.id);
    }
    const trimmed = messages.slice(0, lastAssistantIdx);
    setMessages(trimmed);
    const history = trimmed.map((m) => ({ role: m.role, content: m.content }));
    await runStream(activeId, history);
  };

  const groupedConversations = useMemo(() => groupByDate(conversations), [conversations]);

  if (loading || !user) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-foreground/50" />
      </div>
    );
  }

  const activeTitle = conversations.find((c) => c.id === activeId)?.title || "New project";
  const displayName = profile?.display_name || user.email || "You";
  const lastAssistantId = (() => {
    for (let i = messages.length - 1; i >= 0; i--) if (messages[i].role === "assistant") return messages[i].id;
    return null;
  })();

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-950 text-slate-100">
      {/* Sidebar */}
      <aside className="hidden w-72 shrink-0 flex-col border-r border-white/5 bg-slate-950/80 backdrop-blur md:flex">
        <div className="flex items-center gap-2 px-4 py-4">
          <Logo size={28} className="animate-float" />
          <span className="text-sm font-semibold tracking-tight text-white">
            <span>Argon<span className="text-helium">AI</span></span>
          </span>
        </div>
        <div className="px-3">
          <button
            onClick={newChat}
            className="flex w-full items-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-500 via-violet-500 to-indigo-500 px-3 py-2 text-sm font-medium text-white shadow-helium transition hover:opacity-95 btn-press"
          >
            <Plus className="h-4 w-4" /> New project
          </button>
        </div>
        <nav className="mt-4 flex-1 space-y-4 overflow-y-auto px-2 pb-3">
          {conversations.length === 0 && (
            <div className="px-3 py-6 text-center text-xs text-slate-500">
              No projects yet. Click <b className="text-slate-300">New project</b> to start.
            </div>
          )}
          {groupedConversations.map((group) => (
            <div key={group.label}>
              <div className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                {group.label}
              </div>
              <div className="space-y-1">
                {group.items.map((c) => (
                  <ConversationRow
                    key={c.id}
                    c={c}
                    active={activeId === c.id}
                    onSelect={() => setActiveId(c.id)}
                    onDelete={() => deleteChat(c.id)}
                    onRename={() => startRename(c)}
                    isRenaming={renamingId === c.id}
                    renameValue={renameValue}
                    setRenameValue={setRenameValue}
                    commitRename={commitRename}
                    cancelRename={() => setRenamingId(null)}
                  />
                ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="relative border-t border-white/5 p-3">
          {accountMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setAccountMenuOpen(false)}
              />
              <div className="absolute bottom-full left-3 right-3 z-20 mb-2 overflow-hidden rounded-xl border border-white/10 bg-slate-900 shadow-helium">
                <Link
                  to="/settings"
                  onClick={() => setAccountMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-slate-200 hover:bg-white/5"
                >
                  <Settings className="h-4 w-4 text-slate-400" /> Settings
                </Link>
                <Link
                  to="/pricing"
                  onClick={() => setAccountMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-slate-200 hover:bg-white/5"
                >
                  <Crown className="h-4 w-4 text-helium" />
                  <span>Upgrade to Pro</span>
                  <span className="ml-auto rounded-full bg-helium/20 px-1.5 py-0.5 text-[10px] font-semibold text-fuchsia-300">
                    NEW
                  </span>
                </Link>
                <button
                  onClick={signOut}
                  className="flex w-full items-center gap-2 border-t border-white/5 px-3 py-2 text-sm text-slate-300 hover:bg-white/5"
                >
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </div>
            </>
          )}
          <button
            onClick={() => setAccountMenuOpen((o) => !o)}
            className="flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left transition hover:bg-white/5"
          >
            <Avatar src={profile?.avatar_url} name={profile?.display_name} email={user.email} size={32} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium text-slate-100">{displayName}</div>
              <div className="truncate text-[11px] text-slate-500">{user.email}</div>
            </div>
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex flex-1 flex-col overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <div className="flex items-center justify-between border-b border-white/5 bg-slate-950/60 px-4 py-3 backdrop-blur md:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <div className="grid h-7 w-7 place-items-center rounded-lg bg-helium md:hidden">
              <Sparkles className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="truncate text-sm font-medium text-slate-200">{activeTitle}</span>
          </div>
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={newChat}
              className="rounded-full bg-helium px-3 py-1.5 text-xs font-medium text-white"
            >
              <Plus className="inline h-3 w-3" /> New
            </button>
            <Link to="/settings" className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/5">
              <Avatar src={profile?.avatar_url} name={profile?.display_name} email={user.email} size={28} />
            </Link>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          <div className="flex flex-1 flex-col overflow-hidden">
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6 md:px-8">
              <div className="mx-auto max-w-2xl space-y-5">
                {historyLoading && (
                  <div className="text-center text-xs text-foreground/50">
                    <Loader2 className="mx-auto mb-2 h-4 w-4 animate-spin" />
                    Loading conversation…
                  </div>
                )}
                {!historyLoading && messages.length === 0 && (
                  <EmptyState onPick={(p) => setInput(p)} />
                )}
                {messages.map((m, i) => (
                  <MessageBubble
                    key={m.id}
                    message={m}
                    showTimestamp={shouldShowTimestamp(messages, i)}
                    onOpenPreview={(html) => setPreviewForActive(html)}
                    canRegenerate={
                      !sending && m.role === "assistant" && m.id === lastAssistantId
                    }
                    onRegenerate={regenerate}
                  />
                ))}
                {sending && messages[messages.length - 1]?.role !== "assistant" && (
                  <div className="text-xs text-slate-400">Argon is thinking…</div>
                )}
              </div>
            </div>

            <div className="border-t border-white/5 bg-slate-950/60 p-3 backdrop-blur md:p-4">
              <div className="mx-auto max-w-2xl">
                <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-slate-900/80 p-2 shadow-sm focus-within:ring-2 focus-within:ring-fuchsia-500/40">
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        send();
                      }
                    }}
                    placeholder="Describe a website, a landing page, a UI..."
                    rows={1}
                    className="max-h-40 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-slate-100 placeholder:text-slate-500 outline-none"
                  />
                  {sending ? (
                    <button
                      onClick={stop}
                      className="grid h-9 w-9 place-items-center rounded-xl bg-white text-slate-900 transition hover:bg-slate-200 btn-press"
                      title="Stop generating"
                      aria-label="Stop generating"
                    >
                      <Square className="h-4 w-4 fill-current" />
                    </button>
                  ) : (
                    <button
                      onClick={send}
                      disabled={!input.trim()}
                      className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-500 to-indigo-500 text-white shadow-helium transition hover:opacity-95 btn-press disabled:opacity-40"
                      aria-label="Send message"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <ModelPicker value={model} onChange={setModel} disabled={sending} />
                  <p className="text-[11px] text-slate-500">
                    ArgonAI can make mistakes. Always review generated code.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {previewFiles && (
            <div className="hidden w-[52%] shrink-0 border-l border-white/5 p-3 lg:block">
              <ProjectPreview files={previewFiles} onClose={() => setPreviewForActive(null)} />
            </div>
          )}
        </div>

        {previewFiles && (
          <div className="fixed inset-0 z-40 bg-black/40 p-3 backdrop-blur lg:hidden">
            <ProjectPreview files={previewFiles} onClose={() => setPreviewForActive(null)} />
          </div>
        )}
      </main>
    </div>
  );
}

function ConversationRow({
  c,
  active,
  onSelect,
  onDelete,
  onRename,
  isRenaming,
  renameValue,
  setRenameValue,
  commitRename,
  cancelRename,
}: {
  c: Conversation;
  active: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onRename: () => void;
  isRenaming: boolean;
  renameValue: string;
  setRenameValue: (v: string) => void;
  commitRename: () => void;
  cancelRename: () => void;
}) {
  if (isRenaming) {
    return (
      <div className="flex items-center gap-1 rounded-xl bg-white/10 px-2 py-1.5">
        <input
          autoFocus
          value={renameValue}
          onChange={(e) => setRenameValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") commitRename();
            if (e.key === "Escape") cancelRename();
          }}
          className="flex-1 rounded-md border border-white/10 bg-slate-900 px-2 py-1 text-sm text-slate-100 outline-none focus:ring-2 focus:ring-fuchsia-500/40"
        />
        <button
          onClick={commitRename}
          className="grid h-6 w-6 place-items-center rounded text-slate-300 hover:bg-white/10"
        >
          <Check className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={cancelRename}
          className="grid h-6 w-6 place-items-center rounded text-slate-300 hover:bg-white/10"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }
  return (
    <div
      className={`group flex items-center gap-1 rounded-xl px-2 py-1.5 text-sm transition ${
        active
          ? "bg-gradient-to-r from-fuchsia-500/20 to-indigo-500/20 text-white"
          : "text-slate-300 hover:bg-white/5"
      }`}
    >
      <button
        className="flex flex-1 items-center gap-2 truncate text-left"
        onClick={onSelect}
        onDoubleClick={onRename}
        title="Double-click to rename"
      >
        <MessageSquare className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">{c.title || "Untitled"}</span>
      </button>
      <div className="flex opacity-0 transition group-hover:opacity-100">
        <button
          onClick={onRename}
          className="grid h-6 w-6 place-items-center rounded text-slate-400 hover:text-white"
          aria-label="Rename"
        >
          <Pencil className="h-3 w-3" />
        </button>
        <button
          onClick={onDelete}
          className="grid h-6 w-6 place-items-center rounded text-slate-400 hover:text-red-400"
          aria-label="Delete"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}

function EmptyState({ onPick }: { onPick: (p: string) => void }) {
  const prompts = [
    "Build a playful landing page for a dog walking startup",
    "Make a pricing page with 3 tiers and a toggle",
    "Design a cozy todo website with pastel colors",
    "Create a portfolio hero section with a gradient",
  ];
  return (
    <div className="py-10 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-fuchsia-500 via-violet-500 to-indigo-500 shadow-helium">
        <Sparkles className="h-7 w-7 text-white" />
      </div>
      <h2 className="mt-5 text-2xl font-semibold tracking-tight text-white">What shall we build today?</h2>
      <p className="mt-2 text-sm text-slate-400">
        Argon will sketch a quick plan, then build it live.
      </p>
      <div className="mx-auto mt-6 grid max-w-xl gap-2 sm:grid-cols-2">
        {prompts.map((p) => (
          <button
            key={p}
            onClick={() => onPick(p)}
            className="rounded-2xl border border-white/10 bg-white/5 p-3 text-left text-sm text-slate-200 transition hover:-translate-y-0.5 hover:border-fuchsia-500/40 hover:bg-white/10"
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}

const MODELS = [
  { id: "google/gemini-2.5-flash-lite", label: "Fast", desc: "Quickest, lightest", icon: Zap, pro: false },
  { id: "google/gemini-2.5-flash", label: "Balanced", desc: "Default — good for most", icon: Sparkle, pro: false },
  { id: "google/gemini-2.5-pro", label: "Smart", desc: "Deeper reasoning", icon: Brain, pro: true },
  { id: "openai/gpt-5-mini", label: "GPT-5 mini", desc: "OpenAI fast tier", icon: Sparkle, pro: true },
  { id: "openai/gpt-5", label: "GPT-5", desc: "OpenAI top tier", icon: Crown, pro: true },
];

function ModelPicker({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  // Treat all users as free for now (no Pro subscription system yet)
  const isPro = false;
  const fallback = MODELS.find((m) => m.id === value) ?? MODELS[1];
  const current = !isPro && fallback.pro ? MODELS[1] : fallback;
  const Icon = current.icon;
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        disabled={disabled}
        className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:bg-white/10 disabled:opacity-50 btn-press"
      >
        <Icon className="h-3 w-3 text-fuchsia-400" />
        {current.label}
        <ChevronDown className="h-3 w-3 opacity-60" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute bottom-full left-0 z-20 mb-2 w-72 overflow-hidden rounded-2xl border border-white/10 bg-slate-900 shadow-helium">
            <div className="border-b border-white/5 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Choose a model
            </div>
            {MODELS.map((m) => {
              const MIcon = m.icon;
              const active = m.id === value && (!m.pro || isPro);
              const locked = m.pro && !isPro;
              return (
                <button
                  key={m.id}
                  onClick={() => {
                    if (locked) {
                      setOpen(false);
                      window.location.href = "/pricing";
                      return;
                    }
                    onChange(m.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-start gap-2.5 px-3 py-2 text-left transition hover:bg-white/5 ${
                    active ? "bg-white/5" : ""
                  } ${locked ? "opacity-80" : ""}`}
                >
                  <MIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-fuchsia-400" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-100">
                      {m.label}
                      {locked && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-gradient-to-r from-fuchsia-600 to-indigo-600 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                          <Crown className="h-2 w-2" /> Pro
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {locked ? "Upgrade to unlock — " : ""}{m.desc}
                    </div>
                  </div>
                  {active && <Check className="mt-0.5 h-3.5 w-3.5 text-fuchsia-400" />}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function MessageBubble({
  message,
  showTimestamp,
  onOpenPreview,
  canRegenerate,
  onRegenerate,
}: {
  message: Message;
  showTimestamp: boolean;
  onOpenPreview: (files: Record<string, string>) => void;
  canRegenerate: boolean;
  onRegenerate: () => void;
}) {
  const isUser = message.role === "user";
  const files = !isUser ? extractProjectFiles(message.content) : {};
  const fileCount = Object.keys(files).length;
  // Hide raw ```code``` blocks from chat — only show them in the Preview pane
  const cleanedContent = !isUser
    ? message.content.replace(/```[\s\S]*?```/g, "").replace(/\n{3,}/g, "\n\n").trim()
    : message.content;
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Couldn't copy");
    }
  };

  return (
    <div className={`group flex flex-col ${isUser ? "items-end" : "items-start"}`}>
      <div
        className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
          isUser
            ? "bg-helium text-white shadow-helium"
            : "border border-white/10 bg-slate-900/70 text-slate-100 backdrop-blur"
        }`}
      >
        {isUser ? (
          <div className="whitespace-pre-wrap">{message.content}</div>
        ) : (
          <>
            {cleanedContent ? (
              <div className="prose-helium prose-invert">
                <ReactMarkdown>{cleanedContent}</ReactMarkdown>
              </div>
            ) : fileCount === 0 ? (
              <div className="text-slate-300">…</div>
            ) : null}
            {fileCount > 0 && (
              <button
                onClick={() => onOpenPreview(files)}
                className="mt-3 flex w-full items-center gap-3 rounded-xl border border-white/10 bg-gradient-to-br from-fuchsia-500/15 via-violet-500/15 to-indigo-500/15 p-3 text-left transition hover:from-fuchsia-500/25 hover:via-violet-500/25 hover:to-indigo-500/25"
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-fuchsia-500 to-indigo-500 text-white shadow-glow">
                  <Eye className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-white">Project ready</div>
                  <div className="truncate text-[11px] text-slate-300">
                    {fileCount} file{fileCount === 1 ? "" : "s"} · Vite + React + TypeScript · tap to open
                  </div>
                </div>
              </button>
            )}
          </>
        )}
      </div>
      <div
        className={`mt-1 flex items-center gap-1 px-1 opacity-0 transition group-hover:opacity-100 ${
          isUser ? "flex-row-reverse" : ""
        }`}
      >
        {message.content && (
          <button
            onClick={copy}
            className="grid h-6 w-6 place-items-center rounded-md text-foreground/50 hover:bg-muted hover:text-foreground"
            title={copied ? "Copied!" : "Copy"}
            aria-label="Copy message"
          >
            {copied ? <Check className="h-3 w-3 text-helium" /> : <Copy className="h-3 w-3" />}
          </button>
        )}
        {canRegenerate && (
          <button
            onClick={onRegenerate}
            className="grid h-6 w-6 place-items-center rounded-md text-foreground/50 hover:bg-muted hover:text-foreground"
            title="Regenerate response"
            aria-label="Regenerate response"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        )}
        {showTimestamp && message.created_at && (
          <span className="text-[10px] text-foreground/40">{formatTime(message.created_at)}</span>
        )}
      </div>
    </div>
  );
}

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function shouldShowTimestamp(msgs: Message[], i: number) {
  if (i === msgs.length - 1) return true;
  const cur = msgs[i];
  const next = msgs[i + 1];
  if (!cur.created_at || !next.created_at) return false;
  return new Date(next.created_at).getTime() - new Date(cur.created_at).getTime() > 5 * 60 * 1000;
}

function groupByDate(items: Conversation[]) {
  const today: Conversation[] = [];
  const yesterday: Conversation[] = [];
  const week: Conversation[] = [];
  const earlier: Conversation[] = [];

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfYesterday = startOfToday - 24 * 60 * 60 * 1000;
  const startOfWeek = startOfToday - 7 * 24 * 60 * 60 * 1000;

  for (const c of items) {
    const t = new Date(c.updated_at).getTime();
    if (t >= startOfToday) today.push(c);
    else if (t >= startOfYesterday) yesterday.push(c);
    else if (t >= startOfWeek) week.push(c);
    else earlier.push(c);
  }

  return [
    { label: "Today", items: today },
    { label: "Yesterday", items: yesterday },
    { label: "Previous 7 days", items: week },
    { label: "Earlier", items: earlier },
  ].filter((g) => g.items.length > 0);
}

// --- Per-project preview persistence ---
const PREVIEW_KEY = (id: string) => `helium:preview:${id}`;

function readSavedPreview(id: string): Record<string, string> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PREVIEW_KEY(id));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, string>) : null;
  } catch {
    return null;
  }
}

function writeSavedPreview(id: string, files: Record<string, string> | null) {
  if (typeof window === "undefined") return;
  try {
    if (files && Object.keys(files).length > 0) {
      window.localStorage.setItem(PREVIEW_KEY(id), JSON.stringify(files));
    } else {
      window.localStorage.removeItem(PREVIEW_KEY(id));
    }
  } catch {
    /* ignore */
  }
}

function clearSavedPreview(id: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PREVIEW_KEY(id));
  } catch {
    /* ignore */
  }
}
