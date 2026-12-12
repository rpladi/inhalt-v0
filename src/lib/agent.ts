/**
 * The Inhalt agent, simulated. Nothing here talks to WhatsApp, Gmail or a model:
 * the messages are scripted and the agent's reading of them is written out by hand,
 * so the demo is honest about what it is. What is real is the behaviour: every record
 * carries its source, unsure items become decisions, client and money actions wait
 * for the owner, and the studio record (projects, videos, expenses) stays consistent.
 */
import { formatMoney, formatShortDate } from "./format";
import { URBAN_PLANT_ID } from "./seed";
import type {
  AgentActivity,
  AgentState,
  BrainFact,
  Db,
  Decision,
  Deliverable,
  Expense,
  InboxItem,
  Project,
  Statement,
  WorkStage,
} from "./types";

export const JAN_ID = "p-up-jan";
export const OWNER = { name: "Aarav Mehta", first: "Aarav", studio: "FrameWorks Studio", city: "Mumbai" };

const r = (rupees: number) => rupees * 100;

/* ----------------------------- history ----------------------------- */

const item = (
  id: string,
  channel: InboxItem["channel"],
  from: string,
  thread: string,
  at: string,
  text: string,
  meta?: string,
  status: InboxItem["status"] = "arrived",
): InboxItem => ({ id, channel, from, thread, at, text, meta, status });

const HISTORY: InboxItem[] = [
  item(
    "i-up-brief",
    "email",
    "Ananya Desai (Urban Plant)",
    "December social calendar: 5 videos",
    "2026-11-28T10:30:00.000Z",
    "Hi Aarav, for December we need five 30-second vertical videos: Monstera care, balcony garden setup, winter watering tips, gifting plants and a nursery tour. Fee ₹2,00,000, 50% now and 50% within 15 days of delivery. Two revision rounds per video. Product must be on screen within the first 20 seconds, and no other brand's logos please. All five by 20 Dec.",
  ),
  item("i-up-crew", "voice", "You", "Voice note", "2026-12-06T13:00:00.000Z", "Crew for both nursery days, forty-five thousand. Kabir, Vikram and Meera.", "0:07"),
  item("i-up-v1", "whatsapp", "Ananya Desai", "Urban Plant x FrameWorks", "2026-12-09T10:15:00.000Z", "Video 1 approved 👍 The Monstera one is lovely."),
  item(
    "i-up-v3",
    "whatsapp",
    "Ananya Desai",
    "Urban Plant x FrameWorks",
    "2026-12-10T08:40:00.000Z",
    "Video 3: there's a watering can with another brand's logo at 0:12, please remove. Aur Hindi subtitles bhi add kar do.",
  ),
  item("i-up-v2", "whatsapp", "Neha Iyer", "Urban Plant x FrameWorks", "2026-12-11T06:20:00.000Z", "Sent video 2 to Ananya for review."),
  item("i-brew-props", "photo", "You", "Bill photo", "2026-12-08T12:00:00.000Z", "Crawford Market vendors, set dressing and winter props, ₹22,000.", "Handwritten bill"),
  item("i-nim-v3", "whatsapp", "Priya Menon", "Nimbus x FrameWorks", "2026-12-10T11:30:00.000Z", "Explainer 3 needs the tax table updated again, sorry!"),
];

/* ------------------------------ scenario ------------------------------ */

/** The demo story, in order. Each arrives when the owner presses "Next message" or uses a shortcut. */
export const SCENARIO: InboxItem[] = [
  item(
    "sc-brief",
    "email",
    "Ananya Desai (Urban Plant)",
    "January campaign brief: 4 reels + hero film",
    "2026-12-11T15:10:00.000Z",
    "Hi Aarav! For January we'd love four 20-second reels (new indoor range, one each for Snake Plant, ZZ, Pothos and Peace Lily) plus one hero film for the website. Same terms as before: ₹2,40,000, 50% upfront. We want everything live in Republic Day week. Scripts by 5 Jan please.",
    undefined,
    "upcoming",
  ),
  item("sc-v2", "whatsapp", "Ananya Desai", "Urban Plant x FrameWorks", "2026-12-11T15:40:00.000Z", "Video 2 approved ✅ Please post it on Sunday.", undefined, "upcoming"),
  item("sc-v4", "whatsapp", "Neha Iyer", "Urban Plant x FrameWorks", "2026-12-11T16:05:00.000Z", "Video 4 first cut done, sending to Ananya tonight.", undefined, "upcoming"),
  item(
    "sc-voice",
    "voice",
    "You",
    "Voice note",
    "2026-12-11T16:30:00.000Z",
    "Paid eight thousand for the Airbnb, for the nursery tour pickup shots tomorrow. UPI se diya.",
    "0:09",
    "upcoming",
  ),
  item(
    "sc-bill",
    "photo",
    "You",
    "Bill photo",
    "2026-12-11T17:00:00.000Z",
    "Lightbox Rentals invoice no. 2291: Aputure 600d light kit, 9 to 10 Dec, ₹12,500. No client or job named.",
    "Printed invoice",
    "upcoming",
  ),
  item(
    "sc-change",
    "whatsapp",
    "Ananya Desai",
    "Urban Plant x FrameWorks",
    "2026-12-11T17:20:00.000Z",
    "Can we move the nursery tour video to 23 Dec? The new plants only arrive on the 21st.",
    undefined,
    "upcoming",
  ),
  item(
    "sc-upi",
    "upi",
    "HDFC Bank",
    "Payment message",
    "2026-12-11T17:40:00.000Z",
    "Rs 1,20,000.00 credited to a/c XX4471 by NEFT from URBAN PLANT RETAIL PVT LTD. Ref: JAN CAMPAIGN ADV.",
    "SMS",
    "upcoming",
  ),
  item(
    "sc-ishaan",
    "whatsapp",
    "Ishaan Kapoor",
    "Brew & Co. x FrameWorks",
    "2026-12-11T18:00:00.000Z",
    "Saw the hero film rough cut, love it! Only thing: can the latte art shot run a bit longer? Rest is good to go.",
    undefined,
    "upcoming",
  ),
  item(
    "sc-voice2",
    "voice",
    "You",
    "Voice note",
    "2026-12-11T18:20:00.000Z",
    "Sana ko saade saat hazaar diye, Nimbus explainer ke motion graphics ke liye. Ek din ka kaam.",
    "0:06",
    "upcoming",
  ),
  item(
    "sc-scope",
    "email",
    "Priya Menon (Nimbus Fintech)",
    "Quick add-on",
    "2026-12-11T18:45:00.000Z",
    "Hi Aarav, the team loved explainer 2. Could you also make a 15-second version for Instagram? Same footage, should be quick. Thanks!",
    undefined,
    "upcoming",
  ),
];

/* ------------------------------ seed ------------------------------ */

const act = (
  id: string,
  at: string,
  kind: AgentActivity["kind"],
  title: string,
  why: string,
  sourceIds: string[],
  projectId?: string,
  status: AgentActivity["status"] = "done",
): AgentActivity => ({ id, at, kind, title, why, sourceIds, projectId, status });

const fact = (
  id: string,
  topic: BrainFact["topic"],
  about: string | undefined,
  label: string,
  value: string,
  sourceIds: string[],
  learnedAt: string,
  confidence: BrainFact["confidence"] = "sure",
): BrainFact => ({ id, topic, about, label, value, sourceIds, learnedAt, confidence });

/** Stage for each seeded video, so the Work view tells the same story as the record. */
const SEED_WORK: AgentState["work"] = {
  "d-up-1": { stage: "Live", format: "30 s vertical reel", sourceId: "i-up-v1" },
  "d-up-2": { stage: "Review", format: "30 s vertical reel", sourceId: "i-up-v2" },
  "d-up-3": { stage: "Editing", format: "30 s vertical reel", blocker: "Remove the other brand's logo at 0:12 and add Hindi subtitles", sourceId: "i-up-v3" },
  "d-up-4": { stage: "Editing", format: "30 s vertical reel" },
  "d-up-5": { stage: "Production", format: "30 s vertical reel", note: "Pickup shots still to film at the nursery" },
  "d-brew-1": { stage: "Editing", format: "60 s horizontal film" },
  "d-brew-2": { stage: "Production", format: "15 s vertical cut-down" },
  "d-brew-3": { stage: "Production", format: "15 s vertical cut-down" },
  "d-nim-1": { stage: "Live", format: "90 s explainer" },
  "d-nim-2": { stage: "Review", format: "90 s explainer" },
  "d-nim-3": { stage: "Editing", format: "90 s explainer", blocker: "Third round of changes to the tax table; the contract covers two", sourceId: "i-nim-v3" },
  "d-lum-1": { stage: "Brief received", format: "45 s launch film" },
  "d-lum-2": { stage: "Brief received", format: "20 product stills" },
  "d-kal-1": { stage: "Live", format: "30 s TV spot" },
  "d-kal-2": { stage: "Live", format: "30 s TV spot" },
  "d-kal-3": { stage: "Live", format: "4 vertical reels" },
  "d-grf-1": { stage: "Brief received", format: "5 min highlights film" },
};

export function agentSeed(): AgentState {
  const agentLog: AgentActivity[] = [
    act("a-1", "2026-11-28T10:31:00.000Z", "read", "Read Urban Plant's December brief", "A brief from a known client arrived by email.", ["i-up-brief"], URBAN_PLANT_ID),
    act("a-2", "2026-11-28T10:31:30.000Z", "extracted", "Extracted 5 videos, ₹2,00,000 fee and a 20 Dec deadline", "The brief named each video, the fee, the payment terms and one date.", ["i-up-brief"], URBAN_PLANT_ID),
    act("a-3", "2026-12-06T13:01:00.000Z", "matched", "Matched ₹45,000 crew payment to Urban Plant", "Your voice note named the nursery days, which were Urban Plant's shoot.", ["i-up-crew"], URBAN_PLANT_ID, "auto"),
    act("a-4", "2026-12-08T12:01:00.000Z", "matched", "Matched ₹22,000 props bill to Brew & Co.", "Winter props match the Winter Menu set, the only set being dressed that week.", ["i-brew-props"], "p-brew", "auto"),
    act("a-5", "2026-12-09T10:16:00.000Z", "moved", "Moved Urban Plant video 1 to Live", "Ananya, the approver, approved it in the client group.", ["i-up-v1"], URBAN_PLANT_ID, "auto"),
    act("a-6", "2026-12-10T08:41:00.000Z", "noticed", "Noted changes on Urban Plant video 3: logo and subtitles", "Ananya asked for two fixes. That's revision 1 of the 2 in the brief.", ["i-up-v3"], URBAN_PLANT_ID),
    act("a-7", "2026-12-10T11:31:00.000Z", "noticed", "Nimbus explainer 3 is on its third round of changes", "The contract covers two rounds, so this one may be extra work to bill.", ["i-nim-v3"], "p-nimbus"),
    act("a-8", "2026-12-11T06:21:00.000Z", "moved", "Moved Urban Plant video 2 to Review", "Neha said she sent it to Ananya.", ["i-up-v2"], URBAN_PLANT_ID, "auto"),
  ].reverse();

  const brain: BrainFact[] = [
    fact("f-up-approver", "client", "Urban Plant", "Approver", "Ananya Desai approves every video", ["i-up-brief", "i-up-v1"], "2026-11-28T10:31:00.000Z"),
    fact("f-up-terms", "money", "Urban Plant", "Payment terms", "50% upfront, 50% within 15 days of delivery", ["i-up-brief"], "2026-11-28T10:31:00.000Z"),
    fact("f-up-revisions", "commitments", "Urban Plant", "Revisions", "2 revision rounds per video", ["i-up-brief"], "2026-11-28T10:31:00.000Z"),
    fact("f-up-rule-1", "preferences", "Urban Plant", "Brand rule", "Product on screen within the first 20 seconds", ["i-up-brief"], "2026-11-28T10:31:00.000Z"),
    fact("f-up-rule-2", "preferences", "Urban Plant", "Brand rule", "No other brand's logos in frame", ["i-up-brief", "i-up-v3"], "2026-12-10T08:41:00.000Z"),
    fact("f-up-lang", "preferences", "Urban Plant", "Language", "Wants Hindi subtitles on care-tip videos", ["i-up-v3"], "2026-12-10T08:41:00.000Z", "check"),
    fact("f-brew-approver", "client", "Brew & Co. Coffee", "Approver", "Ishaan Kapoor approves the Winter Menu films", [], "2026-11-20T09:00:00.000Z"),
    fact("f-nim-revisions", "commitments", "Nimbus Fintech", "Revisions", "Contract covers 2 rounds; explainer 3 is on its 3rd", ["i-nim-v3"], "2026-12-10T11:31:00.000Z"),
    fact("f-neha", "people", "Neha Iyer", "Role", "Editor. Cuts Urban Plant and Brew & Co. videos and sends them to clients", ["i-up-v2"], "2026-12-11T06:21:00.000Z"),
    fact("f-sana", "people", "Sana Qureshi", "Role", "Freelance motion designer, ₹7,500 a day", [], "2026-11-10T09:00:00.000Z"),
    fact("f-kabir", "people", "Kabir Singh", "Role", "Cinematographer on most shoots", ["i-up-crew"], "2026-12-06T13:01:00.000Z"),
    fact("f-flow-brief", "workflow", undefined, "How a month starts", "Briefs arrive by email near the 1st; scripts are approved in the client's WhatsApp group", ["i-up-brief"], "2026-11-28T10:31:00.000Z"),
    fact("f-flow-shoot", "workflow", undefined, "Shoot days", "Urban Plant videos are shot together at the Andheri nursery over two days", ["i-up-crew"], "2026-12-06T13:01:00.000Z"),
    fact("f-pref-client", "preferences", undefined, "Your rule", "Draft anything for a client, never send it without you", [], "2026-11-01T09:00:00.000Z"),
  ];

  return {
    inbox: [...HISTORY, ...SCENARIO.map((i) => ({ ...i }))],
    agentLog,
    decisions: [],
    brain,
    statements: [],
    autonomy: { recordWhenSure: true, moveVideos: true, messageCrew: false, briefingTime: "9:00 AM", notifyDecisions: true, notifyDaily: true },
    connections: [
      { id: "gmail", name: "Gmail", detail: "studio@frameworks.in", status: "connected" },
      { id: "whatsapp", name: "WhatsApp groups", detail: "5 client groups, 1 crew group", status: "connected" },
      { id: "voice", name: "Voice notes", detail: "Sent to Inhalt on WhatsApp", status: "connected" },
      { id: "photos", name: "Bill photos", detail: "Sent to Inhalt on WhatsApp", status: "connected" },
    ],
    work: structuredClone(SEED_WORK),
    expenseSources: {
      "x-up-1": { sourceId: "i-up-crew", confidence: "sure" },
      "x-brew-3": { sourceId: "i-brew-props", confidence: "sure" },
    },
  };
}

/** Old saved data, or a seed without the agent layer, gets the agent layer filled in. */
export function withAgent(db: Db): Db & AgentState {
  if (db.inbox && db.agentLog && db.decisions && db.brain && db.statements && db.autonomy && db.connections && db.work && db.expenseSources) {
    // Saved data from an older version may lack messages added to the story since.
    const missing = SCENARIO.filter((s) => !db.inbox!.some((i) => i.id === s.id));
    return (missing.length ? { ...db, inbox: [...db.inbox, ...missing.map((i) => ({ ...i }))] } : db) as Db & AgentState;
  }
  return { ...agentSeed(), ...db } as Db & AgentState;
}

/* ------------------------------ lookups ------------------------------ */

export function clientSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export interface ClientGroup {
  slug: string;
  name: string;
  contactName: string;
  projects: Project[];
}

export function clientsOf(db: Db): ClientGroup[] {
  const map = new Map<string, ClientGroup>();
  for (const p of db.projects) {
    const slug = clientSlug(p.client.name);
    const g = map.get(slug) ?? { slug, name: p.client.name, contactName: p.client.contactName, projects: [] };
    g.projects.push(p);
    map.set(slug, g);
  }
  return [...map.values()];
}

const STATUS_STAGE: Record<Deliverable["status"], WorkStage> = {
  "Not started": "Brief received",
  "In progress": "Editing",
  "Client review": "Review",
  Delivered: "Delivered",
};

export function stageOf(db: Db, d: Deliverable): WorkStage {
  return db.work?.[d.id]?.stage ?? STATUS_STAGE[d.status];
}

export function sourceOf(db: Db, id: string | undefined): InboxItem | undefined {
  return id ? db.inbox?.find((i) => i.id === id) : undefined;
}

/* ------------------------------ reducer ------------------------------ */

export type AgentAction =
  | { type: "agentReceive"; at: string; itemId: string }
  | { type: "agentProcess"; at: string; itemId: string }
  | { type: "resolveDecision"; at: string; decisionId: string; optionId: string }
  | { type: "updateFact"; at: string; factId: string; value: string }
  | { type: "removeFact"; at: string; factId: string }
  | { type: "prepareStatement"; at: string; projectId: string }
  | { type: "setStage"; at: string; deliverableId: string; stage: WorkStage }
  | { type: "moveExpense"; at: string; expenseId: string; projectId: string }
  | { type: "setAutonomy"; patch: Partial<AgentState["autonomy"]> }
  | { type: "setConnection"; id: AgentState["connections"][number]["id"]; status: AgentState["connections"][number]["status"] };

type Full = Db & AgentState;

function logAgent(db: Full, a: AgentActivity): Full {
  return { ...db, agentLog: [a, ...db.agentLog] };
}

function logRecord(db: Full, projectId: string, at: string, text: string): Full {
  return { ...db, activity: [{ id: `act-${at}-${db.activity.length}`, projectId, at, text }, ...db.activity] };
}

function ask(db: Full, d: Decision): Full {
  if (db.decisions.some((x) => x.id === d.id)) return db;
  return { ...db, decisions: [d, ...db.decisions] };
}

function learn(db: Full, f: BrainFact): Full {
  return { ...db, brain: [f, ...db.brain.filter((x) => x.id !== f.id)] };
}

function setWork(db: Full, id: string, patch: Partial<AgentState["work"][string]>): Full {
  const prev = db.work[id] ?? { stage: "Brief received" as WorkStage };
  return { ...db, work: { ...db.work, [id]: { ...prev, ...patch } } };
}

function patchDeliverable(db: Full, id: string, patch: Partial<Deliverable>): Full {
  return { ...db, deliverables: db.deliverables.map((d) => (d.id === id ? { ...d, ...patch } : d)) };
}

function addExpense(db: Full, x: Expense, sourceId: string, confidence: "sure" | "check"): Full {
  return {
    ...db,
    expenses: [x, ...db.expenses.filter((e) => e.id !== x.id)],
    expenseSources: { ...db.expenseSources, [x.id]: { sourceId, confidence } },
  };
}

/** What the agent does with each scripted message. Written out so the demo never pretends to more. */
const CONFIRM: Record<string, { setting: "moveVideos" | "recordWhenSure"; title: string; understood: string; projectId?: string }> = {
  "sc-v2": { setting: "moveVideos", title: "Move Urban Plant video 2 to Delivered?", understood: "Ananya wrote \"Video 2 approved\" in the Urban Plant group.", projectId: URBAN_PLANT_ID },
  "sc-v4": { setting: "moveVideos", title: "Move Urban Plant video 4 to Review?", understood: "Neha says the first cut is going to Ananya tonight.", projectId: URBAN_PLANT_ID },
  "sc-voice2": { setting: "recordWhenSure", title: "Log ₹7,500 to Sana for Nimbus?", understood: "Your voice note: ₹7,500 to Sana for a day of Nimbus explainer motion graphics.", projectId: "p-nimbus" },
  "sc-voice": { setting: "recordWhenSure", title: "Log ₹8,000 Airbnb to Urban Plant?", understood: "Your voice note: Airbnb for the nursery tour pickup shots, paid by UPI.", projectId: URBAN_PLANT_ID },
};

function processItem(db: Full, id: string, at: string, force = false): Full {
  const gate = CONFIRM[id];
  if (gate && !force && !db.autonomy[gate.setting]) {
    const next = logAgent(db, { ...act(`a-${id}-ask`, at, "asked", `Asked you to confirm: ${gate.title.replace(/\?$/, "")}`, "You've asked Inhalt to check with you before doing this on its own.", [id], gate.projectId, "awaiting"), decisionId: `dec-confirm-${id}` });
    return ask(next, {
      id: `dec-confirm-${id}`,
      at,
      kind: "confirm",
      title: gate.title,
      understood: gate.understood,
      uncertainty: "Inhalt is sure, but your settings say to check with you first.",
      sourceIds: [id],
      options: [
        { id: "yes", label: "Yes, do it", recommended: true },
        { id: "no", label: "No, leave it" },
      ],
      sensitive: false,
      projectId: gate.projectId,
      status: "open",
    });
  }
  switch (id) {
    case "sc-brief": {
      if (db.projects.some((p) => p.id === JAN_ID)) return db;
      const code = `FW-${db.projects.reduce((m, p) => Math.max(m, Number(p.code.replace(/\D/g, "")) || 0), 100) + 1}`;
      const project: Project = {
        id: JAN_ID,
        code,
        name: "January Indoor Range Campaign",
        type: "Social content",
        client: { name: "Urban Plant", contactName: "Ananya Desai", email: "ananya@urbanplant.in", phone: "+91 98100 22334" },
        scope: "Four 20-second reels for the new indoor range (Snake Plant, ZZ, Pothos, Peace Lily) and one hero film for the website. Scripts by 5 Jan. Live in Republic Day week.",
        contractValue: r(240000),
        estimatedBudget: r(150000),
        startDate: "2027-01-01",
        deadline: "2027-01-23",
        status: "Planning",
        team: [],
        createdAt: at,
      };
      const names = ["Reel 1: Snake Plant", "Reel 2: ZZ Plant", "Reel 3: Pothos", "Reel 4: Peace Lily", "Hero film for the website"];
      const formats = ["20 s vertical reel", "20 s vertical reel", "20 s vertical reel", "20 s vertical reel", "Format not given"];
      const deliverables: Deliverable[] = names.map((name, i) => ({
        id: `d-jan-${i + 1}`,
        projectId: JAN_ID,
        name,
        ownerId: null,
        dueDate: "2027-01-23",
        status: "Not started",
        approval: "Not sent",
        revisions: 0,
      }));
      let next: Full = { ...db, projects: [project, ...db.projects], deliverables: [...db.deliverables, ...deliverables] };
      deliverables.forEach((d, i) => {
        next = setWork(next, d.id, { stage: "Brief received", format: formats[i], sourceId: id, ...(i === 4 ? { blocker: "Length and format not in the brief" } : {}) });
      });
      next = logRecord(next, JAN_ID, at, `Brief read by Inhalt: ${formatMoney(project.contractValue)}, 5 deliverables`);
      next = logAgent(next, act(`a-${id}-read`, at, "read", "Read Urban Plant's January brief", "A new email from Ananya, Urban Plant's approver, with a fee and videos in it.", [id], JAN_ID));
      next = logAgent(next, act(`a-${id}-x`, at, "extracted", "Set up the January campaign: 4 reels, 1 hero film, ₹2,40,000", "The brief names each video and says \"same terms as before\", so the payment terms carry over.", [id, "i-up-brief"], JAN_ID));
      next = logAgent(next, act(`a-${id}-gap`, at, "noticed", "The hero film has no length or format", "The brief describes the reels in detail but says nothing about the film's length. Worth asking Ananya before scripting.", [id], JAN_ID));
      next = learn(next, fact("f-jan-scripts", "commitments", "Urban Plant", "January scripts", "Due 5 Jan", [id], at));
      next = learn(next, fact("f-jan-fee", "money", "Urban Plant", "January fee", "₹2,40,000, 50% upfront (same terms as December)", [id, "i-up-brief"], at));
      next = logAgent(next, { ...act(`a-${id}-ask`, at, "asked", "Asked you to confirm the January deadline", "\"Republic Day week\" could mean 23 Jan or 26 Jan.", [id], JAN_ID, "awaiting"), decisionId: "dec-jan-deadline" });
      return ask(next, {
        id: "dec-jan-deadline",
        at,
        kind: "deadline",
        title: "When is Urban Plant's January campaign due?",
        understood: "Ananya wants all 5 January videos \"live in Republic Day week\".",
        uncertainty: "That could mean Friday 23 Jan or Republic Day itself, 26 Jan. Studios usually deliver before the holiday, so I've pencilled in 23 Jan.",
        sourceIds: [id],
        options: [
          { id: "jan-23", label: "23 Jan", hint: "Friday before Republic Day", recommended: true },
          { id: "jan-26", label: "26 Jan", hint: "Republic Day" },
          { id: "ask", label: "Ask Ananya", hint: "I'll draft the question for you to send" },
        ],
        sensitive: true,
        projectId: JAN_ID,
        status: "open",
      });
    }
    case "sc-v2": {
      let next = patchDeliverable(db, "d-up-2", { status: "Delivered", approval: "Approved" });
      next = setWork(next, "d-up-2", { stage: "Delivered", sourceId: id, note: "Ananya asked for it to go live on Sunday" });
      next = logRecord(next, URBAN_PLANT_ID, at, "Promo video 2: Balcony garden setup: approved by client and delivered");
      next = learn(next, fact("f-up-post", "workflow", "Urban Plant", "Posting", "Approved videos go live on the next Sunday", [id], at, "check"));
      return logAgent(next, act(`a-${id}`, at, "moved", "Moved Urban Plant video 2 to Delivered", "Ananya, the approver, approved it in the client group. It goes live on Sunday.", [id], URBAN_PLANT_ID, "auto"));
    }
    case "sc-v4": {
      let next = patchDeliverable(db, "d-up-4", { status: "Client review", approval: "Pending" });
      next = setWork(next, "d-up-4", { stage: "Review", sourceId: id });
      next = logRecord(next, URBAN_PLANT_ID, at, "Promo video 4: Gifting plants: sent for client review");
      return logAgent(next, act(`a-${id}`, at, "moved", "Moved Urban Plant video 4 to Review", "Neha, the editor, said the first cut is going to Ananya tonight.", [id], URBAN_PLANT_ID, "auto"));
    }
    case "sc-voice": {
      const x: Expense = { id: "x-sc-voice", projectId: URBAN_PLANT_ID, date: "2026-12-11", category: "Location", description: "Airbnb for nursery tour pickup shots", paidTo: "Airbnb (UPI)", amount: r(8000) };
      let next = addExpense(db, x, id, "sure");
      next = setWork(next, "d-up-5", { note: "Pickup shots booked for tomorrow at the Airbnb", sourceId: id });
      next = logRecord(next, URBAN_PLANT_ID, at, "Expense recorded: ₹8,000 for Location (Airbnb for nursery tour pickup shots)");
      return logAgent(next, act(`a-${id}`, at, "matched", "Logged ₹8,000 Airbnb to Urban Plant, Location", "You said \"nursery tour pickup shots\". The nursery tour is Urban Plant video 5, the only open video with pickup shots.", [id], URBAN_PLANT_ID, "auto"));
    }
    case "sc-bill": {
      let next = logAgent(db, act(`a-${id}-read`, at, "read", "Read a Lightbox Rentals invoice for ₹12,500", "A bill photo arrived. Amount, vendor and dates were clear.", [id]));
      next = logAgent(next, { ...act(`a-${id}-ask`, at, "asked", "Asked you which client the ₹12,500 light kit is for", "Two jobs rented lights from Lightbox in that week, and the invoice names neither.", [id], undefined, "awaiting"), decisionId: "dec-bill" });
      return ask(next, {
        id: "dec-bill",
        at,
        kind: "attribution",
        title: "Which client is the ₹12,500 Lightbox bill for?",
        understood: "Aputure 600d light kit, rented 9 to 10 Dec, ₹12,500, from Lightbox Rentals.",
        uncertainty: "Urban Plant and Brew & Co. both rent from Lightbox, and both were in prep that week. The invoice doesn't name a job.",
        sourceIds: [id],
        options: [
          { id: "brew", label: "Brew & Co.", hint: "Hero film lighting prep, 9 to 10 Dec", recommended: true },
          { id: "urban", label: "Urban Plant", hint: "December videos" },
          { id: "split", label: "Split equally", hint: "₹6,250 each" },
        ],
        sensitive: true,
        status: "open",
      });
    }
    case "sc-upi": {
      const jan = db.projects.some((p) => p.id === JAN_ID);
      const projectId = jan ? JAN_ID : URBAN_PLANT_ID;
      let next = learn(db, fact("f-jan-advance", "money", "Urban Plant", "January advance", "₹1,20,000 received 11 Dec by NEFT (50% of ₹2,40,000)", [id], at));
      next = logRecord(next, projectId, at, "Payment received: ₹1,20,000 advance for the January campaign");
      return logAgent(
        next,
        act(
          `a-${id}`,
          at,
          "matched",
          "Matched ₹1,20,000 from Urban Plant to the January advance",
          "The bank message names Urban Plant and \"JAN CAMPAIGN ADV\", and 50% of the ₹2,40,000 January fee is exactly ₹1,20,000.",
          jan ? [id, "sc-brief"] : [id],
          projectId,
          "auto",
        ),
      );
    }
    case "sc-ishaan": {
      const d = db.deliverables.find((x) => x.id === "d-brew-1");
      if (!d) return db;
      let next = patchDeliverable(db, d.id, { revisions: d.revisions + 1, approval: "Changes requested" });
      next = setWork(next, d.id, { stage: "Editing", sourceId: id, blocker: "Make the latte art shot longer", note: "Ishaan is happy with the rest" });
      next = logRecord(next, "p-brew", at, "Hero film (60 s): client requested changes");
      next = learn(next, fact("f-brew-latte", "preferences", "Brew & Co. Coffee", "Taste", "Likes long, unhurried latte art shots", [id], at, "check"));
      return logAgent(next, act(`a-${id}`, at, "noticed", "Noted one change on Brew & Co.'s hero film", "Ishaan wants the latte art shot longer and is happy with the rest. That's revision 1.", [id], "p-brew"));
    }
    case "sc-voice2": {
      const x: Expense = { id: "x-sc-voice2", projectId: "p-nimbus", date: "2026-12-11", category: "Crew & freelancers", description: "Motion graphics for explainers, 1 day", paidTo: "Sana Qureshi", amount: r(7500) };
      let next = addExpense(db, x, id, "sure");
      next = logRecord(next, "p-nimbus", at, "Expense recorded: ₹7,500 for Crew & freelancers (Motion graphics, 1 day)");
      return logAgent(next, act(`a-${id}`, at, "matched", "Logged ₹7,500 to Sana for Nimbus, Crew & freelancers", "You said \"saade saat hazaar\" (₹7,500) for Nimbus motion graphics. That's Sana's day rate, so it matches one day.", [id], "p-nimbus", "auto"));
    }
    case "sc-scope": {
      const next = logAgent(db, { ...act(`a-${id}`, at, "asked", "Asked you about Nimbus's extra Instagram cut", "The Nimbus contract covers three explainers. A new version is extra work, and pricing it is your call.", [id], "p-nimbus", "awaiting"), decisionId: "dec-scope" });
      return ask(next, {
        id: "dec-scope",
        at,
        kind: "change-request",
        title: "Nimbus wants a 15-second Instagram cut. Charge for it?",
        understood: "Priya asked for a 15-second Instagram version of explainer 2, from the same footage.",
        uncertainty: "It isn't in the contract, and explainer 3 is already on an extra round of changes. A cut-down is usually about a day of Sana's time (₹7,500).",
        sourceIds: [id],
        options: [
          { id: "quote", label: "Quote ₹15,000", hint: "Adds it as extra work and drafts a reply for you", recommended: true },
          { id: "free", label: "Do it free", hint: "Adds it as goodwill" },
          { id: "later", label: "Not now", hint: "Drafts a polite reply for you" },
        ],
        sensitive: true,
        projectId: "p-nimbus",
        status: "open",
      });
    }
    case "sc-change": {
      let next = logAgent(db, { ...act(`a-${id}`, at, "asked", "Asked you about moving Urban Plant video 5 to 23 Dec", "Ananya asked to change a promised date. Client commitments always need you.", [id], URBAN_PLANT_ID, "awaiting"), decisionId: "dec-change" });
      next = setWork(next, "d-up-5", { blocker: "Waiting for new plants, due 21 Dec" });
      return ask(next, {
        id: "dec-change",
        at,
        kind: "change-request",
        title: "Move the nursery tour video from 20 Dec to 23 Dec?",
        understood: "Ananya wants video 5 on 23 Dec because the new plants arrive on 21 Dec.",
        uncertainty: "This changes a date you promised the client, and it pushes the last delivery, and the second payment, by 3 days.",
        sourceIds: [id],
        options: [
          { id: "accept", label: "Accept 23 Dec", hint: "I'll update the date and draft a reply for you", recommended: true },
          { id: "keep", label: "Keep 20 Dec", hint: "I'll draft a reply explaining why" },
        ],
        sensitive: true,
        projectId: URBAN_PLANT_ID,
        status: "open",
      });
    }
    default:
      return db;
  }
}

function resolve(db: Full, d: Decision, optionId: string, at: string): Full {
  const option = d.options.find((o) => o.id === optionId);
  if (!option) return db;
  let next: Full = {
    ...db,
    decisions: db.decisions.map((x) => (x.id === d.id ? { ...x, status: "resolved", resolution: { optionId, label: option.label, at } } : x)),
    agentLog: db.agentLog.map((a) => (a.decisionId === d.id ? { ...a, status: "done" } : a)),
  };
  const done = (title: string, why: string, kind: AgentActivity["kind"] = "confirmed") =>
    logAgent(next, act(`a-${d.id}-done`, at, kind, title, why, d.sourceIds, d.projectId));

  switch (d.id) {
    case "dec-jan-deadline": {
      const day = optionId === "jan-26" ? "2027-01-26" : "2027-01-23";
      if (optionId !== "ask") {
        next = { ...next, projects: next.projects.map((p) => (p.id === JAN_ID ? { ...p, deadline: day } : p)) };
        next = { ...next, deliverables: next.deliverables.map((x) => (x.projectId === JAN_ID ? { ...x, dueDate: day } : x)) };
        next = learn(next, fact("f-jan-deadline", "commitments", "Urban Plant", "January deadline", `All 5 videos by ${formatShortDate(day)}`, d.sourceIds, at));
        return done(`January deadline set to ${formatShortDate(day)}`, "You confirmed it.");
      }
      return done("Drafted a question to Ananya about the January deadline", "You chose to ask her. The draft waits for you to send it; Inhalt never messages clients on its own.", "prepared");
    }
    case "dec-bill": {
      const base: Omit<Expense, "id" | "projectId" | "amount"> = { date: "2026-12-10", category: "Equipment rental", description: "Aputure 600d light kit, 9 to 10 Dec", paidTo: "Lightbox Rentals" };
      if (optionId === "split") {
        next = addExpense(next, { ...base, id: "x-sc-bill-a", projectId: URBAN_PLANT_ID, amount: r(6250) }, "sc-bill", "sure");
        next = addExpense(next, { ...base, id: "x-sc-bill-b", projectId: "p-brew", amount: r(6250) }, "sc-bill", "sure");
        return done("Split ₹12,500 light kit between Urban Plant and Brew & Co.", "You chose to split it equally.");
      }
      const projectId = optionId === "urban" ? URBAN_PLANT_ID : "p-brew";
      const client = optionId === "urban" ? "Urban Plant" : "Brew & Co.";
      next = addExpense(next, { ...base, id: "x-sc-bill", projectId, amount: r(12500) }, "sc-bill", "sure");
      next = learn(next, fact("f-lightbox", "money", client, "Vendor", "Rents lights from Lightbox Rentals", ["sc-bill"], at));
      return done(`Logged ₹12,500 light kit to ${client}`, "You told me which client it was for. I'll remember Lightbox bills for this kind of job.");
    }
    case "dec-change": {
      if (optionId === "accept") {
        next = patchDeliverable(next, "d-up-5", { dueDate: "2026-12-23" });
        next = { ...next, projects: next.projects.map((p) => (p.id === URBAN_PLANT_ID ? { ...p, deadline: "2026-12-23" } : p)) };
        next = setWork(next, "d-up-5", { blocker: "Waiting for new plants, due 21 Dec", note: "Moved to 23 Dec at Ananya's request" });
        next = logRecord(next, URBAN_PLANT_ID, at, "Promo video 5: Nursery tour: due date moved to 23 Dec");
        return done("Moved Urban Plant video 5 to 23 Dec and drafted a reply", "You accepted Ananya's request. The reply waits for you to send it.");
      }
      return done("Kept video 5 on 20 Dec and drafted a reply", "You kept the promised date. The reply waits for you to send it.");
    }
    case "dec-scope": {
      if (optionId === "later") return done("Drafted a reply to Priya declining for now", "You chose not to take it on yet. The draft waits for you to send it.", "prepared");
      const quote = optionId === "quote";
      const v: Deliverable = { id: "d-nim-4", projectId: "p-nimbus", name: "Explainer 2: Instagram cut (15 s)", ownerId: "m-sana", dueDate: "2026-12-18", status: "Not started", approval: "Not sent", revisions: 0 };
      next = { ...next, deliverables: [...next.deliverables.filter((x) => x.id !== v.id), v] };
      if (quote) next = { ...next, projects: next.projects.map((p) => (p.id === "p-nimbus" ? { ...p, contractValue: p.contractValue + r(15000) } : p)) };
      next = setWork(next, v.id, { stage: "Brief received", format: "15 s vertical cut-down", sourceId: "sc-scope", note: quote ? "Quoted ₹15,000 as extra work" : "Done as goodwill" });
      next = logRecord(next, "p-nimbus", at, `Deliverable added: ${v.name}${quote ? " (₹15,000 extra)" : ""}`);
      return done(quote ? "Added the Instagram cut at ₹15,000 and drafted a reply" : "Added the Instagram cut as goodwill and drafted a reply", "You decided. The reply to Priya waits for you to send it.");
    }
    default: {
      if (d.kind === "confirm") {
        const itemId = d.id.replace("dec-confirm-", "");
        return optionId === "yes" ? processItem(next, itemId, at, true) : done("Left it as it was", "You said no.");
      }
      if (d.kind === "share-statement") {
        const statementId = d.id.replace("dec-share-", "");
        if (optionId === "share") {
          next = { ...next, statements: next.statements.map((s) => (s.id === statementId ? { ...s, status: "shared", sharedAt: at } : s)) };
          return done("Marked the December statement as shared with Urban Plant", "You approved it. In this prototype nothing is actually emailed.", "shared");
        }
        return done("Kept the December statement as a draft", "You chose not to share it yet.");
      }
      return next;
    }
  }
}

export function prepareStatement(db: Full, projectId: string, at: string): Full {
  const project = db.projects.find((p) => p.id === projectId);
  if (!project) return db;
  const id = `st-${projectId}-2026-12`;
  const vids = db.deliverables.filter((d) => d.projectId === projectId);
  const delivered = vids.filter((d) => d.status === "Delivered").length;
  const spent = db.expenses.filter((x) => x.projectId === projectId).reduce((s, x) => s + x.amount, 0);
  const observations = [
    `${delivered} of ${vids.length} videos delivered so far.`,
    spent > project.estimatedBudget * 0.9
      ? `Spending is at ${Math.round((spent / project.estimatedBudget) * 100)}% of the planned budget.`
      : `Spending is within the planned budget (${Math.round((spent / project.estimatedBudget) * 100)}%).`,
  ];
  const revised = vids.filter((d) => d.revisions > 0).length;
  if (revised) observations.push(`${revised} video${revised === 1 ? "" : "s"} needed a revision; all within the 2 rounds in the brief.`);
  if (db.decisions.some((x) => x.status === "open" && x.kind === "attribution")) observations.push("One bill is still waiting for you to say which client it belongs to.");
  const statement: Statement = { id, projectId, month: "December 2026", preparedAt: at, status: "draft", observations };
  let next: Full = { ...db, statements: [statement, ...db.statements.filter((s) => s.id !== id)] };
  next = logAgent(next, act(`a-${id}`, at, "prepared", `Prepared ${project.client.name}'s December statement`, "You asked for it. Every line links to where it came from.", [], projectId));
  next = logAgent(next, { ...act(`a-${id}-ask`, at, "asked", `Asked to share ${project.client.name}'s statement`, "Anything sent to a client needs you.", [], projectId, "awaiting"), decisionId: `dec-share-${id}` });
  return ask(
    { ...next, decisions: next.decisions.filter((x) => x.id !== `dec-share-${id}`) },
    {
      id: `dec-share-${id}`,
      at,
      kind: "share-statement",
      title: `Share the December statement with ${project.client.contactName}?`,
      understood: `The statement for ${project.client.name} is ready: ${formatMoney(project.contractValue)} fee, ${formatMoney(spent)} spent.`,
      uncertainty: "Anything that goes to a client waits for you.",
      sourceIds: [],
      options: [
        { id: "share", label: "Share with client", hint: "Marks it as shared (no real email in this prototype)", recommended: true },
        { id: "later", label: "Not yet" },
      ],
      sensitive: true,
      projectId,
      status: "open",
    },
  );
}

const STAGE_STATUS: Record<WorkStage, Pick<Deliverable, "status">> = {
  "Brief received": { status: "Not started" },
  Production: { status: "In progress" },
  Editing: { status: "In progress" },
  Review: { status: "Client review" },
  Delivered: { status: "Delivered" },
  Live: { status: "Delivered" },
};

export function agentReducer(input: Db, action: AgentAction): Db {
  const db = withAgent(input);
  switch (action.type) {
    case "agentReceive":
      return { ...db, inbox: db.inbox.map((i) => (i.id === action.itemId ? { ...i, status: "arrived" } : i)) };
    case "agentProcess":
      return processItem(db, action.itemId, action.at);
    case "resolveDecision": {
      const d = db.decisions.find((x) => x.id === action.decisionId);
      return d && d.status === "open" ? resolve(db, d, action.optionId, action.at) : db;
    }
    case "updateFact": {
      const f = db.brain.find((x) => x.id === action.factId);
      if (!f) return db;
      const next = { ...db, brain: db.brain.map((x) => (x.id === f.id ? { ...x, value: action.value, editedByOwner: true, confidence: "sure" as const } : x)) };
      return logAgent(next, act(`a-fact-${f.id}-${action.at}`, action.at, "corrected", `You corrected: ${f.label}${f.about ? ` (${f.about})` : ""}`, "Inhalt will use your version from now on.", f.sourceIds));
    }
    case "removeFact": {
      const f = db.brain.find((x) => x.id === action.factId);
      if (!f) return db;
      const next = { ...db, brain: db.brain.filter((x) => x.id !== f.id) };
      return logAgent(next, act(`a-fact-rm-${f.id}-${action.at}`, action.at, "corrected", `You removed: ${f.label}${f.about ? ` (${f.about})` : ""}`, "Inhalt won't relearn it without asking.", f.sourceIds));
    }
    case "prepareStatement":
      return prepareStatement(db, action.projectId, action.at);
    case "setStage": {
      const d = db.deliverables.find((x) => x.id === action.deliverableId);
      if (!d) return db;
      let next = patchDeliverable(db, d.id, {
        ...STAGE_STATUS[action.stage],
        approval: action.stage === "Delivered" || action.stage === "Live" ? "Approved" : action.stage === "Review" ? "Pending" : d.approval,
      });
      next = setWork(next, d.id, { stage: action.stage, sourceId: undefined, note: "Set by you" });
      next = logRecord(next, d.projectId, action.at, `${d.name}: stage set to ${action.stage}`);
      return logAgent(next, act(`a-stage-${d.id}-${action.at}`, action.at, "corrected", `You moved ${d.name} to ${action.stage}`, "A correction from you. Inhalt keeps your version.", [], d.projectId));
    }
    case "moveExpense": {
      const x = db.expenses.find((e) => e.id === action.expenseId);
      const p = db.projects.find((pp) => pp.id === action.projectId);
      if (!x || !p) return db;
      const next = { ...db, expenses: db.expenses.map((e) => (e.id === x.id ? { ...e, projectId: p.id } : e)) };
      return logAgent(next, act(`a-mv-${x.id}-${action.at}`, action.at, "corrected", `You moved ${formatMoney(x.amount)} ${x.description.toLowerCase()} to ${p.client.name}`, "A correction from you. Inhalt will match similar bills this way.", db.expenseSources[x.id] ? [db.expenseSources[x.id].sourceId] : [], p.id));
    }
    case "setAutonomy":
      return { ...db, autonomy: { ...db.autonomy, ...action.patch } };
    case "setConnection":
      return { ...db, connections: db.connections.map((c) => (c.id === action.id ? { ...c, status: action.status } : c)) };
  }
}

/** The next scripted message still waiting to arrive, if any. */
export function nextScenarioItem(db: Db): InboxItem | undefined {
  return db.inbox?.find((i) => i.status === "upcoming");
}

/** What Inhalt says it is doing while it handles a message. */
export function workingLabel(i: InboxItem): string {
  switch (i.channel) {
    case "email":
      return `Reading ${i.from.split(" (")[0]}'s email`;
    case "voice":
      return "Listening to your voice note";
    case "photo":
      return "Reading the bill photo";
    default:
      return `Reading the ${i.thread} group`;
  }
}
