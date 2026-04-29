import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  Plus,
  Send,
  Sparkles,
  LogOut,
  MessageSquare,
  Trash2,
  Loader2,
  Eye,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import { PreviewPane, extractHtmlBlock } from "@/components/PreviewPane";

export const Route = createFileRoute("/app")({
  head: () => ({ meta: [{ title: "Helium AI — Workspace" }] }),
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
}

function AppPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [user, loading, navigate]);

  useEffect(() => {
    if (user) loadConversations();
  }, [user]);

  useEffect(() => {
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
    const { data, error } = await supabase
      .from("messages")
      .select("id,role,content,conversation_id")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true });
    if (error) return toast.error(error.message);
    setMessages((data ?? []) as Message[]);
  };

  const newChat = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from("conversations")
      .insert({ user_id: user.id, title: "New chat" })
      .select()
      .single();
    if (error) return toast.error(error.message);
    setConversations((c) => [data as Conversation, ...c]);
    setActiveId(data.id);
    setMessages([]);
  };

  const deleteChat = async (id: string) => {
    const { error } = await supabase.from("conversations").delete().eq("id", id);
    if (error) return toast.error(error.message);
    setConversations((c) => c.filter((x) => x.id !== id));
    if (activeId === id) setActiveId(null);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  };

  const send = async () => {
    if (!input.trim() || sending || !user) return;
    let convoId = activeId;

    if (!convoId) {
      const { data, error } = await supabase
        .from("conversations")
        .insert({ user_id: user.id, title: input.slice(0, 40) })
        .select()
        .single();
      if (error) return toast.error(error.message);
      convoId = data.id;
      setConversations((c) => [data as Conversation, ...c]);
      setActiveId(convoId);
    }

    const userMsg = { role: "user" as const, content: input.trim(), conversation_id: convoId! };
    setInput("");

    // Optimistic insert
    const tempId = `temp-${Date.now()}`;
    setMessages((m) => [...m, { ...userMsg, id: tempId } as Message]);

    // Persist user message
    await supabase.from("messages").insert({ ...userMsg, user_id: user.id });

    // Title from first message
    if (messages.length === 0) {
      await supabase
        .from("conversations")
        .update({ title: userMsg.content.slice(0, 40), updated_at: new Date().toISOString() })
        .eq("id", convoId!);
      setConversations((c) =>
        c.map((x) => (x.id === convoId ? { ...x, title: userMsg.content.slice(0, 40) } : x)),
      );
    }

    setSending(true);
    const assistantId = `streaming-${Date.now()}`;
    setMessages((m) => [
      ...m,
      { id: assistantId, role: "assistant", content: "", conversation_id: convoId! },
    ]);

    try {
      const history = [...messages, userMsg].map((m) => ({ role: m.role, content: m.content }));
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;
      const resp = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
        body: JSON.stringify({ messages: history }),
      });

      if (!resp.ok || !resp.body) {
        const err = await resp.json().catch(() => ({ error: "Request failed" }));
        throw new Error(err.error || "Request failed");
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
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
            /* ignore */
          }
        }
      }

      // Persist assistant message
      await supabase
        .from("messages")
        .insert({ role: "assistant", content: acc, conversation_id: convoId!, user_id: user.id });
      await supabase
        .from("conversations")
        .update({ updated_at: new Date().toISOString() })
        .eq("id", convoId!);

      // Auto-open preview if HTML detected
      const html = extractHtmlBlock(acc);
      if (html) setPreviewHtml(html);
    } catch (e: any) {
      toast.error(e.message ?? "Chat failed");
      setMessages((m) => m.filter((x) => x.id !== assistantId));
    } finally {
      setSending(false);
    }
  };

  if (loading || !user) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-foreground/50" />
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden w-72 shrink-0 flex-col border-r bg-white/60 backdrop-blur md:flex">
        <div className="flex items-center gap-2 px-4 py-4">
          <div className="grid h-8 w-8 place-items-center rounded-xl bg-helium shadow-helium">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <span className="text-sm font-semibold tracking-tight">
            Helium <span className="text-helium">AI</span>
          </span>
        </div>
        <div className="px-3">
          <button
            onClick={newChat}
            className="flex w-full items-center gap-2 rounded-xl bg-helium px-3 py-2 text-sm font-medium text-white shadow-helium transition hover:opacity-95"
          >
            <Plus className="h-4 w-4" /> New project
          </button>
        </div>
        <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-2 pb-3">
          {conversations.length === 0 && (
            <div className="px-3 py-6 text-center text-xs text-foreground/50">
              No projects yet. Start a chat!
            </div>
          )}
          {conversations.map((c) => (
            <div
              key={c.id}
              className={`group flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition ${
                activeId === c.id
                  ? "bg-accent text-accent-foreground"
                  : "text-foreground/80 hover:bg-muted"
              }`}
            >
              <button
                className="flex flex-1 items-center gap-2 truncate text-left"
                onClick={() => setActiveId(c.id)}
              >
                <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{c.title || "Untitled"}</span>
              </button>
              <button
                onClick={() => deleteChat(c.id)}
                className="opacity-0 transition group-hover:opacity-100"
                aria-label="Delete chat"
              >
                <Trash2 className="h-3.5 w-3.5 text-foreground/50 hover:text-destructive" />
              </button>
            </div>
          ))}
        </nav>
        <div className="border-t p-3">
          <div className="flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-xs">
            <span className="truncate text-foreground/70">{user.email}</span>
            <button
              onClick={signOut}
              className="grid h-7 w-7 place-items-center rounded-lg text-foreground/60 hover:bg-muted hover:text-foreground"
              aria-label="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex flex-1 flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b bg-white/40 px-4 py-3 backdrop-blur md:px-6">
          <div className="flex items-center gap-2 md:hidden">
            <div className="grid h-7 w-7 place-items-center rounded-lg bg-helium">
              <Sparkles className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="text-sm font-semibold">Helium AI</span>
          </div>
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={newChat}
              className="rounded-full bg-helium px-3 py-1.5 text-xs font-medium text-white"
            >
              <Plus className="inline h-3 w-3" /> New
            </button>
            <button onClick={signOut} className="text-xs text-foreground/60">
              Sign out
            </button>
          </div>
          <div className="hidden text-sm text-foreground/60 md:block">
            {conversations.find((c) => c.id === activeId)?.title || "New conversation"}
          </div>
          {previewHtml && (
            <button
              onClick={() => setPreviewHtml(previewHtml)}
              className="hidden items-center gap-1.5 rounded-full border bg-white/70 px-3 py-1.5 text-xs font-medium md:inline-flex"
            >
              <Eye className="h-3.5 w-3.5" /> Preview open
            </button>
          )}
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Chat column */}
          <div className="flex flex-1 flex-col overflow-hidden">
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6 md:px-8">
              <div className="mx-auto max-w-2xl space-y-5">
                {messages.length === 0 && (
                  <EmptyState onPick={(p) => setInput(p)} />
                )}
                {messages.map((m) => (
                  <MessageBubble
                    key={m.id}
                    message={m}
                    onOpenPreview={(html) => setPreviewHtml(html)}
                  />
                ))}
                {sending && messages[messages.length - 1]?.role !== "assistant" && (
                  <div className="text-xs text-foreground/50">Helium is thinking…</div>
                )}
              </div>
            </div>

            <div className="border-t bg-white/60 p-3 backdrop-blur md:p-4">
              <div className="mx-auto max-w-2xl">
                <div className="flex items-end gap-2 rounded-2xl border bg-white p-2 shadow-sm focus-within:ring-2 focus-within:ring-primary/30">
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        send();
                      }
                    }}
                    placeholder="Describe an app, a landing page, a UI..."
                    rows={1}
                    className="max-h-40 flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none"
                  />
                  <button
                    onClick={send}
                    disabled={sending || !input.trim()}
                    className="grid h-9 w-9 place-items-center rounded-xl bg-helium text-white shadow-helium transition hover:opacity-95 disabled:opacity-50"
                  >
                    {sending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <p className="mt-2 text-center text-[11px] text-foreground/50">
                  Helium AI can make mistakes. Always review generated code.
                </p>
              </div>
            </div>
          </div>

          {/* Preview pane */}
          {previewHtml && (
            <div className="hidden w-[44%] shrink-0 border-l p-3 lg:block">
              <PreviewPane html={previewHtml} onClose={() => setPreviewHtml(null)} />
            </div>
          )}
        </div>

        {/* Mobile preview overlay */}
        {previewHtml && (
          <div className="fixed inset-0 z-40 bg-black/40 p-3 backdrop-blur lg:hidden">
            <PreviewPane html={previewHtml} onClose={() => setPreviewHtml(null)} />
          </div>
        )}
      </main>
    </div>
  );
}

function EmptyState({ onPick }: { onPick: (p: string) => void }) {
  const prompts = [
    "Build a playful landing page for a dog walking startup",
    "Make a pricing page with 3 tiers and a toggle",
    "Design a cozy todo app with pastel colors",
    "Create a portfolio hero section with a gradient",
  ];
  return (
    <div className="py-10 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-helium shadow-helium">
        <Sparkles className="h-7 w-7 text-white" />
      </div>
      <h2 className="mt-5 text-2xl font-semibold tracking-tight">What shall we build today?</h2>
      <p className="mt-2 text-sm text-foreground/60">
        Try one of these — or describe anything you want.
      </p>
      <div className="mx-auto mt-6 grid max-w-xl gap-2 sm:grid-cols-2">
        {prompts.map((p) => (
          <button
            key={p}
            onClick={() => onPick(p)}
            className="glass rounded-2xl p-3 text-left text-sm text-foreground/80 transition hover:-translate-y-0.5 hover:shadow-helium"
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}

function MessageBubble({
  message,
  onOpenPreview,
}: {
  message: Message;
  onOpenPreview: (html: string) => void;
}) {
  const isUser = message.role === "user";
  const html = !isUser ? extractHtmlBlock(message.content) : null;

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
          isUser
            ? "bg-helium text-white shadow-helium"
            : "glass text-foreground"
        }`}
      >
        {isUser ? (
          <div className="whitespace-pre-wrap">{message.content}</div>
        ) : (
          <>
            <div className="prose-helium">
              <ReactMarkdown>{message.content || "…"}</ReactMarkdown>
            </div>
            {html && (
              <button
                onClick={() => onOpenPreview(html)}
                className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-helium px-3 py-1.5 text-xs font-medium text-white shadow-glow"
              >
                <Eye className="h-3 w-3" /> Open live preview
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
