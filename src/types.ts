export type RoleType = 'lector' | 'communion_minister';

export interface Member {
  id: string;
  name: string;
  role: RoleType;
  email: string;
  phone: string;
  preferredMassTimes: string[]; // e.g. ["08:30", "11:30"]
  active: boolean;
}

export interface MassConfig {
  id: string;
  time: string; // e.g. "08:30"
  requiredLectors: number;
  requiredCommunionMinisters: number;
}

export interface DutyAssignment {
  id: string; // Unique ID
  date: string; // "YYYY-MM-DD"
  massTime: string; // "08:30"
  role: RoleType;
  memberId: string | null; // ID of assigned member
  isAutoAssigned: boolean;
  replacementRequested: boolean;
  replacementProposalId: string | null; // ID of the proposal, if someone volunteered
}

export interface Unavailability {
  id: string;
  memberId: string;
  date: string; // "YYYY-MM-DD"
  massTime: string; // e.g. "10:00" or "ALL"
  approved: boolean;
  reason?: string;
}

export interface ReplacementProposal {
  id: string;
  assignmentId: string;
  proposingMemberId: string; // Member volunteering to replace
  status: 'pending' | 'approved' | 'rejected';
  date: string;
  massTime: string;
  role: RoleType;
  originalMemberId: string;
}

export interface MockNotification {
  id: string;
  timestamp: string;
  type: 'sms' | 'email';
  recipientName: string;
  recipientContact: string;
  subject?: string;
  content: string;
  status: 'sent' | 'pending';
}

export type AppLanguage = 'pl' | 'en' | 'es';

export type UserRole = 'moderator' | 'member_lector' | 'member_minister';
