"use client";

import Link from "next/link";
import { useRef } from "react";
import { DecisionCard, FeedList } from "@/components/agent-ui";
import { Mascot, MascotSays } from "@/components/mascot";
import { morningUpdate, openDecisions, waitingDrafts } from "@/lib/agent";
import { useStore } from "@/lib/store";

export default function TodayPage() {
  const { db, sendDraft, discardDraft } = useStore();
  const decisions = openDecisions(db);
  const drafts = waitingDrafts(db);
  const morning = morningUpdate(db);
  const happening = db.agent.feed.filter((f) => f.group === "happening").slice(0, 4);
  const stuck = db.agent.feed.filter((f) => f.group === "stuck").slice(0, 4);
  const sheet = useRef<HTMLDialogElement>(null);
  const draft = drafts[0];

  return (
    <div className="p-4 flex flex-col gap-5">
      <header className="flex items-center gap-3 pt-2">
        <Mascot size={40} state={decisions.length > 0 ? "needs-you" : "idle"} />
        <div>
          <p className="font-semibold">Good morning, Aarav</p>
          <p className="text-sm text-base-content/60">
            {decisions.length === 0 ? "Nothing needs you." : `${decisions.length} thing${decisions.length === 1 ? "" : "s"} need you.`}
          </p>
        </div>
      </header>

      {morning && (
        <Link href="/m/chat" className="card card-border card-sm bg-base-200">
          <div className="card-body gap-1">
            <p className="text-[11px] uppercase tracking-wide text-base-content/50">Morning update · {db.agent.morningUpdateAt}</p>
            <p className="text-sm line-clamp-3">{morning.text}</p>
          </div>
        </Link>
      )}

      <section>
        <h2 className="text-sm font-semibold text-base-content/70 mb-2">Needs you</h2>
        <div className="flex flex-col gap-3">
          {decisions.slice(0, 5).map((decision) => (
            <DecisionCard key={decision.id} decision={decision} compact />
          ))}
          {draft && (
            <div className="card card-border card-sm bg-base-100 border-primary/60 border-l-4">
              <div className="card-body gap-2">
                <p className="font-semibold text-sm">Draft ready for {draft.to.split(" · ")[0]}</p>
                <p className="text-xs text-base-content/60">{draft.title}</p>
                <div className="flex gap-2">
                  <button type="button" className="btn btn-sm btn-primary" onClick={() => sendDraft(draft.id)}>
                    Send
                  </button>
                  <button type="button" className="btn btn-sm" onClick={() => sheet.current?.showModal()}>
                    Read it
                  </button>
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => discardDraft(draft.id)}>
                    Not now
                  </button>
                </div>
              </div>
            </div>
          )}
          {decisions.length === 0 && !draft && (
            <div className="card card-border card-sm bg-base-100">
              <div className="card-body">
                <MascotSays state="done" size={28} title="You are clear.">
                  I will bring you the next thing that needs a decision.
                </MascotSays>
              </div>
            </div>
          )}
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-base-content/70 mb-2">Happening</h2>
        <FeedList items={happening} empty="Nothing has moved since you last looked." />
      </section>

      <section>
        <h2 className="text-sm font-semibold text-base-content/70 mb-2">Not happening</h2>
        <FeedList items={stuck} empty="Nothing is stuck." />
      </section>

      <Link href="/m/voice" className="btn btn-primary btn-block rounded-full h-12">
        <Mascot size={22} state="listening" />
        Tell Inhalt
      </Link>

      <dialog ref={sheet} className="modal modal-bottom">
        <div className="modal-box">
          {draft && (
            <>
              <h3 className="font-semibold">{draft.title}</h3>
              <p className="text-xs text-base-content/60 mt-1">To {draft.to}</p>
              <p className="text-sm whitespace-pre-line rounded-box bg-base-200/60 p-3 mt-3">{draft.body}</p>
              <p className="text-xs text-base-content/60 mt-3">{draft.why}</p>
              <div className="modal-action">
                <form method="dialog" className="flex gap-2">
                  <button className="btn btn-sm btn-primary" onClick={() => sendDraft(draft.id)}>
                    Send
                  </button>
                  <button className="btn btn-sm">Not now</button>
                </form>
              </div>
              <p className="text-xs text-base-content/50 mt-2">Nothing goes to a client until you tap send. Sending is simulated.</p>
            </>
          )}
        </div>
        <form method="dialog" className="modal-backdrop">
          <button>Close</button>
        </form>
      </dialog>
    </div>
  );
}
