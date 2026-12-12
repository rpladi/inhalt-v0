import type { Db, IsoDate, Paise } from "./types";

/** Where Inhalt read something. Every source in the prototype is scripted. */
export const SOURCE_KINDS = ["email", "whatsapp", "voice", "photo", "sms", "manual"] as const;
export type SourceKind = (typeof SOURCE_KINDS)[number];

export const SOURCE_LABEL: Record<SourceKind, string> = {
  email: "Email",
  whatsapp: "WhatsApp",
  voice: "Voice note",
  photo: "Bill photo",
  sms: "Bank SMS",
  manual: "Entered by you",
};

/** How sure Inhalt is about something it recorded. */
export type Confidence = "sure" | "check";

export interface SourceMessage {
  id: string;
  kind: SourceKind;
  from: string;
  at: string;
  text: string;
  projectId?: string;
}

/** A promise from the brief, or something the client asked for later. */
export interface Ask {
  id: string;
  projectId: string;
  kind: "promise" | "ask";
  text: string;
  sourceId: string;
  state: "done" | "pending" | "out of scope";
}

/** A message Inhalt wrote for a client. Nothing leaves without the owner's tap. */
export interface Draft {
  id: string;
  projectId: string;
  kind: "approval" | "status" | "nudge" | "budget";
  title: string;
  to: string;
  body: string;
  why: string;
  sourceIds: string[];
  state: "waiting" | "sent" | "discarded";
  sentAt?: string;
}

/** One fact in the studio brain. */
export interface BrainFact {
  id: string;
  subject: string;
  subjectKind: "client" | "person" | "video" | "promise" | "vendor" | "preference" | "gear";
  projectId?: string;
  text: string;
  sourceId?: string;
  learnedAt: string;
  confidence: Confidence;
  corrected?: boolean;
  previousText?: string;
}

export interface DecisionOption {
  id: string;
  label: string;
  recommended?: boolean;
}

/** Something Inhalt cannot settle on its own. */
export interface Decision {
  id: string;
  title: string;
  detail: string;
  reasoning: string;
  options: DecisionOption[];
  state: "open" | "answered";
  answer?: string;
  answerLabel?: string;
  projectId?: string;
  sourceId?: string;
  severity: "high" | "medium";
  draftId?: string;
}

/** Everything the agent did, and how. */
export interface AgentLogEntry {
  id: string;
  at: string;
  what: string;
  why: string;
  sourceId?: string;
  projectId?: string;
  how: "auto" | "approved" | "asked" | "corrected" | "manual";
}

/** One line in the feed: what moved, or what is stuck. */
export interface FeedItem {
  id: string;
  group: "happening" | "stuck";
  text: string;
  detail?: string;
  projectId?: string;
  action?: { label: string; href: string };
}

export const AUTONOMY_KEYS = [
  "record",
  "callTimes",
  "handovers",
  "reassign",
  "nudge",
  "clientMessage",
  "money",
] as const;
export type AutonomyKey = (typeof AUTONOMY_KEYS)[number];
export type AutonomyLevel = "auto" | "ask" | "never";

export interface AutonomyRow {
  key: AutonomyKey;
  label: string;
  help: string;
  level: AutonomyLevel;
  /** Client and money actions can never run on their own. */
  locked?: AutonomyLevel[];
}

/** How much Inhalt fills in before the owner opens a form. */
export type FillLevel = "everything" | "offer" | "manual";

export interface AgentState {
  /** How many scripted messages have played. */
  played: number;
  messages: SourceMessage[];
  asks: Ask[];
  drafts: Draft[];
  facts: BrainFact[];
  decisions: Decision[];
  log: AgentLogEntry[];
  feed: FeedItem[];
  autonomy: Record<AutonomyKey, AutonomyLevel>;
  fill: FillLevel;
  morningUpdateAt: string;
  /** Deliverable id to the video stage Inhalt read from messages. */
  stages: Record<string, string>;
  /** Deliverable id to the revision limit promised in the brief. */
  revisionLimits: Record<string, number>;
  /** Clash pairs the owner overruled, so Inhalt stops warning. */
  overruled: string[];
  chat: ChatMessage[];
  reassigned?: { deliverableId: string; from: string; to: string; at: string };
}

export interface ChatMessage {
  id: string;
  at: string;
  from: "inhalt" | "owner";
  text: string;
  kind?: "morning" | "statement" | "answer";
  decisionId?: string;
}

export interface DbWithAgent extends Db {
  agent: AgentState;
}

export interface StatementLine {
  label: string;
  value: string;
}

export interface Statement {
  projectId: string;
  client: string;
  month: string;
  fee: Paise;
  spent: Paise;
  delivered: number;
  total: number;
  from: IsoDate;
  to: IsoDate;
}
