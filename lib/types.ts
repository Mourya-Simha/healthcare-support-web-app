// Shared TypeScript types for the entire application

export type UrgencyLevel = "low" | "medium" | "high" | "critical";

export type RequestStatus = "pending" | "matched" | "active" | "resolved" | "closed";

export interface PatientRequest {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  issue: string;
  urgency: UrgencyLevel;
  ai_summary?: string;
  status: RequestStatus;
  created_at: string;
}

export interface Volunteer {
  id: string;
  name: string;
  email: string;
  location: string;
  skills: string[];
  availability: string[];
  created_at: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

// Server Action Response Types
export interface ActionResult<T = undefined> {
  success: boolean;
  error?: string;
  data?: T;
}

export interface SubmitPatientRequestResult {
  caseId: string;
  urgency: UrgencyLevel;
  summary: string;
  nextStep: string;
}

export interface RegisterVolunteerResult {
  volunteerId: string;
  message: string;
}

export interface DashboardStats {
  totalRequests: number;
  urgentCases: number;
  activeVolunteers: number;
  resolutionRate: number;
  recentRequests: PatientRequest[];
  recentActivity: ActivityLog[];
}

export interface ChatbotMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatbotResult {
  reply: string;
  suggestions?: string[];
  actionLink?: string;
}

// Input types
export interface SubmitPatientRequestInput {
  name: string;
  email: string;
  phone: string;
  issue: string;
}

export interface RegisterVolunteerInput {
  name: string;
  email: string;
  location: string;
  skills: string[];
  availability: string[];
}
