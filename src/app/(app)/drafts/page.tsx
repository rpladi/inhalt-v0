"use client";

import { DraftCard } from "@/components/agent-ui";
import { MascotSays } from "@/components/mascot";
import { Empty, PageHead, SectionTitle } from "@/components/ui";
import { formatDateTime } from "@/lib/format";
import { useStore } from "@/lib/store";

export default function DraftsPage() {
  const { db } = useStore();
  const waiting = db.agent.drafts.filter((d) => d.state === "waiting");
  const sent = db.agent.drafts.filter((d) => d.state === "sent");
  const discarded = db.agent.drafts.filter((d) => d.state === "discarded");
  const auto = db.agent.log.filter((l) => l.how === "auto" && /call time|handover/i.test(l.what));

  return (
    <>
      <PageHead title="Drafts" lead="Messages Inhalt wrote for your clients. You send them." />

      <div className="alert alert-soft mb-5 items-start">
        <MascotSays size={24} title="I write these. You send them.">
          Nothing reaches a client without your tap, and sending is simulated in this prototype.
        </MascotSays>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="flex flex-col gap-3">
          <SectionTitle>Waiting on you</SectionTitle>
          {waiting.map((draft) => (
            <DraftCard key={draft.id} draft={draft} />
          ))}
          {waiting.length === 0 && (
            <Empty title="No drafts waiting.">
              When a client goes quiet, or a budget needs a word, I will write it here first.
            </Empty>
          )}
        </div>

        <div className="flex flex-col gap-5">
          <div>
            <SectionTitle>Sent by you</SectionTitle>
            <ul className="list bg-base-100 rounded-box border border-base-300">
              {sent.map((draft) => (
                <li key={draft.id} className="list-row">
                  <div className="min-w-0">
                    <p className="text-sm">{draft.title}</p>
                    <p className="text-xs text-base-content/60">
                      {draft.to}
                      {draft.sentAt ? ` · ${formatDateTime(draft.sentAt)}` : ""}
                    </p>
                  </div>
                </li>
              ))}
              {sent.length === 0 && <li className="list-row text-sm text-base-content/50">Nothing sent yet.</li>}
            </ul>
          </div>

          <div>
            <SectionTitle>Sent on their own</SectionTitle>
            <p className="text-xs text-base-content/60 mb-2">
              Only routine messages to your own crew, under the rule you switched on in Settings. Never a client.
            </p>
            <ul className="list bg-base-100 rounded-box border border-base-300">
              {auto.map((entry) => (
                <li key={entry.id} className="list-row">
                  <div className="min-w-0">
                    <p className="text-sm">{entry.what}</p>
                    <p className="text-xs text-base-content/60">
                      {formatDateTime(entry.at)} · {entry.why}
                    </p>
                  </div>
                </li>
              ))}
              {auto.length === 0 && <li className="list-row text-sm text-base-content/50">Nothing has gone out on its own.</li>}
            </ul>
          </div>

          {discarded.length > 0 && (
            <div>
              <SectionTitle>Discarded</SectionTitle>
              <ul className="list bg-base-100 rounded-box border border-base-300">
                {discarded.map((draft) => (
                  <li key={draft.id} className="list-row text-sm text-base-content/60">
                    {draft.title}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
