import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Mascot } from "@/components/mascot";
import { Showcase } from "@/components/site/showcase";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteNav } from "@/components/site/site-nav";

export const metadata: Metadata = {
  title: "Inhalt · Your studio's record, kept by itself",
  description:
    "Inhalt reads the messages a small video studio already sends and keeps the record from them: briefs, video stages, expenses and the month-end statement. You tap to approve anything a client or your money sees.",
};

const PROBLEMS = [
  {
    title: "The record is the diary",
    text: "Briefs in email, approvals in the client group, expenses on paper. The real state of the studio is in the owner's head.",
  },
  {
    title: "Month-end is a reconstruction",
    text: "Four days of scrolling WhatsApp to work out what was spent, what was delivered and what a client still owes.",
  },
  {
    title: "A tool nobody fills in",
    text: "Project trackers assume someone types the update. In a studio of six, that someone is the owner, after the shoot.",
  },
  {
    title: "Approvals go quiet",
    text: "A script sits unapproved for nine days and the shoot date moves. Nobody was watching the gap.",
  },
];

const HOW = [
  {
    step: "It reads",
    text: "Client WhatsApp groups, the studio inbox, your voice notes, photos of bills. All simulated in this prototype.",
  },
  {
    step: "It records",
    text: "A brief becomes a project with deliverables and dates. “Script approved” moves a video on. A voice note becomes an expense.",
  },
  {
    step: "It asks",
    text: "When it is unsure, or when a client or your money is involved, it brings you one card with the answer already drafted.",
  },
];

const DOES = [
  {
    phase: "Keeps the record",
    items: [
      "Projects and deliverables built from a brief, not typed in",
      "Video stages moved from what the client said in the group",
      "Expenses from voice notes and bill photos, in Hindi or English",
      "A month-end statement per client, ready for your tap",
    ],
  },
  {
    phase: "Watches the studio",
    items: [
      "A morning update: what needs you, what is happening, what is stuck",
      "A mid-month warning when a client's budget is going to run out",
      "Chases an approval that has gone quiet",
      "Flags a crew or gear clash before you promise the day twice",
      "Sends the next day's call times to your own crew",
      "Writes the handover note when work changes hands",
    ],
  },
  {
    phase: "Speaks for the studio",
    items: [
      "Drafts the approval request, the status update and the budget note",
      "You read it, change it if you like, and send it",
      "Nothing a client reads leaves without your tap",
    ],
  },
];

const PRICING = [
  {
    name: "Solo",
    price: "₹1,500",
    note: "per month",
    for: "An owner-operator with two or three retainer clients.",
    points: ["3 client groups", "Voice and bill capture", "Month-end statements", "Phone and web"],
  },
  {
    name: "Studio",
    price: "₹4,500",
    note: "per month",
    for: "Two to fifteen crew, three to six brand clients.",
    points: ["Unlimited client groups", "Crew and gear clash warnings", "Drafted client messages", "Handover notes", "Studio brain with corrections"],
    featured: true,
  },
  {
    name: "Studio+",
    price: "Let's talk",
    note: "",
    for: "A studio that wants its own model and its own rules.",
    points: ["Private model for the studio's own data", "An agent per person", "Workflows that learn from your corrections", "Onboarding with a person"],
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-base-200">
      <SiteNav />

      <main>
        <section className="relative overflow-hidden bg-base-100 border-b border-base-300">
          <div className="max-w-6xl mx-auto px-6 lg:px-10 py-16 lg:py-24 grid lg:grid-cols-2 gap-10 items-center">
            <div className="flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <Mascot size={44} state="listening" />
                <span className="text-sm text-base-content/60">Inhalt is reading your groups</span>
              </div>
              <h1 className="text-4xl lg:text-5xl font-semibold leading-tight tracking-tight">
                Your studio&rsquo;s record, kept from the messages you already send.
              </h1>
              <p className="text-lg text-base-content/70 max-w-xl">
                Inhalt sits on your client groups, your inbox and your voice notes. It builds the projects, moves the
                videos, records the money, and writes the month-end statement. Anything a client or your money sees
                waits for your tap.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/signin?start=1" className="btn btn-primary">
                  Open the demo studio
                </Link>
                <Link href="/m" className="btn btn-ghost">
                  See the phone view
                </Link>
              </div>
              <p className="text-xs text-base-content/50">
                A prototype with a scripted day at Chaukhat Studio. No account, no connection, nothing real.
              </p>
            </div>
            <div className="relative aspect-4/3 rounded-box overflow-hidden">
              <Image
                src="/hero.jpg"
                alt=""
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-6 lg:px-10 py-16">
          <h2 className="text-2xl lg:text-3xl font-semibold mb-2">Why a small studio has no record</h2>
          <p className="text-base-content/60 mb-8 max-w-2xl">
            From interviews with owners running three to six retainer clients out of a WhatsApp group and a paper diary.
          </p>
          <div className="grid gap-4 md:grid-cols-2">
            {PROBLEMS.map((p) => (
              <div key={p.title} className="card card-border bg-base-100">
                <div className="card-body gap-1">
                  <h3 className="font-semibold">{p.title}</h3>
                  <p className="text-sm text-base-content/70">{p.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="how" className="bg-base-100 border-y border-base-300">
          <div className="max-w-6xl mx-auto px-6 lg:px-10 py-16">
            <h2 className="text-2xl lg:text-3xl font-semibold mb-8">How it works</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {HOW.map((h, i) => (
                <div key={h.step} className="card card-border bg-base-200">
                  <div className="card-body gap-2">
                    <span className="badge badge-soft badge-secondary w-fit">{i + 1}</span>
                    <h3 className="text-lg font-semibold">{h.step}</h3>
                    <p className="text-sm text-base-content/70">{h.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="alert alert-soft mt-6">
              <span className="text-sm">
                You set how much Inhalt may do alone. Money never moves on its own, and a client never reads anything
                you have not sent.
              </span>
            </div>
          </div>
        </section>

        <section id="does" className="max-w-6xl mx-auto px-6 lg:px-10 py-16">
          <h2 className="text-2xl lg:text-3xl font-semibold mb-8">What it does</h2>
          <div className="grid gap-4 lg:grid-cols-3">
            {DOES.map((group) => (
              <div key={group.phase} className="card card-border bg-base-100">
                <div className="card-body gap-3">
                  <h3 className="text-lg font-semibold">{group.phase}</h3>
                  <ul className="flex flex-col gap-2">
                    {group.items.map((item) => (
                      <li key={item} className="text-sm text-base-content/70 pl-4 border-l-2 border-primary/40">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
          <div className="card card-border bg-base-100 mt-6">
            <div className="card-body gap-2">
              <h3 className="font-semibold">The whole studio record is still there</h3>
              <p className="text-sm text-base-content/70 max-w-3xl">
                Inhalt does not replace the forms. Every project, deliverable, booking, crew member, piece of gear and
                expense can still be entered, edited and reported on by hand in the web app, with the full financial
                model: contracted and recognised revenue, forecast and realised profit, margins, budget use, expense
                breakdowns and over-budget warnings. The agent sits on top: it fills the form in, offers to, or stays
                out of the way, as you prefer.
              </p>
            </div>
          </div>
        </section>

        <section id="screens" className="bg-base-100 border-y border-base-300">
          <div className="max-w-6xl mx-auto px-6 lg:px-10 py-16">
            <h2 className="text-2xl lg:text-3xl font-semibold mb-2">The screens</h2>
            <p className="text-base-content/60 mb-8 max-w-2xl">
              Mobile is the day. Web is the record. Open any of them in the demo studio.
            </p>
            <Showcase />
          </div>
        </section>

        <section id="pricing" className="max-w-6xl mx-auto px-6 lg:px-10 py-16">
          <h2 className="text-2xl lg:text-3xl font-semibold mb-2">Pricing</h2>
          <p className="text-base-content/60 mb-8 max-w-2xl">
            Indicative for this prototype. Nothing is charged and there is nothing to buy.
          </p>
          <div className="grid gap-4 lg:grid-cols-3 items-start">
            {PRICING.map((tier) => (
              <div
                key={tier.name}
                className={`card card-border bg-base-100 ${tier.featured ? "border-primary border-2" : ""}`}
              >
                <div className="card-body gap-3">
                  {tier.featured && <span className="badge badge-primary w-fit">Most studios</span>}
                  <h3 className="text-lg font-semibold">{tier.name}</h3>
                  <p className="text-3xl font-semibold">
                    {tier.price}
                    {tier.note && <span className="text-sm font-normal text-base-content/60"> {tier.note}</span>}
                  </p>
                  <p className="text-sm text-base-content/70">{tier.for}</p>
                  <ul className="flex flex-col gap-1 mt-1">
                    {tier.points.map((point) => (
                      <li key={point} className="text-sm text-base-content/70">
                        {point}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/signin?start=1"
                    className={`btn btn-sm mt-2 ${tier.featured ? "btn-primary" : ""}`}
                  >
                    Open the demo studio
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-base-100 border-t border-base-300">
          <div className="max-w-6xl mx-auto px-6 lg:px-10 py-16 flex flex-col items-start gap-4">
            <Mascot size={56} state="done" />
            <h2 className="text-2xl lg:text-3xl font-semibold">See one day at a studio that runs on Inhalt</h2>
            <p className="text-base-content/70 max-w-2xl">
              Thirteen things happen in a scripted day at Chaukhat Studio: a brief arrives, a script is approved, a bill
              is photographed, an editor falls sick, a camera is promised twice, and the month closes. Play them in
              order and watch the record build itself.
            </p>
            <Link href="/signin?start=1" className="btn btn-primary">
              Open the demo studio
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
