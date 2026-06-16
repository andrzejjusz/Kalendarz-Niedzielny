import { Member, MassConfig, DutyAssignment, Unavailability, ReplacementProposal } from '../types';

export const initialMembers: Member[] = [
  {
    id: "m_1",
    name: "Jan Kowalski",
    role: "lector",
    email: "jan.kowalski@liturgia.pl",
    phone: "+48 501 234 567",
    preferredMassTimes: ["10:00", "11:30"],
    active: true
  },
  {
    id: "m_2",
    name: "Adam Nowak",
    role: "lector",
    email: "adam.nowak@liturgia.pl",
    phone: "+48 602 111 222",
    preferredMassTimes: ["08:30", "10:00"],
    active: true
  },
  {
    id: "m_3",
    name: "Maria Wiśniewska",
    role: "lector",
    email: "maria.wisniewska@liturgia.pl",
    phone: "+48 703 333 444",
    preferredMassTimes: ["11:30", "18:00"],
    active: true
  },
  {
    id: "m_4",
    name: "John Smith",
    role: "lector",
    email: "john.smith@gmail.com",
    phone: "+48 690 444 333",
    preferredMassTimes: ["10:00", "11:30"],
    active: true
  },
  {
    id: "m_5",
    name: "Piotr Kowalczyk",
    role: "communion_minister",
    email: "piotr.k@szafarze.pl",
    phone: "+48 502 987 654",
    preferredMassTimes: ["08:30", "10:00"],
    active: true
  },
  {
    id: "m_6",
    name: "Carlos Gomez",
    role: "communion_minister",
    email: "carlos.gomez@iglesia.es",
    phone: "+48 721 456 789",
    preferredMassTimes: ["11:30", "18:00"],
    active: true
  },
  {
    id: "m_7",
    name: "Tomasz Mazur",
    role: "communion_minister",
    email: "tomasz.mazur@szafarze.pl",
    phone: "+48 667 888 999",
    preferredMassTimes: ["18:00", "10:00"],
    active: true
  },
  {
    id: "m_8",
    name: "Anna Zielińska",
    role: "lector",
    email: "anna.zielinska@liturgia.pl",
    phone: "+48 505 555 444",
    preferredMassTimes: ["08:30", "18:00"],
    active: true
  }
];

export const initialMassConfigs: MassConfig[] = [
  {
    id: "mc_1",
    time: "08:30",
    requiredLectors: 1,
    requiredCommunionMinisters: 1
  },
  {
    id: "mc_2",
    time: "10:00",
    requiredLectors: 2,
    requiredCommunionMinisters: 1
  },
  {
    id: "mc_3",
    time: "11:30",
    requiredLectors: 2,
    requiredCommunionMinisters: 2
  },
  {
    id: "mc_4",
    time: "18:00",
    requiredLectors: 1,
    requiredCommunionMinisters: 1
  }
];

export const initialSundays: string[] = [
  "2026-06-07",
  "2026-06-14",
  "2026-06-21",
  "2026-06-28"
];

// Let's pre-populate some assignments for Sunday June 14, 2026
export const initialAssignments: DutyAssignment[] = [
  // June 14th assignments (Already completed)
  {
    id: "a_1",
    date: "2026-06-14",
    massTime: "08:30",
    role: "lector",
    memberId: "m_2", // Adam Nowak
    isAutoAssigned: true,
    replacementRequested: false,
    replacementProposalId: null
  },
  {
    id: "a_2",
    date: "2026-06-14",
    massTime: "08:30",
    role: "communion_minister",
    memberId: "m_5", // Piotr Kowalczyk
    isAutoAssigned: true,
    replacementRequested: false,
    replacementProposalId: null
  },
  {
    id: "a_3",
    date: "2026-06-14",
    massTime: "10:00",
    role: "lector",
    memberId: "m_1", // Jan Kowalski
    isAutoAssigned: false,
    replacementRequested: false,
    replacementProposalId: null
  },
  {
    id: "a_4",
    date: "2026-06-14",
    massTime: "10:00",
    role: "lector",
    memberId: "m_4", // John Smith
    isAutoAssigned: true,
    replacementRequested: true, // Requested replacement!
    replacementProposalId: null
  },
  {
    id: "a_5",
    date: "2026-06-14",
    massTime: "10:00",
    role: "communion_minister",
    memberId: "m_5", // Piotr Kowalczyk
    isAutoAssigned: true,
    replacementRequested: false,
    replacementProposalId: null
  },
  // Upcoming Sunday June 21st assignments (Partially unassigned to test auto-assign, or assigned)
  {
    id: "a_6",
    date: "2026-06-21",
    massTime: "11:30",
    role: "lector",
    memberId: "m_3", // Maria Wiśniewska
    isAutoAssigned: true,
    replacementRequested: false,
    replacementProposalId: null
  },
  {
    id: "a_7",
    date: "2026-06-21",
    massTime: "11:30",
    role: "communion_minister",
    memberId: "m_6", // Carlos Gomez
    isAutoAssigned: true,
    replacementRequested: false,
    replacementProposalId: null
  }
];

export const initialUnavailabilities: Unavailability[] = [
  {
    id: "u_1",
    memberId: "m_1", // Jan Kowalski
    date: "2026-06-21",
    massTime: "18:00",
    approved: true,
    reason: "Wyjazd rodzinny"
  },
  {
    id: "u_2",
    memberId: "m_3", // Maria Wiśniewska
    date: "2026-06-28",
    massTime: "ALL",
    approved: false, // Awaiting moderation!
    reason: "Pielgrzymka"
  }
];

export const initialProposals: ReplacementProposal[] = [
  {
    id: "p_1",
    assignmentId: "a_4", // John Smith is looking for a selector at 10:00 Mass
    proposingMemberId: "m_3", // Maria Wiśniewska has volunteered!
    status: "pending",
    date: "2026-06-14",
    massTime: "10:00",
    role: "lector",
    originalMemberId: "m_4"
  }
];
