"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Mascot } from "@/components/mascot";
import { useStore } from "@/lib/store";
import { rupeesToPaise } from "@/lib/format";

const TRANSCRIPT = "Airbnb book kar diya shoot ke liye, aath hazaar.";

export default function VoicePage() {
  const router = useRouter();
  const { addExpense } = useStore();
  const [phase, setPhase] = useState<"listening" | "heard" | "saved">("listening");

  useEffect(() => {
    if (phase !== "listening") return;
    const timer = setTimeout(() => setPhase("heard"), 1800);
    return () => clearTimeout(timer);
  }, [phase]);

  return (
    <div className="p-4 flex flex-col gap-5 min-h-[70vh]">
      <header className="flex items-center justify-between">
        <button type="button" className="btn btn-sm btn-ghost" onClick={() => router.push("/m")}>
          Close
        </button>
        <p className="font-semibold">Tell Inhalt</p>
        <span className="w-16" />
      </header>

      <div className="flex flex-col items-center gap-4 mt-8">
        <Mascot size={120} state={phase === "saved" ? "done" : phase === "heard" ? "thinking" : "listening"} />
        <p className="font-semibold">
          {phase === "listening" ? "Listening" : phase === "heard" ? "Here is what I heard" : "Saved"}
        </p>
        <p className="text-sm text-base-content/60 text-center max-w-xs">
          {phase === "listening" ? "Say what happened. Hindi or English is fine." : ""}
        </p>
      </div>

      {phase !== "listening" && (
        <div className="card card-border bg-base-100">
          <div className="card-body gap-2">
            <p className="text-[11px] uppercase tracking-wide text-base-content/50">Heard</p>
            <p className="text-sm font-medium">&ldquo;{TRANSCRIPT}&rdquo;</p>
            <p className="text-[11px] uppercase tracking-wide text-base-content/50 mt-2">I will record</p>
            <p className="text-sm">₹8,000 · Location · Urban Plant · 11 Dec</p>
            {phase === "heard" ? (
              <div className="flex gap-2 mt-1">
                <button
                  type="button"
                  className="btn btn-sm btn-primary grow"
                  onClick={() => {
                    addExpense({
                      projectId: "p-urban",
                      date: "2026-12-11",
                      category: "Location",
                      description: "Airbnb for the shoot stay",
                      paidTo: "Airbnb",
                      amount: rupeesToPaise(8000),
                    });
                    setPhase("saved");
                  }}
                >
                  Save it
                </button>
                <button type="button" className="btn btn-sm" onClick={() => router.push("/money")}>
                  Change
                </button>
              </div>
            ) : (
              <button type="button" className="btn btn-sm btn-primary mt-1" onClick={() => router.push("/m")}>
                Back to today
              </button>
            )}
          </div>
        </div>
      )}

      <p className="text-xs text-base-content/50 text-center mt-auto">
        Recording is simulated in this prototype. The transcript is scripted.
      </p>
    </div>
  );
}
