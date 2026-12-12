/** Money is always integer paise. Convert to rupees only at the display edge. */
export type Paise = number;

/** A calendar day in Asia/Kolkata, written YYYY-MM-DD. */
export type IsoDate = string;

export const PROJECT_STATUSES = [
  "Planning",
  "Pre-production",
  "Production",
  "Post-production",
  "Delivered",
  "On hold",
] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const DELIVERABLE_STATUSES = ["Not started", "In progress", "Client review", "Delivered"] as const;
export type DeliverableStatus = (typeof DELIVERABLE_STATUSES)[number];

export const APPROVALS = ["Not sent", "Pending", "Changes requested", "Approved"] as const;
export type Approval = (typeof APPROVALS)[number];

export const BOOKING_KINDS = ["Shoot", "Recce", "Edit", "Voice-over", "Review"] as const;
export type BookingKind = (typeof BOOKING_KINDS)[number];

export const EXPENSE_CATEGORIES = [
  "Crew & freelancers",
  "Equipment rental",
  "Location",
  "Travel & food",
  "Post-production",
  "Props & set",
  "Miscellaneous",
] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export interface Client {
  name: string;
  contactName: string;
  email: string;
  phone: string;
}

export interface TeamAssignment {
  memberId: string;
  role: string;
}

export interface Project {
  id: string;
  code: string;
  name: string;
  type: string;
  client: Client;
  scope: string;
  contractValue: Paise;
  estimatedBudget: Paise;
  startDate: IsoDate;
  deadline: IsoDate;
  status: ProjectStatus;
  team: TeamAssignment[];
  createdAt: string;
}

export interface Deliverable {
  id: string;
  projectId: string;
  name: string;
  ownerId: string | null;
  dueDate: IsoDate;
  status: DeliverableStatus;
  approval: Approval;
  revisions: number;
}

export interface Member {
  id: string;
  name: string;
  role: string;
  kind: "Team" | "Freelancer";
  dayRate: Paise | null;
  phone: string;
}

export interface Equipment {
  id: string;
  name: string;
  category: string;
  inMaintenance: boolean;
}

export interface Booking {
  id: string;
  projectId: string;
  title: string;
  kind: BookingKind;
  start: IsoDate;
  end: IsoDate;
  location: string;
  memberIds: string[];
  equipmentIds: string[];
}

export interface Expense {
  id: string;
  projectId: string;
  date: IsoDate;
  category: ExpenseCategory;
  description: string;
  paidTo: string;
  amount: Paise;
}

export interface Activity {
  id: string;
  projectId: string;
  at: string;
  text: string;
}

export interface Db extends Partial<AgentState> {
  projects: Project[];
  deliverables: Deliverable[];
  members: Member[];
  equipment: Equipment[];
  bookings: Booking[];
  expenses: Expense[];
  activity: Activity[];
}

/* ------------------------------------------------------------------ */
/* Inhalt agent layer. Everything below is what the agent reads,      */
/* records, asks and learns. The studio record above stays the truth. */
/* ------------------------------------------------------------------ */

/** Where a piece of information came from. In this prototype every channel is simulated. */
export type Channel = "email" | "whatsapp" | "voice" | "photo" | "upi" | "owner";

/** One message, email, voice note or photo that reached Inhalt. */
export interface InboxItem {
  id: string;
  channel: Channel;
  /** Who sent it: "Ananya Desai (Urban Plant)", "You", "Neha Iyer". */
  from: string;
  /** Group or thread name for WhatsApp, subject for email. */
  thread: string;
  at: string;
  /** The text, the transcript of a voice note, or what the photo shows. */
  text: string;
  /** Voice note length, or a short description of a photo. */
  meta?: string;
  /** "arrived" once it reached Inhalt; scenario items wait as "upcoming". */
  status: "upcoming" | "arrived";
}

/** The stages a video moves through, from the client's brief to the post going live. */
export const WORK_STAGES = ["Brief received", "Production", "Editing", "Review", "Delivered", "Live"] as const;
export type WorkStage = (typeof WORK_STAGES)[number];

export type Confidence = "sure" | "check";

/** One thing Inhalt did, with why and what it used. */
export interface AgentActivity {
  id: string;
  at: string;
  kind: "read" | "extracted" | "moved" | "matched" | "noticed" | "asked" | "prepared" | "confirmed" | "corrected" | "learned" | "shared";
  title: string;
  why: string;
  sourceIds: string[];
  status: "done" | "awaiting" | "auto";
  projectId?: string;
  decisionId?: string;
}

export interface DecisionOption {
  id: string;
  label: string;
  /** One line on what happens if chosen. */
  hint?: string;
  recommended?: boolean;
}

/** A question Inhalt needs the owner to answer, or an action it needs permission for. */
export interface Decision {
  id: string;
  at: string;
  kind: "deadline" | "attribution" | "change-request" | "share-statement" | "confirm";
  title: string;
  /** What Inhalt understood, in plain words. */
  understood: string;
  /** Why it is not sure, or why it needs permission. */
  uncertainty: string;
  sourceIds: string[];
  options: DecisionOption[];
  /** Client or money: never resolved without the owner. */
  sensitive: boolean;
  projectId?: string;
  status: "open" | "resolved";
  resolution?: { optionId: string; label: string; at: string };
}

/** Something Inhalt believes about the studio. The owner can correct or remove it. */
export interface BrainFact {
  id: string;
  topic: "client" | "people" | "commitments" | "money" | "workflow" | "preferences";
  /** Client name or person the fact is about, when there is one. */
  about?: string;
  label: string;
  value: string;
  sourceIds: string[];
  learnedAt: string;
  confidence: Confidence;
  editedByOwner?: boolean;
}

export interface Statement {
  id: string;
  projectId: string;
  month: string;
  preparedAt: string;
  status: "draft" | "shared";
  sharedAt?: string;
  observations: string[];
}

export interface Autonomy {
  /** Record facts, videos and expenses when Inhalt is sure. */
  recordWhenSure: boolean;
  /** Move videos between stages from client-group messages. */
  moveVideos: boolean;
  /** Message crew about routine things. Coming next. */
  messageCrew: boolean;
  /** Daily briefing time shown on Home. */
  briefingTime: string;
  notifyDecisions: boolean;
  notifyDaily: boolean;
}

export interface Connection {
  id: "gmail" | "whatsapp" | "voice" | "photos";
  name: string;
  detail: string;
  status: "connected" | "error" | "off";
}

export interface AgentState {
  inbox: InboxItem[];
  agentLog: AgentActivity[];
  decisions: Decision[];
  brain: BrainFact[];
  statements: Statement[];
  autonomy: Autonomy;
  connections: Connection[];
  /** Deliverable extras the agent keeps: stage, format, blocker and where the stage came from. */
  work: Record<string, { stage: WorkStage; format?: string; blocker?: string; sourceId?: string; note?: string }>;
  /** Expense extras: where it came from and how sure Inhalt was. */
  expenseSources: Record<string, { sourceId: string; confidence: Confidence }>;
}
