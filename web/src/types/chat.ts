export type ChatRole = "user" | "assistant";

export interface ChatMessage {
  role: ChatRole;
  content: string;
  createdAt: string;
}

export interface AssistantInsights {
  summary: string;
  suggestedNextSteps: string[];
  schedulingNotes: string[];
  riskAlerts: string[];
  patientProfile?: {
    name?: string;
    age?: string;
    insuranceCarrier?: string;
    lastVisit?: string;
    chiefComplaint?: string;
  };
}

export interface AssistantResponse {
  reply: string;
  insights: AssistantInsights;
  references?: Array<{ title: string; url: string }>;
  raw?: unknown;
}
