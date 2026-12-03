"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownLeft, ArrowRight, ArrowUp, BookOpen, Code2, Compass, MessageSquare, PenLine, Plus, Sparkles } from "lucide-react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

const suggestions = [
  [BookOpen, "Learn something", "Explain how black holes form in simple terms."],
  [PenLine, "Write a first draft", "Draft a friendly email asking for feedback on a project."],
  [Code2, "Work through code", "Show me how to debounce a function in JavaScript."],
  [Compass, "Plan something", "Help me plan a relaxed weekend in Kyoto."],
];

export default function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const active = useRef(null);
  const input = useRef(null);
  const end = useRef(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem("lumen-chat") || "[]");
      if (Array.isArray(saved)) setMessages(saved);
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      try {
        sessionStorage.setItem("lumen-chat", JSON.stringify(messages));
      } catch {}
    }
  }, [messages, ready]);

  useEffect(() => {
    if (messages.length) end.current?.scrollIntoView({ block: "end" });
  }, [messages, pending, error]);

  async function send(history) {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setMessages(history);
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-41) }),
        signal: controller.signal,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The request failed. Please retry.");
      if (active.current === controller) {
        setMessages([...history, { role: "assistant", content: data.reply }]);
      }
    } catch (error) {
      if (active.current === controller) {
        setError(error instanceof SyntaxError ? "Unexpected response. Please retry." : error.message);
      }
    } finally {
      if (active.current === controller) {
        active.current = null;
        setPending(false);
      }
    }
  }

  function submit(event) {
    event.preventDefault();
    const content = draft.trim();
    if (!ready || !content || active.current) return;
    const history = messages.at(-1)?.role === "user" ? messages.slice(0, -1) : messages;
    setDraft("");
    send([...history, { role: "user", content }]);
  }

  function reset() {
    active.current?.abort();
    active.current = null;
    setMessages([]);
    setDraft("");
    setPending(false);
    setError("");
    input.current?.focus();
  }

  return (
    <div className="shell flex">
      <aside className="sidebar flex shrink-0 flex-col">
        <div className="brand flex items-center gap-3"><span className="brand-icon"><Sparkles size={20} /></span><span>Lumen<span className="block caption">AI WORKSPACE</span></span></div>
        <button className="new-chat flex items-center justify-between gap-2" onClick={reset}><span className="flex items-center gap-2"><Plus size={17} /> New chat</span></button>
        <div className="sidebar-history">
          <p className="caption mb-3">CURRENT CHAT</p>
          <div className="current flex items-center gap-2"><MessageSquare size={16} className="shrink-0" /><span className="truncate">{messages[0]?.content || "New conversation"}</span></div>
        </div>
        <div className="sidebar-footer mt-auto"><span className="provider-dot" /> OpenAI via LangChain</div>
      </aside>
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="topbar flex items-center justify-between">
          <span className="flex items-center gap-2"><Sparkles size={16} /> <strong>Lumen</strong><span className="header-divider">/</span><span className="text-muted">Chat</span></span>
          <button className="mobile-new" onClick={reset}><Plus size={16} /> New chat</button>
          <span className="private-label">Current tab session</span>
        </header>
        <div className="scroll-area min-h-0 flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <section className="welcome mx-auto">
              <div className="welcome-icon"><Sparkles size={28} strokeWidth={1.5} /></div>
              <h1>What’s on your mind?</h1>
              <p className="intro">Ask a question, explore an idea, or get a first draft started.</p>
              <div className="suggestions grid grid-cols-1 sm:grid-cols-2">
                {suggestions.map(([Icon, title, prompt]) => (
                  <button type="button" className="suggestion text-left" key={title} onClick={() => { setDraft(prompt); input.current?.focus(); }}>
                    <span className="suggestion-title flex items-center gap-2"><Icon size={17} /> {title}<ArrowRight className="ml-auto arrow" size={15} /></span>
                    <span className="suggestion-text">{prompt}</span>
                  </button>
                ))}
              </div>
            </section>
          ) : (
            <section className="thread mx-auto" aria-label="Conversation" role="log">
              {messages.map((message, index) => message.role === "user" ? (
                <div key={index} className="user-message"><span className="message-label">You</span><div>{message.content}</div></div>
              ) : (
                <article key={index} className="answer flex items-start gap-3">
                  <span className="brand-icon shrink-0"><Sparkles size={16} /></span>
                  <div className="min-w-0 flex-1"><span className="message-label">Lumen</span><div className="markdown"><Markdown remarkPlugins={[remarkGfm]} skipHtml disallowedElements={["img"]}>{message.content}</Markdown></div></div>
                </article>
              ))}
              {pending && <p role="status" className="thinking"><span className="provider-dot" /> Lumen is thinking…</p>}
              {!pending && messages.at(-1)?.role === "user" && <div className="error"><p role="alert">{error || "This message is awaiting a reply."}</p><button onClick={() => send(messages)}>Retry message</button></div>}
              <div ref={end} />
            </section>
          )}
        </div>
        <div className="composer-area">
          <form className="composer mx-auto" onSubmit={submit}>
            <textarea ref={input} aria-label="Message Lumen" placeholder="Message Lumen…" value={draft} maxLength={8000} rows={2} onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  event.currentTarget.form.requestSubmit();
                }
              }} />
            <div className="composer-controls flex items-center justify-between"><span className="flex items-center gap-1.5"><ArrowDownLeft size={14} /> Shift + Enter for a new line</span><button aria-label="Send message" className="send" disabled={!ready || !draft.trim() || pending}><ArrowUp size={19} /></button></div>
          </form>
          <p className="footnote">Lumen can make mistakes. Check important information.</p>
        </div>
      </main>
    </div>
  );
}
