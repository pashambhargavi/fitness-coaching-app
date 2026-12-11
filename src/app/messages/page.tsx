"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, MessageSquare, Send } from "lucide-react";
import { AppShell } from "@/components/AppShell";

interface Peer {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface ChatMessage {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
}

export default function MessagesPage() {
  const [user, setUser] = useState<{
    id: string;
    name: string;
    email: string;
    role: string;
  } | null>(null);
  const [peers, setPeers] = useState<Peer[]>([]);
  const [activePeerId, setActivePeerId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const loadThread = useCallback(async (peerId?: string | null) => {
    const query = peerId ? `?peerId=${encodeURIComponent(peerId)}` : "";
    const res = await fetch(`/api/messages${query}`);
    if (res.ok) {
      const data = await res.json();
      setPeers(data.peers ?? []);
      setActivePeerId(data.activePeerId ?? null);
      setMessages(data.messages ?? []);
    }
  }, []);

  useEffect(() => {
    async function init() {
      const meRes = await fetch("/api/auth/me");
      if (meRes.ok) {
        const me = await meRes.json();
        setUser(me.user);
      }
      await loadThread();
      setLoading(false);
    }
    init();
  }, [loadThread]);

  useEffect(() => {
    if (!activePeerId) return;
    const interval = setInterval(() => {
      loadThread(activePeerId);
    }, 5000);
    return () => clearInterval(interval);
  }, [activePeerId, loadThread]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim() || !activePeerId) return;
    setSending(true);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          receiverId: activePeerId,
          content: draft.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok && data.message) {
        setMessages((prev) => [...prev, data.message]);
        setDraft("");
      }
    } finally {
      setSending(false);
    }
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-600" />
      </div>
    );
  }

  const activePeer = peers.find((p) => p.id === activePeerId);

  return (
    <AppShell user={user}>
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Coach-Client Messaging
          </h1>
          <p className="text-sm text-slate-600">
            Direct communication, check-in follow-ups, and nutrition feedback.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-4 min-h-[460px]">
          {/* Peer List */}
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="px-4 py-3 border-b border-slate-200 font-bold text-sm text-slate-900">
              Conversations
            </div>
            <div className="divide-y divide-slate-200">
              {peers.length === 0 ? (
                <p className="p-4 text-xs text-slate-500">
                  No assigned contacts yet.
                </p>
              ) : (
                peers.map((peer) => (
                  <button
                    key={peer.id}
                    type="button"
                    onClick={() => loadThread(peer.id)}
                    className={`w-full text-left px-4 py-3 transition cursor-pointer ${
                      peer.id === activePeerId
                        ? "bg-emerald-50"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <p className="font-semibold text-sm text-slate-900">
                      {peer.name}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {peer.role} • {peer.email}
                    </p>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Chat Area */}
          <div className="md:col-span-2 rounded-2xl border border-slate-200 bg-white flex flex-col shadow-sm overflow-hidden">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-emerald-600" />
              <span className="font-bold text-sm text-slate-900">
                {activePeer ? activePeer.name : "Select a conversation"}
              </span>
            </div>

            <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[360px] bg-slate-50/50">
              {messages.length === 0 ? (
                <p className="text-center text-xs text-slate-500 py-12">
                  No messages yet. Say hello!
                </p>
              ) : (
                messages.map((msg) => {
                  const isMine = msg.senderId === user.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                          isMine
                            ? "bg-emerald-600 text-white"
                            : "bg-white border border-slate-200 text-slate-800"
                        }`}
                      >
                        <p>{msg.content}</p>
                        <p
                          className={`mt-1 text-[10px] ${
                            isMine ? "text-emerald-100" : "text-slate-400"
                          }`}
                        >
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={handleSend}
              className="p-3 border-t border-slate-200 bg-white flex gap-2"
            >
              <input
                type="text"
                disabled={!activePeerId}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a message..."
                className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={sending || !activePeerId || !draft.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                Send
              </button>
            </form>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
