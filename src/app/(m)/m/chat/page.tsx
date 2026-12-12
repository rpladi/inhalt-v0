"use client";

import Link from "next/link";
import { useState } from "react";
import { Mascot } from "@/components/mascot";
import { openDecisions } from "@/lib/agent";
import { formatDateTime } from "@/lib/format";
import { useStore } from "@/lib/store";

const CANNED: Record<string, string> = {
  nimbus: "Nimbus: 1 of 3 explainers live, explainer 2 is with them for review, explainer 3 is back in edit. ₹1,44,500 of ₹1,60,000 spent.",
  urban: "Urban Plant: 2 of 5 videos live, video 4's script is waiting on Ananya. ₹1,28,000 spent of a ₹1,30,000 budget.",
  money: "Across every client: ₹7,30,000 contracted and ₹4,41,900 recorded as spent. One client is close to its budget.",
};

export default function ChatPage() {
  const { db, answer } = useStore();
  const [typed, setTyped] = useState("");
  const [extra, setExtra] = useState<{ from: "owner" | "inhalt"; text: string }[]>([]);
  const statement = openDecisions(db).find((d) => d.title.startsWith("Share Urban Plant"));

  const ask = () => {
    const question = typed.trim();
    if (!question) return;
    const key = Object.keys(CANNED).find((k) => question.toLowerCase().includes(k));
    setExtra((list) => [
      ...list,
      { from: "owner", text: question },
      {
        from: "inhalt",
        text: key
          ? CANNED[key]
          : "I only answer from what I have read. Ask me about a client, the money, or this week's shoots.",
      },
    ]);
    setTyped("");
  };

  return (
    <div className="flex flex-col h-[calc(100vh-5rem)]">
      <header className="flex items-center gap-3 p-4 border-b border-base-300">
        <Mascot size={34} />
        <div>
          <p className="font-semibold">Inhalt</p>
          <p className="text-xs text-base-content/50">Simulated thread</p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4">
        {db.agent.chat.map((msg) => (
          <div key={msg.id} className={`chat ${msg.from === "inhalt" ? "chat-start" : "chat-end"}`}>
            {msg.from === "inhalt" && (
              <div className="chat-image">
                <Mascot size={26} />
              </div>
            )}
            <div className="chat-header text-xs text-base-content/50">
              {msg.from === "inhalt" ? "Inhalt" : "You"} · {formatDateTime(msg.at)}
            </div>
            <div className={`chat-bubble ${msg.from === "owner" ? "chat-bubble-primary" : ""} text-sm`}>{msg.text}</div>
          </div>
        ))}
        {extra.map((msg, i) => (
          <div key={`${msg.from}-${i}`} className={`chat ${msg.from === "inhalt" ? "chat-start" : "chat-end"}`}>
            {msg.from === "inhalt" && (
              <div className="chat-image">
                <Mascot size={26} />
              </div>
            )}
            <div className={`chat-bubble ${msg.from === "owner" ? "chat-bubble-primary" : ""} text-sm`}>{msg.text}</div>
          </div>
        ))}

        {statement && (
          <div className="card card-border card-sm bg-base-100 border-primary/60 border-l-4 mt-3">
            <div className="card-body gap-2">
              <p className="text-sm font-semibold">{statement.title}</p>
              <p className="text-xs text-base-content/60">{statement.detail}</p>
              <div className="flex gap-2">
                {statement.options.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={`btn btn-sm ${option.recommended ? "btn-primary" : ""}`}
                    onClick={() => answer(statement.id, option.id)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-base-300 flex gap-2 items-center">
        <input
          className="input input-sm grow"
          placeholder="Ask Inhalt anything"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && ask()}
          aria-label="Ask Inhalt"
        />
        <button type="button" className="btn btn-sm" onClick={ask}>
          Ask
        </button>
        <Link href="/m/voice" className="btn btn-sm btn-circle btn-primary" aria-label="Tell Inhalt by voice">
          <Mascot size={18} state="listening" />
        </Link>
      </div>
    </div>
  );
}
