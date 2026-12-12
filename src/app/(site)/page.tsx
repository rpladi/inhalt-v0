import type { Metadata } from "next";
import Link from "next/link";
import { Check, Lock, Mail, MessageCircle, Mic } from "lucide-react";
import { Mascot } from "@/components/mascot";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteNav } from "@/components/site/site-nav";

export const metadata: Metadata = { title: "Inhalt: your studio's record, kept from your messages" };

const STEPS = [
  {
    title: "It reads what already comes in",
    text: "Client briefs by email, approvals in the client's WhatsApp group, a voice note about a payment, a photo of a bill.",
  },
  {
    title: "It keeps the record",
    text: "Each video moves from brief to live. Each expense lands on the right client. Every entry shows the message it came from.",
  },
  {
    title: "It asks when it isn't sure",
    text: "One question, a recommended answer, one tap. Inhalt remembers your answer next time.",
  },
];

export default function LandingPage() {
  return (
    <div className="site">
      <SiteNav />
      <main>
        <section className="hero">
          <div className="hero-text">
            <h1>Your studio&apos;s record, kept from the messages you already send.</h1>
            <p className="hero-sub">
              Inhalt is a studio agent for small video production houses. It follows your client briefs, approvals and expenses, keeps every
              job up to date, and asks you only when it matters.
            </p>
            <div className="row">
              <Link href="/signin" className="btn btn-primary btn-lg">
                Open the demo studio
              </Link>
              <span className="muted small">No sign-up. Runs in your browser.</span>
            </div>
          </div>
          <div className="hero-scene" aria-label="Example: a WhatsApp approval becomes a record">
            <div className="scene-msg">
              <span className="scene-from">
                <MessageCircle size={13} aria-hidden="true" /> Ananya, Urban Plant group
              </span>
              Video 2 approved ✅ Please post it on Sunday.
            </div>
            <Mascot state="success" size="xl" label="Inhalt, the studio agent" />
            <div className="scene-record">
              <Check size={15} aria-hidden="true" />
              <span>
                <strong>Urban Plant video 2 moved to Delivered</strong>
                <span className="muted small">Ananya approves Urban Plant&apos;s videos. Goes live Sunday.</span>
              </span>
            </div>
          </div>
        </section>

        <section id="how" className="site-section">
          <h2>How it works</h2>
          <ol className="steps">
            {STEPS.map((s) => (
              <li key={s.title} className="card pad">
                <h3>{s.title}</h3>
                <p className="muted">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="channels">
            <span>
              <Mail size={16} aria-hidden="true" /> Email
            </span>
            <span>
              <MessageCircle size={16} aria-hidden="true" /> WhatsApp groups
            </span>
            <span>
              <Mic size={16} aria-hidden="true" /> Voice notes and bill photos
            </span>
          </div>
        </section>

        <section id="trust" className="site-section trust">
          <div>
            <h2>What it never does alone</h2>
            <p className="muted">You set how much Inhalt handles. Some things always wait for your tap.</p>
          </div>
          <ul className="locked card pad">
            {["Message a client", "Change a date you promised", "Share a statement", "Put money on a job when it isn't sure"].map((t) => (
              <li key={t}>
                <Lock size={15} aria-hidden="true" /> {t}
              </li>
            ))}
          </ul>
        </section>

        <section className="site-section cta card">
          <Mascot state="idle" size="lg" decorative />
          <div>
            <h2>Watch one month at FrameWorks Studio</h2>
            <p className="muted">
              The demo follows Urban Plant, a plant brand with five videos due this month and a January brief on the way. Send each message and see
              what Inhalt does. The messages are scripted; nothing connects to WhatsApp or email.
            </p>
            <Link href="/signin" className="btn btn-primary">
              Open the demo studio
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
