// The crew, from the E-Kochi Crew org chart, expressed as software roles.
//
// Two kinds of entry live here:
//   inFlow: true  — the role owns at least one state of the lead pipeline, so it
//                   has an SLA, a queue and a handoff target in src/lib/ops.ts.
//   inFlow: false — an advisory or bench role. It appears in the roster and in
//                   reporting, but nothing in the pipeline waits on it, because
//                   a role with no defined input is where work quietly stalls.
//
// None of these are language models. They are named, deterministic policies with
// owners, deadlines and escalation paths. src/lib/ai.ts is the single seam where
// a model can be added later; see the note there.

export type AgentId =
  | "ananya"
  | "megha"
  | "rohit"
  | "vishnu"
  | "priya"
  | "sneha"
  | "nandana"
  | "aditya"
  | "faizal"
  | "sarath"
  | "akhil"
  | "aravind"
  | "disha"
  | "aleena"
  | "vivek"
  | "gopika"
  | "jithin"
  | "lakshmi"
  | "meha"
  | "founder";

export interface Agent {
  id: AgentId;
  name: string;
  role: string;
  unit: "attacking" | "midfield" | "backline" | "defensive" | "support" | "bench" | "leadership";
  works: "daily" | "weekly" | "24/7" | "monthly";
  does: string;
  inFlow: boolean;
  /** Minutes allowed in the states this agent owns before escalation. */
  slaMinutes?: number;
  escalation?: AgentId | "admin";
}

export const AGENTS: Agent[] = [
  {
    id: "founder",
    name: "Head Coach",
    role: "Founder",
    unit: "leadership",
    works: "daily",
    does: "Owns pricing exceptions, partnership decisions and any lead the pipeline escalates twice.",
    inFlow: false,
  },
  {
    id: "ananya",
    name: "Ananya Nair",
    role: "Lead Generation Scout",
    unit: "attacking",
    works: "daily",
    does: "Opens every conversation, greets the customer, captures the first details and dedupes returning numbers.",
    inFlow: true,
    slaMinutes: 5,
    escalation: "megha",
  },
  {
    id: "megha",
    name: "Megha Iyer",
    role: "Conversion Specialist",
    unit: "attacking",
    works: "daily",
    does: "Qualifies the request: item list, quantity, area, data-bearing devices, preferred date. Closes the booking intent.",
    inFlow: true,
    slaMinutes: 30,
    escalation: "vishnu",
  },
  {
    id: "rohit",
    name: "Rohit Kumar",
    role: "Relationship Manager",
    unit: "attacking",
    works: "daily",
    does: "Chases quiet leads, runs callback lists, handles reschedule requests from the customer side.",
    inFlow: true,
    slaMinutes: 240,
    escalation: "disha",
  },
  {
    id: "vishnu",
    name: "Vishnu Prakash",
    role: "Operations Coordinator",
    unit: "midfield",
    works: "daily",
    does: "Turns a qualified lead into a pickup slot proposal and sends it to the admin for approval.",
    inFlow: true,
    slaMinutes: 60,
    escalation: "admin",
  },
  {
    id: "priya",
    name: "Priya Pillai",
    role: "Pricing Analyst",
    unit: "midfield",
    works: "daily",
    does: "Attaches an indicative value band to the item list. Never a firm price — the confirmed figure is set at inspection.",
    inFlow: true,
    slaMinutes: 60,
    escalation: "admin",
  },
  {
    id: "sneha",
    name: "Sneha Suresh",
    role: "Logistics Scout",
    unit: "midfield",
    works: "daily",
    does: "Checks the area against route zones, sets the slot window and flags access problems before the vehicle moves.",
    inFlow: true,
    slaMinutes: 120,
    escalation: "vishnu",
  },
  {
    id: "nandana",
    name: "Nandana Krishnan",
    role: "Compliance Guardian",
    unit: "defensive",
    works: "daily",
    does: "Sets the destruction requirement for data-bearing devices and issues the record after collection.",
    inFlow: true,
    slaMinutes: 480,
    escalation: "admin",
  },
  {
    id: "aditya",
    name: "Aditya Shankar",
    role: "Risk & Security Officer",
    unit: "defensive",
    works: "24/7",
    does: "Screens for spam, duplicate and abusive submissions; owns consent and PII handling rules.",
    inFlow: true,
    slaMinutes: 15,
    escalation: "admin",
  },
  {
    id: "faizal",
    name: "Faizal Rahman",
    role: "Quality Controller",
    unit: "backline",
    works: "daily",
    does: "Blocks a lead from reaching scheduling until name, phone, area, item list and consent are all present and sane.",
    inFlow: true,
    slaMinutes: 30,
    escalation: "admin",
  },
  {
    id: "disha",
    name: "Disha Nair",
    role: "Customer Care Lead",
    unit: "support",
    works: "daily",
    does: "Owns complaints, missed pickups and the callback queue when a customer goes quiet or wants a different day.",
    inFlow: true,
    slaMinutes: 120,
    escalation: "admin",
  },
  {
    id: "sarath",
    name: "Sarath Babu",
    role: "Technology Manager",
    unit: "backline",
    works: "daily",
    does: "Watches the automation itself: failed webhooks, stuck leads, sweep runs and queue health.",
    inFlow: false,
  },
  {
    id: "aravind",
    name: "Aravind RV",
    role: "Data Analyst",
    unit: "backline",
    works: "daily",
    does: "Reports funnel conversion, SLA breaches and source mix.",
    inFlow: false,
  },
  {
    id: "akhil",
    name: "Akhil Raj",
    role: "Finance Controller",
    unit: "backline",
    works: "daily",
    does: "Payment and collection reconciliation. Outside the lead pipeline by design.",
    inFlow: false,
  },
  {
    id: "aleena",
    name: "Aleena Mathew",
    role: "Marketing Strategist",
    unit: "support",
    works: "daily",
    does: "Campaign and brand work upstream of the funnel.",
    inFlow: false,
  },
  {
    id: "vivek",
    name: "Vivek Menon",
    role: "Content Creator",
    unit: "support",
    works: "daily",
    does: "Publishes the knowledge base and service content.",
    inFlow: false,
  },
  {
    id: "gopika",
    name: "Gopika Nair",
    role: "Innovation Scout",
    unit: "support",
    works: "weekly",
    does: "Reviews recurring friction and proposes process changes.",
    inFlow: false,
  },
  {
    id: "jithin",
    name: "Jithin Jose",
    role: "Inventory Officer",
    unit: "bench",
    works: "daily",
    does: "Warehouse stock levels and availability. Bench role until intake volume justifies it.",
    inFlow: false,
  },
  {
    id: "lakshmi",
    name: "Lakshmi Menon",
    role: "Payment Officer",
    unit: "bench",
    works: "daily",
    does: "Payouts and transaction reconciliation. Bench role until buyback volume justifies it.",
    inFlow: false,
  },
  {
    id: "meha",
    name: "Meha Iyer",
    role: "Audit Assistant",
    unit: "bench",
    works: "weekly",
    does: "Internal audit sampling of destruction records.",
    inFlow: false,
  },
];

export function agentById(id: string): Agent | undefined {
  return AGENTS.find((agent) => agent.id === id);
}

export const FLOW_AGENTS = AGENTS.filter((agent) => agent.inFlow);
