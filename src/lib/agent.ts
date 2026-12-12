import { TODAY } from "./format";
import type {
  AgentLogEntry,
  AgentState,
  Ask,
  AutonomyKey,
  AutonomyLevel,
  AutonomyRow,
  BrainFact,
  ChatMessage,
  DbWithAgent,
  Decision,
  Draft,
  FeedItem,
  SourceMessage,
} from "./agent-types";
import type { Db, Deliverable, Expense, Project } from "./types";

const r = (rupees: number) => rupees * 100;

/** The video stages Inhalt reads from messages. They sit beside the four delivery statuses. */
export const VIDEO_STAGES = [
  "Brief received",
  "Script approved",
  "Shoot",
  "Edit",
  "Client review",
  "Delivered",
  "Live",
] as const;
export type VideoStage = (typeof VIDEO_STAGES)[number];

export const AUTONOMY_ROWS: Omit<AutonomyRow, "level">[] = [
  { key: "record", label: "Record what it reads", help: "Briefs, approvals, expenses and schedule changes." },
  { key: "callTimes", label: "Send call times to the crew", help: "The next day's call time and location. Never to a client." },
  { key: "handovers", label: "Write handover notes", help: "When work moves from one person to another." },
  { key: "reassign", label: "Reassign work", help: "When someone is unavailable.", locked: [] },
  { key: "nudge", label: "Nudge a client", help: "Chase a silent approval.", locked: ["auto"] },
  { key: "clientMessage", label: "Send a message to a client", help: "Inhalt writes it. You send it.", locked: ["auto"] },
  { key: "money", label: "Anything about money", help: "Payments, invoices, statements.", locked: ["auto", "ask"] },
];

const DEFAULT_AUTONOMY: Record<AutonomyKey, AutonomyLevel> = {
  record: "auto",
  callTimes: "auto",
  handovers: "auto",
  reassign: "ask",
  nudge: "ask",
  clientMessage: "ask",
  money: "never",
};

/** Timestamps for the scripted day, so the demo reads the same whenever it is shown. */
const at = (time: string) => `2026-12-11T${time}:00.000Z`;

function seedFacts(): BrainFact[] {
  const f = (
    id: string,
    subject: string,
    subjectKind: BrainFact["subjectKind"],
    text: string,
    learnedAt: string,
    confidence: BrainFact["confidence"] = "sure",
    projectId?: string,
    sourceId?: string,
  ): BrainFact => ({ id, subject, subjectKind, text, learnedAt, confidence, projectId, sourceId });
  return [
    f("f-up-1", "Urban Plant", "client", "Voice-over must be Hinglish, not pure English.", "2026-12-04", "sure", "p-urban", "msg-seed-1"),
    f("f-up-2", "Urban Plant", "client", "Ananya Desai approves. Her team cannot sign off alone.", "2026-12-02", "sure", "p-urban"),
    f("f-up-3", "Urban Plant", "preference", "Pays 50% on signing, 50% on delivery.", "2026-12-02", "sure", "p-urban"),
    f("f-up-4", "Urban Plant", "promise", "Two revision rounds per video.", "2026-12-02", "sure", "p-urban"),
    f("f-neha", "Neha Iyer", "person", "Editor. Has cut every Urban Plant video so far.", "2026-11-28", "sure"),
    f("f-arjun", "Arjun Rao", "person", "Colourist who also edits. Free until Thursday.", "2026-12-09", "sure"),
    f("f-brew", "Brew & Co. Coffee", "client", "Ishaan Kapoor replies late on weekends. Monday is the reliable day.", "2026-11-30", "check", "p-brew"),
    f("f-nimbus", "Nimbus Fintech", "client", "Legal reviews every script. Allow three extra days.", "2026-11-15", "sure", "p-nimbus"),
    f("f-light", "Aputure 600d light kit", "gear", "Lent to Vikram's friend on 6 Dec. Not back yet.", "2026-12-06", "check"),
    f("f-vendor", "Lightbox Rentals", "vendor", "Gives the studio a 10% rate. Invoices on the 1st.", "2026-11-20", "sure"),
  ];
}

function seedMessages(): SourceMessage[] {
  return [
    { id: "msg-seed-1", kind: "whatsapp", from: "Ananya Desai · Urban Plant group", at: "2026-12-04T09:12:00.000Z", text: "Hinglish rakhna, pure English se audience connect nahi karti.", projectId: "p-urban" },
    { id: "msg-seed-2", kind: "whatsapp", from: "Ananya Desai · Urban Plant group", at: "2026-12-09T11:40:00.000Z", text: "Video 1 is live, thank you! Video 3 needs the watering shot changed.", projectId: "p-urban" },
    { id: "msg-seed-3", kind: "email", from: "ananya@urbanplant.in", at: "2026-12-02T06:30:00.000Z", text: "December brief: five 30-second videos, two revisions each, delivery by the 20th.", projectId: "p-urban" },
  ];
}

export function emptyAgent(): AgentState {
  return {
    played: 0,
    messages: seedMessages(),
    asks: [
      { id: "ask-up-1", projectId: "p-urban", kind: "promise", text: "Five 30-second videos in December", sourceId: "msg-seed-3", state: "pending" },
      { id: "ask-up-2", projectId: "p-urban", kind: "promise", text: "Two revision rounds per video", sourceId: "msg-seed-3", state: "done" },
      { id: "ask-up-3", projectId: "p-urban", kind: "promise", text: "Delivery by the 20th", sourceId: "msg-seed-3", state: "pending" },
      { id: "ask-up-4", projectId: "p-urban", kind: "ask", text: "Hinglish voice-over", sourceId: "msg-seed-1", state: "done" },
      { id: "ask-up-5", projectId: "p-urban", kind: "ask", text: "Change the watering shot in video 3", sourceId: "msg-seed-2", state: "pending" },
      { id: "ask-brew-1", projectId: "p-brew", kind: "promise", text: "One hero film and two cut-downs", sourceId: "msg-seed-3", state: "pending" },
      { id: "ask-nim-1", projectId: "p-nimbus", kind: "promise", text: "Three explainers, legal-reviewed scripts", sourceId: "msg-seed-3", state: "pending" },
    ],
    drafts: [],
    facts: seedFacts(),
    decisions: [],
    log: [
      { id: "log-seed-1", at: "2026-12-09T10:15:00.000Z", what: "Marked promo video 1 approved and live", why: "Ananya said so in the client group", sourceId: "msg-seed-2", projectId: "p-urban", how: "auto" },
      { id: "log-seed-2", at: "2026-12-04T09:13:00.000Z", what: "Recorded the Hinglish voice-over rule", why: "Ananya asked for it in the group", sourceId: "msg-seed-1", projectId: "p-urban", how: "auto" },
    ],
    feed: [],
    autonomy: { ...DEFAULT_AUTONOMY },
    fill: "everything",
    morningUpdateAt: "08:00",
    stages: {
      "d-up-1": "Live",
      "d-up-2": "Client review",
      "d-up-3": "Edit",
      "d-up-4": "Script approved",
      "d-up-5": "Brief received",
      "d-brew-1": "Edit",
      "d-nim-2": "Client review",
      "d-nim-3": "Edit",
    },
    revisionLimits: { "d-up-1": 2, "d-up-2": 2, "d-up-3": 2, "d-up-4": 2, "d-up-5": 2, "d-nim-3": 2 },
    overruled: [],
    chat: [
      {
        id: "chat-seed-1",
        at: "2026-12-10T02:30:00.000Z",
        from: "inhalt",
        kind: "morning",
        text: "Yesterday: video 1 went live, Urban Plant asked for a change on video 3, and ₹20,000 went to Sana for motion graphics. Nothing needs you this morning.",
      },
    ],
  };
}

/** Adds the agent layer to data saved before it existed, or to the plain seed. */
export function withAgent(db: Db | DbWithAgent): DbWithAgent {
  const agent = (db as DbWithAgent).agent;
  if (!agent) return { ...db, agent: emptyAgent() };
  return { ...db, agent: { ...emptyAgent(), ...agent } } as DbWithAgent;
}

export interface ScriptedBeat {
  n: number;
  title: string;
  source: string;
  pitch: boolean;
  play(db: DbWithAgent): void;
}

let counter = 0;
const uid = (prefix: string) => `${prefix}-${(counter += 1)}`;

function log(db: DbWithAgent, entry: Omit<AgentLogEntry, "id">) {
  db.agent.log.unshift({ id: uid("log"), ...entry });
}

function feed(db: DbWithAgent, item: Omit<FeedItem, "id">) {
  db.agent.feed.unshift({ id: uid("feed"), ...item });
}

function note(db: DbWithAgent, projectId: string, at_: string, text: string) {
  db.activity.unshift({ id: uid("act"), projectId, at: at_, text });
}

function message(db: DbWithAgent, msg: SourceMessage) {
  db.agent.messages.unshift(msg);
}

function fact(db: DbWithAgent, f: Omit<BrainFact, "id">) {
  db.agent.facts.unshift({ id: uid("fact"), ...f });
}

function decision(db: DbWithAgent, d: Omit<Decision, "id" | "state">) {
  db.agent.decisions.unshift({ id: uid("dec"), state: "open", ...d });
}

function chat(db: DbWithAgent, c: Omit<ChatMessage, "id">) {
  db.agent.chat.push({ id: uid("chat"), ...c });
}

const JAN_PROJECT = "p-upjan";

/** The scripted month. Thirteen beats; six of them make the short pitch path. */
export const SCENARIO: ScriptedBeat[] = [
  {
    n: 1,
    title: "Urban Plant's January brief arrives by email",
    source: "Email",
    pitch: true,
    play(db) {
      const msgId = uid("msg");
      message(db, {
        id: msgId,
        kind: "email",
        from: "ananya@urbanplant.in",
        at: at("03:40"),
        text:
          "Hi team, January plan: four videos again, same 30-second format. Please keep the Hinglish voice-over. Two revisions each. We'd like one vertical cut for Reels this time. Budget is the same as December. Need them out before the sale starts.",
      });
      const project: Project = {
        id: JAN_PROJECT,
        code: "FW-107",
        name: "January Video Production",
        type: "Social content",
        client: { name: "Urban Plant", contactName: "Ananya Desai", email: "ananya@urbanplant.in", phone: "+91 98100 22334" },
        scope: "Four 30-second videos for Urban Plant's January social calendar, with a vertical cut for Reels. Hinglish voice-over. Two revision rounds per video.",
        contractValue: r(200000),
        estimatedBudget: r(130000),
        startDate: "2027-01-02",
        deadline: "2027-01-24",
        status: "Planning",
        team: [],
        createdAt: at("03:41"),
      };
      db.projects.unshift(project);
      const videos: Deliverable[] = [1, 2, 3, 4].map((i) => ({
        id: `d-jan-${i}`,
        projectId: JAN_PROJECT,
        name: `January video ${i}`,
        ownerId: null,
        dueDate: "2027-01-24",
        status: "Not started",
        approval: "Not sent",
        revisions: 0,
      }));
      db.deliverables.push(...videos);
      videos.forEach((v) => {
        db.agent.stages[v.id] = "Brief received";
        db.agent.revisionLimits[v.id] = 2;
      });
      const asks: Ask[] = [
        { id: uid("ask"), projectId: JAN_PROJECT, kind: "promise", text: "Four 30-second videos", sourceId: msgId, state: "pending" },
        { id: uid("ask"), projectId: JAN_PROJECT, kind: "promise", text: "Two revision rounds per video", sourceId: msgId, state: "pending" },
        { id: uid("ask"), projectId: JAN_PROJECT, kind: "ask", text: "Hinglish voice-over, as in December", sourceId: msgId, state: "pending" },
        { id: uid("ask"), projectId: JAN_PROJECT, kind: "ask", text: "One vertical cut for Reels", sourceId: msgId, state: "pending" },
      ];
      db.agent.asks.unshift(...asks);
      fact(db, { subject: "Urban Plant", subjectKind: "promise", projectId: JAN_PROJECT, text: "January: four videos, vertical cut for Reels added.", sourceId: msgId, learnedAt: at("03:41"), confidence: "sure" });
      log(db, { at: at("03:41"), what: "Created January Video Production from the brief", why: "Ananya's email set out four videos, the format and the budget", sourceId: msgId, projectId: JAN_PROJECT, how: "auto" });
      note(db, JAN_PROJECT, at("03:41"), "Project created from Urban Plant's January brief");
      decision(db, {
        title: "When does Urban Plant's January work have to be delivered?",
        detail: "The brief says \"before the sale starts\" and does not give a date. I have put 24 January on the project.",
        reasoning: "December's sale began on the 26th and the brief came three weeks ahead, so 24 January fits the pattern. I would rather you confirmed it.",
        options: [
          { id: "jan-24", label: "24 January", recommended: true },
          { id: "jan-18", label: "18 January" },
          { id: "ask-client", label: "Ask Ananya" },
        ],
        projectId: JAN_PROJECT,
        sourceId: msgId,
        severity: "medium",
      });
      feed(db, { group: "happening", text: "Urban Plant's January brief became a project with 4 videos", projectId: JAN_PROJECT, action: { label: "Open", href: `/projects/${JAN_PROJECT}` } });
    },
  },
  {
    n: 2,
    title: "\"Script approved\" in the Urban Plant group",
    source: "WhatsApp",
    pitch: false,
    play(db) {
      const msgId = uid("msg");
      message(db, { id: msgId, kind: "whatsapp", from: "Ananya Desai · Urban Plant group", at: at("04:20"), text: "Video 2 looks great, approved from our side. Go ahead and publish.", projectId: "p-urban" });
      const d = db.deliverables.find((x) => x.id === "d-up-2");
      if (d) {
        d.approval = "Approved";
        d.status = "Delivered";
      }
      db.agent.stages["d-up-2"] = "Live";
      log(db, { at: at("04:21"), what: "Moved promo video 2 to approved and delivered", why: "Ananya approved it in the client group", sourceId: msgId, projectId: "p-urban", how: "auto" });
      note(db, "p-urban", at("04:21"), "Promo video 2: Balcony garden setup: approved by client and delivered");
      feed(db, { group: "happening", text: "Video 2 approved by Ananya", projectId: "p-urban", action: { label: "Open", href: "/work" } });
    },
  },
  {
    n: 3,
    title: "A Hinglish voice note: \"Airbnb booked, ₹8,000\"",
    source: "Voice note",
    pitch: true,
    play(db) {
      const msgId = uid("msg");
      message(db, { id: msgId, kind: "voice", from: "You, 0:06", at: at("05:05"), text: "Airbnb book kar diya shoot ke liye, aath hazaar.", projectId: "p-urban" });
      const expense: Expense = {
        id: uid("x"),
        projectId: "p-urban",
        date: "2026-12-11",
        category: "Location",
        description: "Airbnb for the shoot stay",
        paidTo: "Airbnb",
        amount: r(8000),
      };
      db.expenses.unshift(expense);
      log(db, { at: at("05:06"), what: "Logged ₹8,000 to Urban Plant, Location", why: "Your voice note named the amount and the stay", sourceId: msgId, projectId: "p-urban", how: "auto" });
      note(db, "p-urban", at("05:06"), "Expense recorded: ₹8,000 for Location (Airbnb for the shoot stay)");
      feed(db, { group: "happening", text: "₹8,000 Airbnb logged to Urban Plant", projectId: "p-urban", action: { label: "Money", href: "/money" } });
    },
  },
  {
    n: 4,
    title: "A bill photo with no client named",
    source: "Bill photo",
    pitch: false,
    play(db) {
      const msgId = uid("msg");
      message(db, { id: msgId, kind: "photo", from: "Bills album", at: at("06:12"), text: "Photo of a ₹4,500 bill from Lightbox Rentals. No client written on it." });
      decision(db, {
        title: "Which client is this ₹4,500 bill for?",
        detail: "A Lightbox Rentals bill came in with no client on it.",
        reasoning: "The shoot that day was Urban Plant's, and two earlier Lightbox bills went to them. I am not certain, so I have not recorded it.",
        options: [
          { id: "p-urban", label: "Urban Plant", recommended: true },
          { id: "p-brew", label: "Brew & Co. Coffee" },
          { id: "none", label: "Studio cost, no client" },
        ],
        sourceId: msgId,
        severity: "medium",
      });
      feed(db, { group: "stuck", text: "A ₹4,500 bill is waiting for a client", detail: "Lightbox Rentals, no client named", action: { label: "Pick one", href: "/money" } });
    },
  },
  {
    n: 5,
    title: "A bank SMS: the 50% advance arrives",
    source: "Bank SMS",
    pitch: false,
    play(db) {
      const msgId = uid("msg");
      message(db, { id: msgId, kind: "sms", from: "HDFC Bank", at: at("06:40"), text: "Rs 1,00,000 credited to A/c XX4412 on 11-Dec-26. Ref URBANPLANT DEC ADV.", projectId: "p-urban" });
      fact(db, { subject: "Urban Plant", subjectKind: "client", projectId: "p-urban", text: "50% advance of ₹1,00,000 received on 11 Dec.", sourceId: msgId, learnedAt: at("06:41"), confidence: "sure" });
      log(db, { at: at("06:41"), what: "Matched a ₹1,00,000 advance to Urban Plant", why: "The reference named the client and the amount is half the fee", sourceId: msgId, projectId: "p-urban", how: "auto" });
      note(db, "p-urban", at("06:41"), "Advance received: ₹1,00,000 (50% of the contract)");
      feed(db, { group: "happening", text: "Urban Plant's ₹1,00,000 advance arrived", projectId: "p-urban", action: { label: "Money", href: "/money" } });
    },
  },
  {
    n: 6,
    title: "Morning update at 8:00",
    source: "Inhalt",
    pitch: true,
    play(db) {
      chat(db, {
        at: at("02:30"),
        from: "inhalt",
        kind: "morning",
        text:
          "Good morning. Three shoots this week. Urban Plant's January brief came in overnight and is now a project. Video 2 is approved. ₹8,000 went on the Airbnb. Two things need you: a ₹4,500 bill with no client, and the video 4 script that Ananya has not answered for three days.",
      });
      log(db, { at: at("02:30"), what: "Sent your morning update", why: "You asked for one every day at 8:00", how: "auto" });
      feed(db, { group: "happening", text: "Morning update sent at 8:00" });
    },
  },
  {
    n: 7,
    title: "The client has been silent on the video 4 script for 3 days",
    source: "Inhalt",
    pitch: true,
    play(db) {
      const draft: Draft = {
        id: "draft-approval",
        projectId: "p-urban",
        kind: "approval",
        title: "Approval request: video 4 script",
        to: "Ananya Desai · Urban Plant group",
        body:
          "Hi Ananya, checking in on the video 4 script we shared on Monday. We have the shoot held for the 15th, so an approval by tomorrow keeps the 20 December delivery safe. Happy to walk you through it on a call if that is quicker.",
        why: "The script went out on 8 December and the group has been quiet since. The shoot is on the 15th, so the delivery date slips if it waits another day.",
        sourceIds: ["msg-seed-2"],
        state: "waiting",
      };
      db.agent.drafts.unshift(draft);
      decision(db, {
        title: "Send the approval request to Urban Plant?",
        detail: "Ananya has not answered the video 4 script for three days. I have written a short nudge.",
        reasoning: "The shoot is on the 15th and the promise is delivery by the 20th. A polite nudge today protects both.",
        options: [
          { id: "send", label: "Send it", recommended: true },
          { id: "edit", label: "I will edit it" },
          { id: "later", label: "Not now" },
        ],
        projectId: "p-urban",
        severity: "high",
        draftId: draft.id,
      });
      feed(db, { group: "stuck", text: "Video 4 script waiting 3 days for approval", detail: "Sent 8 Dec, no reply in the group", projectId: "p-urban", action: { label: "Nudge", href: "/drafts" } });
    },
  },
  {
    n: 8,
    title: "The editor calls in sick, and the work moves itself",
    source: "WhatsApp",
    pitch: true,
    play(db) {
      const msgId = uid("msg");
      message(db, { id: msgId, kind: "whatsapp", from: "Neha Iyer", at: at("05:32"), text: "Down with fever today, sorry. Won't make the edit." });
      decision(db, {
        title: "Move video 5's edit from Neha to Arjun?",
        detail: "Neha is out sick. Promo video 5 is due on the 20th and has not been started.",
        reasoning: "Arjun is free until Thursday, has cut four Urban Plant videos, and knows the Hinglish voice-over rule. His day rate is ₹9,000, which the budget still covers. A handover note goes with it.",
        options: [
          { id: "m-arjun", label: "Move it to Arjun", recommended: true },
          { id: "m-sana", label: "Move it to Sana" },
          { id: "keep", label: "Leave it with Neha" },
        ],
        projectId: "p-urban",
        sourceId: msgId,
        severity: "high",
      });
      feed(db, { group: "stuck", text: "Neha is off sick, video 5's edit has no owner", projectId: "p-urban", action: { label: "See the handoff", href: "/agents" } });
      log(db, { at: at("05:33"), what: "Asked the Editor agent who could take video 5", why: "Neha said she is unwell", sourceId: msgId, projectId: "p-urban", how: "auto" });
    },
  },
  {
    n: 9,
    title: "A friend asks to borrow the camera that Friday needs",
    source: "WhatsApp",
    pitch: false,
    play(db) {
      const msgId = uid("msg");
      message(db, { id: msgId, kind: "whatsapp", from: "Vikram Joshi", at: at("07:05"), text: "Bhai, FX3 free hai Friday? Ek short shoot hai, shaam tak wapas." });
      decision(db, {
        title: "Vikram wants the FX3 on Friday. The Nimbus pick-up needs it.",
        detail: "The FX3 is booked for the Nimbus presenter pick-up on 15 December from 7 AM.",
        reasoning: "Lending it clashes with a paid shoot. Lightbox rents the same body for about ₹3,500 a day if you would rather say yes.",
        options: [
          { id: "keep", label: "Keep it for the shoot", recommended: true },
          { id: "rent", label: "Lend it, rent a backup" },
          { id: "lend", label: "Lend it anyway" },
        ],
        sourceId: msgId,
        severity: "medium",
      });
      feed(db, { group: "stuck", text: "Friday's camera is promised to a friend", detail: "Clashes with the Nimbus pick-up", action: { label: "Sort it", href: "/schedule" } });
    },
  },
  {
    n: 10,
    title: "Call times go out to the crew on their own",
    source: "Inhalt",
    pitch: false,
    play(db) {
      const level = db.agent.autonomy.callTimes;
      if (level === "auto") {
        log(db, { at: at("12:30"), what: "Sent tomorrow's call time to 4 crew", why: "The shoot is confirmed and you let call times go out on their own", projectId: "p-brew", how: "auto" });
        feed(db, { group: "happening", text: "Call time sent to 4 crew for tomorrow's shoot", detail: "7:00 AM, Bandra West. Bring the ND set.", projectId: "p-brew" });
      } else {
        decision(db, {
          title: "Send tomorrow's call time to the crew?",
          detail: "7:00 AM at Bandra West for the Brew & Co. hero film. Four people.",
          reasoning: "You have call times set to ask first.",
          options: [
            { id: "send", label: "Send it", recommended: true },
            { id: "later", label: "Not now" },
          ],
          projectId: "p-brew",
          severity: "medium",
        });
      }
    },
  },
  {
    n: 11,
    title: "Mid-month budget warning",
    source: "Inhalt",
    pitch: false,
    play(db) {
      const draft: Draft = {
        id: "draft-budget",
        projectId: "p-urban",
        kind: "budget",
        title: "Budget note: the last two videos",
        to: "Ananya Desai · Urban Plant",
        body:
          "Hi Ananya, a heads-up before we shoot the last two videos. December has run close to the budget because of the extra revision round on video 3. We can either keep the same crew and talk about a small top-up, or shoot both on one day with a smaller unit. Tell me which you prefer and we will plan around it.",
        why: "Urban Plant is at 92% of its budget with two videos still to shoot. At the usual ₹34,000 a video it ends about ₹52,000 over.",
        sourceIds: [],
        state: "waiting",
      };
      db.agent.drafts.unshift(draft);
      log(db, { at: at("09:10"), what: "Raised the Urban Plant budget warning", why: "92% of the budget is used with 2 videos to go", projectId: "p-urban", how: "auto" });
      feed(db, { group: "stuck", text: "Urban Plant at 92% of budget with 2 videos to go", detail: "About ₹52,000 over at the usual cost a video", projectId: "p-urban", action: { label: "See money", href: "/money" } });
    },
  },
  {
    n: 12,
    title: "A weekly status update, drafted for the client",
    source: "Inhalt",
    pitch: false,
    play(db) {
      const draft: Draft = {
        id: "draft-status",
        projectId: "p-nimbus",
        kind: "status",
        title: "Weekly status: Nimbus explainers",
        to: "Priya Menon · Nimbus Fintech",
        body:
          "Hi Priya, this week on the explainer series: explainer 1 is live, explainer 2 is with you for review, and explainer 3 is back in edit with the changes your team asked for. The presenter pick-ups are booked for Monday the 15th. Nothing is waiting on us.",
        why: "You send one of these every Friday. Two videos moved this week and the pick-up shoot is booked.",
        sourceIds: [],
        state: "waiting",
      };
      db.agent.drafts.unshift(draft);
      feed(db, { group: "happening", text: "Weekly status for Nimbus is drafted and waiting", projectId: "p-nimbus", action: { label: "Read it", href: "/drafts" } });
    },
  },
  {
    n: 13,
    title: "The month-end statement, ready to share",
    source: "Inhalt",
    pitch: true,
    play(db) {
      chat(db, {
        at: at("13:00"),
        from: "inhalt",
        kind: "statement",
        text:
          "Urban Plant's December statement is ready. ₹2,00,000 fee, ₹1,28,000 recorded as spent, 3 of 5 videos delivered and 2 in progress. Advance of ₹1,00,000 received on the 11th. Want to look it over?",
      });
      decision(db, {
        title: "Share Urban Plant's December statement?",
        detail: "₹2,00,000 fee, ₹1,28,000 spent, 3 of 5 videos delivered. Nothing is actually sent in this prototype.",
        reasoning: "Every line comes from a message or a bill you confirmed. Read it once, then it goes with one tap.",
        options: [
          { id: "review", label: "Review and share", recommended: true },
          { id: "later", label: "Not yet" },
        ],
        projectId: "p-urban",
        severity: "high",
      });
      feed(db, { group: "happening", text: "Urban Plant's December statement is ready to review", projectId: "p-urban", action: { label: "Open", href: "/clients/p-urban" } });
    },
  },
];

export const PITCH_PATH = SCENARIO.filter((b) => b.pitch).map((b) => b.n);

/** What answering a decision does to the record. */
export function answerDecision(db: DbWithAgent, decisionId: string, optionId: string, when: string) {
  const d = db.agent.decisions.find((x) => x.id === decisionId);
  if (!d || d.state === "answered") return;
  const option = d.options.find((o) => o.id === optionId);
  d.state = "answered";
  d.answer = optionId;
  d.answerLabel = option?.label ?? optionId;

  if (d.draftId && optionId === "send") {
    sendDraft(db, d.draftId, when);
    return;
  }
  if (d.title.startsWith("Which client")) {
    if (optionId !== "none") {
      db.expenses.unshift({
        id: uid("x"),
        projectId: optionId,
        date: "2026-12-11",
        category: "Equipment rental",
        description: "Lightbox Rentals bill, read from a photo",
        paidTo: "Lightbox Rentals",
        amount: r(4500),
      });
      note(db, optionId, when, "Expense recorded: ₹4,500 for Equipment rental (bill photo)");
    }
    log(db, { at: when, what: `Recorded the ₹4,500 bill${optionId === "none" ? " as a studio cost" : ""}`, why: "You picked the client", sourceId: d.sourceId, projectId: optionId === "none" ? undefined : optionId, how: "approved" });
    feed(db, { group: "happening", text: `₹4,500 bill assigned${optionId === "none" ? " as a studio cost" : ""}` });
    return;
  }
  if (d.title.startsWith("Move video 5")) {
    if (optionId.startsWith("m-")) {
      const deliverable = db.deliverables.find((x) => x.id === "d-up-5");
      if (deliverable) deliverable.ownerId = optionId;
      const person = db.members.find((m) => m.id === optionId);
      db.agent.reassigned = { deliverableId: "d-up-5", from: "Neha Iyer", to: person?.name ?? optionId, at: when };
      fact(db, { subject: person?.name ?? optionId, subjectKind: "person", projectId: "p-urban", text: `Took over promo video 5's edit from Neha on 11 Dec.`, learnedAt: when, confidence: "sure" });
      log(db, { at: when, what: `Moved promo video 5 to ${person?.name ?? optionId} and wrote the handover note`, why: "Neha is unwell and you approved the move", projectId: "p-urban", how: "approved" });
      feed(db, { group: "happening", text: `Video 5's edit moved to ${person?.name ?? "the new editor"}, handover note sent` });
    }
    return;
  }
  if (d.title.startsWith("Vikram wants")) {
    const text =
      optionId === "keep"
        ? "Told nobody yet. The FX3 stays with Friday's shoot."
        : optionId === "rent"
          ? "Backup body to be rented from Lightbox for Friday."
          : "FX3 lent to Vikram on Friday. The shoot needs a backup.";
    fact(db, { subject: "Sony FX3 camera kit", subjectKind: "gear", text, learnedAt: when, confidence: "sure" });
    log(db, { at: when, what: "Settled the Friday camera clash", why: `You chose: ${option?.label ?? optionId}`, how: "approved" });
    if (optionId === "lend") db.agent.overruled.push("fx3-friday");
    return;
  }
  if (d.title.startsWith("When does")) {
    const project = db.projects.find((p) => p.id === JAN_PROJECT);
    if (project && optionId === "jan-18") project.deadline = "2027-01-18";
    log(db, { at: when, what: `Set the January deadline: ${option?.label ?? optionId}`, why: "You answered my question about the brief", projectId: JAN_PROJECT, how: "approved" });
    return;
  }
  if (d.title.startsWith("Send tomorrow")) {
    if (optionId === "send") {
      log(db, { at: when, what: "Sent tomorrow's call time to 4 crew", why: "You approved it", projectId: "p-brew", how: "approved" });
      feed(db, { group: "happening", text: "Call time sent to 4 crew for tomorrow's shoot" });
    }
    return;
  }
  if (d.title.startsWith("Share Urban Plant")) {
    if (optionId === "review") {
      log(db, { at: when, what: "Shared Urban Plant's December statement", why: "You reviewed it and tapped share", projectId: "p-urban", how: "approved" });
      chat(db, { at: when, from: "inhalt", text: "Shared. I will ask Ananya to confirm it, and tell you when she does. (Nothing was actually sent.)" });
      feed(db, { group: "happening", text: "December statement shared with Urban Plant" });
    }
    return;
  }
  log(db, { at: when, what: `Answered: ${d.title}`, why: option?.label ?? optionId, how: "approved" });
}

export function sendDraft(db: DbWithAgent, draftId: string, when: string) {
  const draft = db.agent.drafts.find((d) => d.id === draftId);
  if (!draft || draft.state !== "waiting") return;
  draft.state = "sent";
  draft.sentAt = when;
  const linked = db.agent.decisions.find((d) => d.draftId === draftId && d.state === "open");
  if (linked) {
    linked.state = "answered";
    linked.answer = "send";
    linked.answerLabel = "Sent";
  }
  log(db, { at: when, what: `Sent: ${draft.title}`, why: "You tapped send", projectId: draft.projectId, how: "approved" });
  feed(db, { group: "happening", text: `${draft.title} sent to ${draft.to.split(" · ")[0]}`, projectId: draft.projectId });
}

export function discardDraft(db: DbWithAgent, draftId: string, when: string) {
  const draft = db.agent.drafts.find((d) => d.id === draftId);
  if (!draft) return;
  draft.state = "discarded";
  const linked = db.agent.decisions.find((d) => d.draftId === draftId && d.state === "open");
  if (linked) {
    linked.state = "answered";
    linked.answer = "later";
    linked.answerLabel = "Discarded";
  }
  log(db, { at: when, what: `Discarded: ${draft.title}`, why: "You did not want it sent", projectId: draft.projectId, how: "corrected" });
}

export function openDecisions(db: DbWithAgent): Decision[] {
  return db.agent.decisions.filter((d) => d.state === "open");
}

export function waitingDrafts(db: DbWithAgent): Draft[] {
  return db.agent.drafts.filter((d) => d.state === "waiting");
}

export function morningUpdate(db: DbWithAgent): ChatMessage | undefined {
  return [...db.agent.chat].reverse().find((c) => c.kind === "morning");
}

export function factsFor(db: DbWithAgent, subject: string): BrainFact[] {
  return db.agent.facts.filter((f) => f.subject === subject);
}

export function sourceOf(db: DbWithAgent, id?: string): SourceMessage | undefined {
  return id ? db.agent.messages.find((m) => m.id === id) : undefined;
}

export const TODAY_LABEL = TODAY;
