import React, { useState, useEffect } from 'react';
import { 
  Member, 
  MassConfig, 
  DutyAssignment, 
  Unavailability, 
  ReplacementProposal, 
  MockNotification, 
  AppLanguage, 
  UserRole,
  RoleType
} from './types';
import { translations, getTranslation } from './data/translations';
import { 
  initialMembers, 
  initialMassConfigs, 
  initialSundays, 
  initialAssignments, 
  initialUnavailabilities, 
  initialProposals 
} from './data/seedData';
import { LanguageSelector } from './components/LanguageSelector';
import { MemberManager } from './components/MemberManager';
import { MassConfigurator } from './components/MassConfigurator';
import { UnavailabilityForm } from './components/UnavailabilityForm';
import { ReplacementList } from './components/ReplacementList';
import { CalendarSync } from './components/CalendarSync';
import { NotificationCenter } from './components/NotificationCenter';

// Import Icons from lucide-react
import { 
  CalendarDays, 
  Users, 
  Clock, 
  SlidersHorizontal, 
  UserSquare2, 
  PlusCircle, 
  XSquare, 
  CheckCircle, 
  VolumeX, 
  BellRing, 
  ChevronRight, 
  HelpCircle,
  ExternalLink,
  ShieldCheck,
  PlayCircle,
  Megaphone,
  Mail,
  Smartphone
} from 'lucide-react';

export default function App() {
  // Locale State
  const [lang, setLang] = useState<AppLanguage>('pl');
  const t = getTranslation(lang);

  // Simulation Role State (Moderator, Lector, Communion Minister)
  const [activeRole, setActiveRole] = useState<UserRole>('moderator');

  // Core Entity State (Hydrated from localStorage or seeded defaults)
  const [members, setMembers] = useState<Member[]>([]);
  const [massConfigs, setMassConfigs] = useState<MassConfig[]>([]);
  const [assignments, setAssignments] = useState<DutyAssignment[]>([]);
  const [unavailabilities, setUnavailabilities] = useState<Unavailability[]>([]);
  const [proposals, setProposals] = useState<ReplacementProposal[]>([]);
  const [notifications, setNotifications] = useState<MockNotification[]>([]);

  // Selected date state (defaults to the first Sunday in June 2026)
  const [selectedSunday, setSelectedSunday] = useState<string>(initialSundays[1] || "2026-06-14");

  // Navigation state between Tabs
  const [activeTab, setActiveTab] = useState<'schedule' | 'members' | 'masses' | 'absences' | 'replacements' | 'powiadomienia' | 'sync'>('schedule');

  // Info alerts
  const [alertInfo, setAlertInfo] = useState<{ type: 'success' | 'amber' | 'error'; message: string } | null>(null);

  // 1. Initial State Hydration
  useEffect(() => {
    const savedMembers = localStorage.getItem('lit_members');
    const savedMasses = localStorage.getItem('lit_masses');
    const savedAssignments = localStorage.getItem('lit_assignments');
    const savedAbsences = localStorage.getItem('lit_absences');
    const savedProposals = localStorage.getItem('lit_proposals');
    const savedNotifs = localStorage.getItem('lit_notifications');

    if (savedMembers) setMembers(JSON.parse(savedMembers));
    else setMembers(initialMembers);

    if (savedMasses) setMassConfigs(JSON.parse(savedMasses));
    else setMassConfigs(initialMassConfigs);

    if (savedAssignments) setAssignments(JSON.parse(savedAssignments));
    else setAssignments(initialAssignments);

    if (savedAbsences) setUnavailabilities(JSON.parse(savedAbsences));
    else setUnavailabilities(initialUnavailabilities);

    if (savedProposals) setProposals(JSON.parse(savedProposals));
    else setProposals(initialProposals);

    if (savedNotifs) {
      setNotifications(JSON.parse(savedNotifs));
    } else {
      // Preload simple notification
      setNotifications([
        {
          id: "n_init_1",
          timestamp: new Date(Date.now() - 3600000).toLocaleString(),
          type: 'email',
          recipientName: "Jan Kowalski",
          recipientContact: "jan.kowalski@liturgia.pl",
          subject: "Grafik Służby Liturgicznej",
          content: "Szczęść Boże Jan, Twój grafik na kolejną niedzielę został wygenerowany pomyślnie.",
          status: 'sent'
        }
      ]);
    }
  }, []);

  // 2. State Auto-Persistence to localStorage
  useEffect(() => {
    if (members.length > 0) localStorage.setItem('lit_members', JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    if (massConfigs.length > 0) localStorage.setItem('lit_masses', JSON.stringify(massConfigs));
  }, [massConfigs]);

  useEffect(() => {
    if (assignments.length > 0) localStorage.setItem('lit_assignments', JSON.stringify(assignments));
  }, [assignments]);

  useEffect(() => {
    if (unavailabilities.length > 0) localStorage.setItem('lit_absences', JSON.stringify(unavailabilities));
  }, [unavailabilities]);

  useEffect(() => {
    if (proposals.length > 0) localStorage.setItem('lit_proposals', JSON.stringify(proposals));
  }, [proposals]);

  useEffect(() => {
    if (notifications.length > 0) localStorage.setItem('lit_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Simulated active user details
  const getSimulatedMemberId = (): string | null => {
    if (activeRole === 'member_lector') return "m_1"; // Jan Kowalski (Lector)
    if (activeRole === 'member_minister') return "m_5"; // Piotr Kowalczyk (Communion Minister)
    return null; // Moderator / generic admin has null ID
  };

  const getSimulatedMemberObj = (): Member | null => {
    const id = getSimulatedMemberId();
    if (!id) return null;
    return members.find((m) => m.id === id) || null;
  };

  // 3. Member operations
  const handleAddMember = (m: Omit<Member, 'id'>) => {
    const newId = `m_${members.length + 1}_${Date.now().toString().slice(-4)}`;
    setMembers((prev) => [...prev, { ...m, id: newId }]);
  };

  const handleToggleMemberActive = (id: string) => {
    setMembers((prev) =>
      prev.map((m) => (m.id === id ? { ...m, active: !m.active } : m))
    );
  };

  const handleDeleteMember = (id: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== id));
    // Clear assignments referencing the member
    setAssignments((prev) =>
      prev.map((a) => (a.memberId === id ? { ...a, memberId: null } : a))
    );
  };

  // 4. Mass hour settings operations
  const handleAddMassConfig = (time: string, requiredLectors: number, requiredCommunionMinisters: number) => {
    const newMc: MassConfig = {
      id: `mc_${Date.now()}`,
      time,
      requiredLectors,
      requiredCommunionMinisters,
    };
    setMassConfigs((prev) => [...prev, newMc].sort((a, b) => a.time.localeCompare(b.time)));
  };

  const handleUpdateMassConfig = (id: string, field: 'requiredLectors' | 'requiredCommunionMinisters', value: number) => {
    setMassConfigs((prev) =>
      prev.map((mc) => (mc.id === id ? { ...mc, [field]: value } : mc))
    );
  };

  const handleDeleteMassConfig = (id: string) => {
    const mcToDelete = massConfigs.find((mc) => mc.id === id);
    if (!mcToDelete) return;
    setMassConfigs((prev) => prev.filter((mc) => mc.id !== id));
    // Clear assignments related to this mass hour
    setAssignments((prev) => prev.filter((a) => a.massTime !== mcToDelete.time));
  };

  // 5. Unavailability Operations
  const handleAddUnavailability = (data: { memberId: string; date: string; massTime: string; reason: string }) => {
    const newU: Unavailability = {
      id: `u_${Date.now()}`,
      memberId: data.memberId,
      date: data.date,
      massTime: data.massTime,
      approved: activeRole === 'moderator', // Automatically approved if filed by Moderator
      reason: data.reason || undefined,
    };
    setUnavailabilities((prev) => [newU, ...prev]);

    // Show helpful UI notification
    const unavailApprovedMsg = lang === 'pl' ? "Zgłoszona niedostępność zatwierdzona." : lang === 'es' ? "Indisponibilidad reportada aprobada." : "Reported unavailability approved.";
    const unavailPendingMsg = lang === 'pl' ? "Niedostępność zgłoszona do moderatora." : lang === 'es' ? "Indisponibilidad reportada al moderador." : "Unavailability reported to moderator.";
    triggerAlert('success', activeRole === 'moderator' ? unavailApprovedMsg : unavailPendingMsg);
  };

  const handleApproveUnavailability = (id: string, approved: boolean) => {
    setUnavailabilities((prev) =>
      prev.map((u) => (u.id === id ? { ...u, approved } : u))
    );
    const unavailConfirmedMsg = lang === 'pl' ? "Zgłoszenie nieobecności zostało zatwierdzone." : lang === 'es' ? "El informe de ausencia ha sido aprobado." : "Absence report has been approved.";
    triggerAlert('success', unavailConfirmedMsg);
  };

  const handleDeleteUnavailability = (id: string) => {
    setUnavailabilities((prev) => prev.filter((u) => u.id !== id));
  };

  // 6. Replacement Operations
  const handleVolunteerForReplacement = (assignmentId: string, proposingMemberId: string) => {
    const originalAssignment = assignments.find((a) => a.id === assignmentId);
    if (!originalAssignment) return;

    const newProposal: ReplacementProposal = {
      id: `p_${Date.now()}`,
      assignmentId,
      proposingMemberId,
      status: 'pending',
      date: originalAssignment.date,
      massTime: originalAssignment.massTime,
      role: originalAssignment.role,
      originalMemberId: originalAssignment.memberId || "",
    };

    setProposals((prev) => [newProposal, ...prev]);
    // Link assignment proposal state
    setAssignments((prev) =>
      prev.map((a) => (a.id === assignmentId ? { ...a, replacementProposalId: newProposal.id } : a))
    );
  };

  const handleApproveReplacement = (proposalId: string) => {
    const prop = proposals.find((p) => p.id === proposalId);
    if (!prop) return;

    // 1. Mark proposal approved
    setProposals((prev) =>
      prev.map((p) => (p.id === proposalId ? { ...p, status: 'approved' } : p))
    );

    // 2. Swap the assigned member in the main schedule!
    setAssignments((prev) =>
      prev.map((a) =>
        a.id === prop.assignmentId
          ? {
              ...a,
              memberId: prop.proposingMemberId, // Swapped!
              replacementRequested: false, // Solved!
              replacementProposalId: null,
            }
          : a
      )
    );

    const replacementConfirmedMsg = lang === 'pl' ? "Zastępstwo zostało oficjalnie zatwierdzone i naniesione na grafik." : lang === 'es' ? "La sustitución ha sido aprobada oficialmente y registrada en el cronograma." : "The replacement has been officially approved and saved in the schedule.";
    triggerAlert('success', replacementConfirmedMsg);
  };

  const handleRejectReplacement = (proposalId: string) => {
    setProposals((prev) =>
      prev.map((p) => (p.id === proposalId ? { ...p, status: 'rejected' } : p))
    );
    // Unlink from assignment
    setAssignments((prev) =>
      prev.map((a) => (a.replacementProposalId === proposalId ? { ...a, replacementProposalId: null } : a))
    );
  };

  // 7. Request Replacement Trigger
  const handleRequestReplacement = (assignmentId: string) => {
    setAssignments((prev) =>
      prev.map((a) => (a.id === assignmentId ? { ...a, replacementRequested: true } : a))
    );
    const replacementRequestMsg = lang === 'pl' ? "Poszukiwanie zastępstwa zostało zgłoszone na Giełdę. Inny członek może teraz przejąć dyżur." : lang === 'es' ? "La búsqueda de sustituto ha sido publicada en la bolsa. Otro miembro ya puede tomar el turno." : "The replacement search has been submitted to the Board. A colleague can now take over this duty.";
    triggerAlert('amber', replacementRequestMsg);
  };

  // 8. Auto-Assign Schedular Logic
  const handleTriggerAutoAssign = () => {
    // Collect all assignments for this Sunday
    const updatedAssignments = [...assignments];

    // Filter out existing assignments for this date that are either:
    // - Requested replacements (we keep them!)
    // - Overwritten manually (we should allow auto-assign to fill all empty spots and unallocated ones)
    
    let assignCount = 0;

    massConfigs.forEach((mc) => {
      // 1. Process Lector assignments needed for this MassConfig hour
      const requiredLectors = mc.requiredLectors;
      let existingLects = updatedAssignments.filter(
        (a) => a.date === selectedSunday && a.massTime === mc.time && a.role === 'lector'
      );

      let lectorsNeeded = requiredLectors - existingLects.length;

      if (lectorsNeeded > 0) {
        // Find pool of active Lectors who are NOT already assigned at ALL on this Sunday
        const eligibleLectors = members.filter((member) => {
          if (!member.active || member.role !== 'lector') return false;

          // Is already scheduled somewhere else on this Sunday?
          const isScheduledThisSunday = updatedAssignments.some(
            (a) => a.date === selectedSunday && a.memberId === member.id
          );
          if (isScheduledThisSunday) return false;

          // Has submitted approved unavailability for this Sunday and Mass time hour?
          const isUnavailable = unavailabilities.some(
            (u) =>
              u.memberId === member.id &&
              u.date === selectedSunday &&
              (u.massTime === 'ALL' || u.massTime === mc.time) &&
              u.approved
          );
          if (isUnavailable) return false;

          return true;
        });

        // Calculate fairness metric: count of total duties across all assignments
        const getDutiesCount = (mId: string) => {
          return updatedAssignments.filter((a) => a.memberId === mId).length;
        };

        // Sort candidates
        const sortedLectors = [...eligibleLectors].sort((a, b) => {
          // Rule A: Priority to members preferring this Mass time
          const aPref = a.preferredMassTimes.includes(mc.time) ? 1 : 0;
          const bPref = b.preferredMassTimes.includes(mc.time) ? 1 : 0;

          if (aPref !== bPref) return bPref - aPref;

          // Rule B: Balance load (fewest assignments first)
          return getDutiesCount(a.id) - getDutiesCount(b.id);
        });

        // Insert assignments
        for (let i = 0; i < lectorsNeeded; i++) {
          if (sortedLectors[i]) {
            const newAssign: DutyAssignment = {
              id: `a_gen_${Date.now()}__${Math.random().toString(36).substr(2, 4)}`,
              date: selectedSunday,
              massTime: mc.time,
              role: 'lector',
              memberId: sortedLectors[i].id,
              isAutoAssigned: true,
              replacementRequested: false,
              replacementProposalId: null,
            };
            updatedAssignments.push(newAssign);
            assignCount++;
          }
        }
      }

      // 2. Process Extraordinary Communion Ministers needed
      const requiredMinisters = mc.requiredCommunionMinisters;
      let existingMins = updatedAssignments.filter(
        (a) => a.date === selectedSunday && a.massTime === mc.time && a.role === 'communion_minister'
      );

      let ministersNeeded = requiredMinisters - existingMins.length;

      if (ministersNeeded > 0) {
        const eligibleMinisters = members.filter((member) => {
          if (!member.active || member.role !== 'communion_minister') return false;

          const isScheduledThisSunday = updatedAssignments.some(
            (a) => a.date === selectedSunday && a.memberId === member.id
          );
          if (isScheduledThisSunday) return false;

          const isUnavailable = unavailabilities.some(
            (u) =>
              u.memberId === member.id &&
              u.date === selectedSunday &&
              (u.massTime === 'ALL' || u.massTime === mc.time) &&
              u.approved
          );
          if (isUnavailable) return false;

          return true;
        });

        const getDutiesCount = (mId: string) => {
          return updatedAssignments.filter((a) => a.memberId === mId).length;
        };

        const sortedMinisters = [...eligibleMinisters].sort((a, b) => {
          const aPref = a.preferredMassTimes.includes(mc.time) ? 1 : 0;
          const bPref = b.preferredMassTimes.includes(mc.time) ? 1 : 0;

          if (aPref !== bPref) return bPref - aPref;
          return getDutiesCount(a.id) - getDutiesCount(b.id);
        });

        for (let i = 0; i < ministersNeeded; i++) {
          if (sortedMinisters[i]) {
            const newAssign: DutyAssignment = {
              id: `a_gen_${Date.now()}__${Math.random().toString(36).substr(2, 4)}`,
              date: selectedSunday,
              massTime: mc.time,
              role: 'communion_minister',
              memberId: sortedMinisters[i].id,
              isAutoAssigned: true,
              replacementRequested: false,
              replacementProposalId: null,
            };
            updatedAssignments.push(newAssign);
            assignCount++;
          }
        }
      }
    });

    setAssignments(updatedAssignments);
    if (assignCount > 0) {
      const cntMsg = t.autoAssignCount 
        ? t.autoAssignCount.replace('{count}', assignCount.toString()) 
        : ` (Utworzono ${assignCount} przydziałów)`;
      triggerAlert('success', `${t.autoAssignSuccess} ${cntMsg}`);
    } else {
      triggerAlert('amber', t.autoAssignNoMembers);
    }
  };

  // 9. Manual Assignment Change
  const handleManualAssignment = (massTime: string, role: RoleType, index: number, memberId: string | null) => {
    // Find if an assignment exists at this specific Sunday / MassTime / Role / Slot
    const dayAssignments = assignments.filter(
      (a) => a.date === selectedSunday && a.massTime === massTime && a.role === role
    );

    // If assign exists and we are editing the idx'th assignment
    const target = dayAssignments[index];

    if (target) {
      setAssignments((prev) =>
        prev.map((a) => {
          if (a.id === target.id) {
            return {
              ...a,
              memberId: memberId || null,
              isAutoAssigned: false,
            };
          }
          return a;
        })
      );
    } else {
      // Create new assignment slot
      const newAssign: DutyAssignment = {
        id: `a_man_${Date.now()}__${Math.random().toString(36).substr(2, 4)}`,
        date: selectedSunday,
        massTime,
        role,
        memberId: memberId || null,
        isAutoAssigned: false,
        replacementRequested: false,
        replacementProposalId: null,
      };
      setAssignments((prev) => [...prev, newAssign]);
    }
  };

  // Helper helper to filter members that can fill a specific slot
  const getEligibleDropdownPeople = (role: RoleType, massTime: string) => {
    // Returns active members, highlighting if they prefer it
    return members.filter((m) => m.role === role && m.active);
  };

  // Helper helper to check sync info
  const checkMemberIsUnavailable = (memberId: string, massTime: string) => {
    return unavailabilities.some(
      (u) =>
        u.memberId === memberId &&
        u.date === selectedSunday &&
        (u.massTime === 'ALL' || u.massTime === massTime) &&
        u.approved
    );
  };

  // 10. Trigger Notifications simulator dispatch
  const handleTriggerReminders = (type: 'sms' | 'email' | 'schedule') => {
    const dailyDuties = assignments.filter((a) => a.date === selectedSunday && a.memberId !== null);
    if (dailyDuties.length === 0 && type !== 'schedule') return;

    const newNotifs: MockNotification[] = [];

    if (type === 'schedule') {
      // Distribute newsletter of full schedule to ALL registered active members
      members.filter(m => m.active).forEach((char) => {
        const textContent = t.dutyAssignedEmailBody
          ? t.dutyAssignedEmailBody.replace('{date}', selectedSunday)
          : `Szczęść Boże! Przesyłamy zaktualizowany i zatwierdzony grafik służby liturgicznej na kolejną niedzielę (${selectedSunday}). Prosimy o sprawdzenie swoich godzin w aplikacji.`;
        newNotifs.push({
          id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
          timestamp: new Date().toLocaleString(),
          type: 'email',
          recipientName: char.name,
          recipientContact: char.email,
          subject: t.dutyAssignedEmailSubject
            ? t.dutyAssignedEmailSubject.replace('{date}', selectedSunday)
            : `⛪ Oficjalny Grafik Liturgiczny: Niedziela ${selectedSunday}`,
          content: textContent,
          status: 'sent',
        });
      });
    } else {
      // Send individual SMS or E-mail reminders to scheduled people only
      dailyDuties.forEach((duty) => {
        const m = members.find((x) => x.id === duty.memberId);
        if (!m) return;

        const roleLabel = duty.role === 'lector' ? t.lector : t.communionMinister;
        const mainContent = t.dutyReminderSms
          ? t.dutyReminderSms.replace('{role}', roleLabel).replace('{date}', duty.date).replace('{time}', duty.massTime)
          : `Przypomnienie o dyżurze: ${roleLabel} na mszy o ${duty.massTime} w niedzielę ${duty.date}. Prosimy o punktualne stawienie się w zakrystii.`;

        newNotifs.push({
          id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
          timestamp: new Date().toLocaleString(),
          type: type === 'sms' ? 'sms' : 'email',
          recipientName: m.name,
          recipientContact: type === 'sms' ? m.phone : m.email,
          subject: type === 'email' ? (t.dutyReminderEmailSubject || `Reminder: Liturgical Duty Sunday ${duty.massTime}`) : undefined,
          content: mainContent,
          status: 'sent',
        });
      });
    }

    setNotifications((prev) => [...newNotifs, ...prev]);
    triggerAlert('success', t.notifSentSuccess);
    setActiveTab('powiadomienia'); // Switch to dispatch logs for awesome visual affirmation!
  };

  const triggerAlert = (type: 'success' | 'amber' | 'error', message: string) => {
    setAlertInfo({ type, message });
    setTimeout(() => {
      setAlertInfo(null);
    }, 4500);
  };

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-800 font-sans antialiased pb-12">
      
      {/* Simulation Banner & Role Swapping Indicator bar */}
      <div className="bg-slate-900 text-slate-100 py-3 px-4 border-b border-amber-500/30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-amber-400 animate-pulse" />
            <p className="text-slate-300 font-medium">
              <span className="font-bold text-white border-r border-slate-700/60 pr-2 mr-2">SANBOX CONTROLS</span>
              {t.switchUserHint}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 font-semibold">
            <button
              onClick={() => {
                setActiveRole('moderator');
                triggerAlert('success', t.switchRoleToastModerator || "Przełączono na rolę: Moderator / Proboszcz.");
              }}
              className={`px-3 py-1 rounded transition-all cursor-pointer ${
                activeRole === 'moderator'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              👑 {t.moderatorView}
            </button>
            <button
              onClick={() => {
                setActiveRole('member_lector');
                triggerAlert('success', t.switchRoleToastLector || "Przełączono na profil: Jan Kowalski (Lektor).");
              }}
              className={`px-3 py-1 rounded transition-all cursor-pointer ${
                activeRole === 'member_lector'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              📖 {t.lectorView} (Jan)
            </button>
            <button
              onClick={() => {
                setActiveRole('member_minister');
                triggerAlert('success', t.switchRoleToastMinister || "Przełączono na profil: Piotr Kowalczyk (Szafarz).");
              }}
              className={`px-3 py-1 rounded transition-all cursor-pointer ${
                activeRole === 'member_minister'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              🍷 {t.ministerView} (Piotr)
            </button>
          </div>
        </div>
      </div>

      {/* Main Header visual element */}
      <header className="bg-white border-b border-slate-200/60 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 shadow flex items-center justify-center text-white text-xl font-bold border border-amber-300/20">
              ⛪
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 font-sans flex items-center gap-2">
                {t.appTitle}
                <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full border border-slate-200 font-mono tracking-normal shrink-0">v1.2</span>
              </h1>
              <p className="text-xs text-slate-400 font-medium">
                {t.subtitle} • Parish Administration System
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Language switches */}
            <LanguageSelector currentLanguage={lang} onLanguageChange={setLang} />
          </div>
        </div>
      </header>

      {/* Interactive Global Toast Container */}
      {alertInfo && (
        <div className="fixed bottom-5 right-5 z-50 animate-bounce-short">
          <div className={`p-4 rounded-xl border shadow-xl flex items-center gap-3 text-sm font-semibold max-w-sm ${
            alertInfo.type === 'success' 
              ? 'bg-white border-emerald-200 text-emerald-950 shadow-emerald-100/40' 
              : 'bg-white border-amber-200 text-amber-950 shadow-amber-100/40'
          }`}>
            <span className="text-lg">{alertInfo.type === 'success' ? '🟢' : '⚡'}</span>
            <span>{alertInfo.message}</span>
          </div>
        </div>
      )}

      {/* Main Container Layout */}
      <main className="max-w-7xl mx-auto px-4 mt-6 sm:mt-8 space-y-6">
        
        {/* Navigation Tabs Bar */}
        <div className="overflow-x-auto bg-white p-1 rounded-xl border border-slate-200/80 shadow-xs flex gap-1 font-medium text-xs sm:text-sm">
          <button
            onClick={() => setActiveTab('schedule')}
            className={`px-3 py-2 rounded-lg font-semibold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'schedule'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <CalendarDays className="w-4 h-4" />
            {t.tabDashboard}
          </button>

          <button
            onClick={() => setActiveTab('absences')}
            className={`px-3 py-2 rounded-lg font-semibold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'absences'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <VolumeX className="w-4 h-4" />
            {t.tabUnavailabilities}
            {unavailabilities.filter((u) => !u.approved).length > 0 && (
              <span className="ml-1 bg-rose-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {unavailabilities.filter((u) => !u.approved).length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('replacements')}
            className={`px-3 py-2 rounded-lg font-semibold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'replacements'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            {t.tabReplacements}
            {proposals.filter((p) => p.status === 'pending').length > 0 && (
              <span className="ml-1 bg-amber-500 text-slate-950 text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {proposals.filter((p) => p.status === 'pending').length}
              </span>
            )}
          </button>

          {/* Moderator only tabs styled slightly of slate for hierarchy */}
          <button
            onClick={() => setActiveTab('members')}
            className={`px-3 py-2 rounded-lg font-semibold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'members'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Users className="w-4 h-4" />
            {t.tabMembers}
          </button>

          <button
            onClick={() => setActiveTab('masses')}
            className={`px-3 py-2 rounded-lg font-semibold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'masses'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Clock className="w-4 h-4" />
            {t.tabMassConfig}
          </button>

          <button
            onClick={() => setActiveTab('powiadomienia')}
            className={`px-3 py-2 rounded-lg font-semibold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'powiadomienia'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <Megaphone className="w-4 h-4" />
            {t.tabNotifications}
          </button>

          <button
            onClick={() => setActiveTab('sync')}
            className={`px-3 py-2 rounded-lg font-semibold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'sync'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
            }`}
          >
            <ExternalLink className="w-4 h-4" />
            {t.tabSync}
          </button>
        </div>

        {/* Tab 1: Secondary Dashboard planner */}
        {activeTab === 'schedule' && (
          <div className="space-y-6">
            
            {/* Top Sunday Selector Controls */}
            <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="font-bold text-slate-800 text-sm whitespace-nowrap">{t.selectSunday}</span>
                <select
                  id="sunday-selector"
                  value={selectedSunday}
                  onChange={(e) => setSelectedSunday(e.target.value)}
                  className="bg-slate-100 border border-slate-250 p-2 text-sm rounded-lg font-mono font-bold text-slate-800"
                >
                  {initialSundays.map((sun) => (
                    <option key={sun} value={sun}>
                      {sun} {lang === 'pl' ? '(Niedziela)' : lang === 'es' ? '(Domingo)' : '(Sunday)'}
                    </option>
                  ))}
                </select>
                
                {/* Active user flag */}
                {activeRole !== 'moderator' && (
                  <div className="text-[11px] bg-amber-50 text-amber-900 border border-amber-200/80 rounded px-2 py-0.5 flex items-center gap-1">
                    <span>{t.loggedAsSimulated ? t.loggedAsSimulated.replace('{name}', getSimulatedMemberObj()?.name || "") : `Zalogowano: ${getSimulatedMemberObj()?.name}`}</span>
                  </div>
                )}
              </div>

              {/* Action trigger on Sunday scheduler */}
              <div className="flex gap-2.5">
                {activeRole === 'moderator' ? (
                  <>
                    <button
                      id="run-autoassign-btn"
                      onClick={handleTriggerAutoAssign}
                      className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs py-2 px-4 rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <PlayCircle className="w-4 h-4" />
                      {t.btnAutoAssign}
                    </button>

                    <button
                      id="notify-published-btn"
                      onClick={() => handleTriggerReminders('schedule')}
                      className="bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs py-2 px-4 rounded-lg shadow-sm transition-all cursor-pointer"
                    >
                      {t.sendScheduleNewsletterBtn ? t.sendScheduleNewsletterBtn.replace('{date}', selectedSunday) : `Roześlij grafik (Niedziela ${selectedSunday})`}
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setActiveTab('absences')}
                    className="bg-slate-100 border hover:bg-slate-200/50 text-slate-700 font-semibold text-xs py-2 px-3 rounded-lg flex items-center gap-1 cursor-pointer"
                  >
                    {t.myUnavailabilitiesShortcut || "Moje nieobecności / urlop"}
                  </button>
                )}
              </div>
            </div>

            {/* Liturgical duties Grid Map */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              {massConfigs.map((mc) => {
                // Collect assignments made for this specific Sunday & Mass hour
                const localAssignments = assignments.filter(
                  (a) => a.date === selectedSunday && a.massTime === mc.time
                );

                const lectorsSlots = localAssignments.filter((a) => a.role === 'lector');
                const ministersSlots = localAssignments.filter((a) => a.role === 'communion_minister');

                return (
                  <div
                    key={mc.id}
                    className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs relative flex flex-col justify-between"
                  >
                    {/* Header mass card banner */}
                    <div className="bg-slate-900 text-white p-4 block text-center border-b border-amber-500/20">
                      <span className="font-mono text-2xl font-black block tracking-tighter text-amber-400">
                        {mc.time}
                      </span>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block mt-0.5">
                        {t.requiredPositions} {mc.requiredLectors + mc.requiredCommunionMinisters}
                      </span>
                    </div>

                    {/* Slots checklist panel */}
                    <div className="p-4 space-y-4 flex-1">
                      {/* 1. LECTORS SECTION */}
                      <div className="space-y-2">
                        <span className="text-[10px] font-extrabold uppercase text-amber-700 tracking-wider flex items-center gap-1 border-b pb-1">
                          📖 {t.lector} ({mc.requiredLectors})
                        </span>

                        {Array.from({ length: mc.requiredLectors }).map((_, idx) => {
                          const assignment = lectorsSlots[idx];
                          const assignedMember = assignment ? members.find((m) => m.id === assignment.memberId) : null;
                          const dropdownMembers = getEligibleDropdownPeople('lector', mc.time);
                          const isMyself = assignment && (assignment.memberId === getSimulatedMemberId());

                          return (
                            <div key={idx} className="bg-slate-50 border border-slate-200 p-2.5 rounded-xl space-y-1.5 relative">
                              {activeRole === 'moderator' ? (
                                <div className="space-y-1">
                                  <label className="text-[9px] font-bold text-slate-400 block uppercase font-mono">{t.slotLectorLabel || "Slot Lektor"} #{idx + 1}</label>
                                  <select
                                    id={`assign-lector-${mc.time}-${idx}`}
                                    value={assignment?.memberId || ""}
                                    onChange={(e) => handleManualAssignment(mc.time, 'lector', idx, e.target.value || null)}
                                    className="w-full text-xs font-semibold bg-white border border-slate-200 p-1.5 rounded-md text-slate-700 focus:outline-none"
                                  >
                                    <option value="">-- {t.unassigned} --</option>
                                    {dropdownMembers.map((m) => {
                                      const isUnavailable = checkMemberIsUnavailable(m.id, mc.time);
                                      const prefers = m.preferredMassTimes.includes(mc.time);
                                      return (
                                        <option key={m.id} value={m.id} disabled={isUnavailable}>
                                          {m.name} {prefers ? "⭐" : ""} {isUnavailable ? `(${t.statusRejected.toLowerCase()})` : ""}
                                        </option>
                                      );
                                    })}
                                  </select>
                                </div>
                              ) : (
                                <div className="flex justify-between items-start gap-1">
                                  <div className="space-y-0.5">
                                    <span className="text-[9px] font-bold text-slate-400 block uppercase font-mono">{t.lector || "Lektor"} #{idx + 1}</span>
                                    {assignedMember ? (
                                      <span className={`font-bold text-xs ${isMyself ? 'text-amber-700' : 'text-slate-800'}`}>
                                        {assignedMember.name} {isMyself ? ` (${lang === 'pl' ? 'Ja' : lang === 'es' ? 'Yo' : 'Me'})` : ""}
                                      </span>
                                    ) : (
                                      <span className="text-xs text-slate-400 italic font-medium">{t.unassigned}</span>
                                    )}
                                  </div>

                                  {/* Member action trigger if it's them */}
                                  {assignment && assignedMember && isMyself && !assignment.replacementRequested && (
                                    <button
                                      id={`ask-replace-btn-${assignment.id}`}
                                      onClick={() => handleRequestReplacement(assignment.id)}
                                      className="text-[10px] bg-slate-800 hover:bg-slate-900 text-white font-bold py-1 px-2 rounded tracking-tight transition-transform cursor-pointer"
                                      title={t.askForReplacement}
                                    >
                                      {t.btnReplacement || "Zastępstwo"}
                                    </button>
                                  )}
                                </div>
                              )}

                              {/* Notification state overlay */}
                              {assignment && assignment.replacementRequested && (
                                <div className="mt-1 bg-amber-50 text-[10px] p-1.5 rounded border border-amber-200/50 font-semibold text-amber-900 flex items-center justify-between">
                                  <span>⚠️ {t.replacementNeeded}</span>
                                  {/* Quick link button to Replacements board */}
                                  <button
                                    onClick={() => setActiveTab('replacements')}
                                    className="text-[9px] underline hover:text-amber-700 cursor-pointer text-slate-700"
                                  >
                                    {t.tabReplacements || "Giełda"}
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {/* 2. MINISTERS SECTION */}
                      <div className="space-y-2 pt-2 border-t border-slate-100">
                        <span className="text-[10px] font-extrabold uppercase text-sky-700 tracking-wider flex items-center gap-1 border-b pb-1">
                          🍷 {t.communionMinister} ({mc.requiredCommunionMinisters})
                        </span>

                        {Array.from({ length: mc.requiredCommunionMinisters }).map((_, idx) => {
                          const assignment = ministersSlots[idx];
                          const assignedMember = assignment ? members.find((m) => m.id === assignment.memberId) : null;
                          const dropdownMembers = getEligibleDropdownPeople('communion_minister', mc.time);
                          const isMyself = assignment && (assignment.memberId === getSimulatedMemberId());

                          return (
                            <div key={idx} className="bg-slate-50 border border-slate-200 p-2.5 rounded-xl space-y-1.5 relative">
                              {activeRole === 'moderator' ? (
                                <div className="space-y-1">
                                  <label className="text-[9px] font-bold text-slate-400 block uppercase font-mono">{t.slotMinisterLabel || "Slot Szafarz"} #{idx + 1}</label>
                                  <select
                                    id={`assign-minister-${mc.time}-${idx}`}
                                    value={assignment?.memberId || ""}
                                    onChange={(e) => handleManualAssignment(mc.time, 'communion_minister', idx, e.target.value || null)}
                                    className="w-full text-xs font-semibold bg-white border border-slate-200 p-1.5 rounded-md text-slate-700 focus:outline-none"
                                  >
                                    <option value="">-- {t.unassigned} --</option>
                                    {dropdownMembers.map((m) => {
                                      const isUnavailable = checkMemberIsUnavailable(m.id, mc.time);
                                      const prefers = m.preferredMassTimes.includes(mc.time);
                                      return (
                                        <option key={m.id} value={m.id} disabled={isUnavailable}>
                                          {m.name} {prefers ? "⭐" : ""} {isUnavailable ? `(${t.statusRejected.toLowerCase()})` : ""}
                                        </option>
                                      );
                                    })}
                                  </select>
                                </div>
                              ) : (
                                <div className="flex justify-between items-start gap-1">
                                  <div className="space-y-0.5">
                                    <span className="text-[9px] font-bold text-slate-400 block uppercase font-mono">{t.communionMinister || "Szafarz"} #{idx + 1}</span>
                                    {assignedMember ? (
                                      <span className={`font-bold text-xs ${isMyself ? 'text-amber-700' : 'text-slate-800'}`}>
                                        {assignedMember.name} {isMyself ? ` (${lang === 'pl' ? 'Ja' : lang === 'es' ? 'Yo' : 'Me'})` : ""}
                                      </span>
                                    ) : (
                                      <span className="text-xs text-slate-400 italic font-medium">{t.unassigned}</span>
                                    )}
                                  </div>

                                  {/* Replace requester if it's them */}
                                  {assignment && assignedMember && isMyself && !assignment.replacementRequested && (
                                    <button
                                      id={`ask-replace-mins-btn-${assignment.id}`}
                                      onClick={() => handleRequestReplacement(assignment.id)}
                                      className="text-[10px] bg-slate-800 hover:bg-slate-900 text-white font-bold py-1 px-2 rounded tracking-tight transition-transform cursor-pointer"
                                      title={t.askForReplacement}
                                    >
                                      {t.btnReplacement || "Zastępstwo"}
                                    </button>
                                  )}
                                </div>
                              )}

                              {/* Flag replacement alerts */}
                              {assignment && assignment.replacementRequested && (
                                <div className="mt-1 bg-amber-50 text-[10px] p-1.5 rounded border border-amber-200/50 font-semibold text-amber-900 flex items-center justify-between">
                                  <span>⚠️ {t.replacementNeeded}</span>
                                  <button
                                    onClick={() => setActiveTab('replacements')}
                                    className="text-[9px] underline hover:text-amber-700 cursor-pointer text-slate-700"
                                  >
                                    {t.tabReplacements || "Giełda"}
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Dynamic singular Quick Export link bottom */}
                    {localAssignments.length > 0 && (
                      <div className="p-2 border-t border-slate-100 bg-slate-50/50 flex">
                        <button
                          onClick={() => setActiveTab('sync')}
                          className="w-full text-[10px] text-slate-500 hover:text-amber-700 transition-colors flex items-center justify-center gap-1 py-1 font-semibold cursor-pointer"
                        >
                          {t.exportSingleMassShortcut || "Eksportuj mszę do telefonu 📱"}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Quick explanatory banner to clarify how auto assign manages clashes */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 text-xs font-semibold text-slate-600 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-center sm:text-left">
                {t.liturgicalDutyInfoBanner || "💡 Zapotrzebowanie: Wszystkie te zmiany są powiązane z tabelą członków oraz ich zgłoszoną niedostępnością. Możesz łatwo dodać nowe msze lub zmienić liczbę wymaganych osób w zakładce \"Konfiguracja Mszy\"."}
              </span>
              <button
                onClick={() => setActiveTab('masses')}
                className="text-amber-700 hover:underline shrink-0 text-xs cursor-pointer"
              >
                {t.goToConfig || "Przejdź do konfiguracji →"}
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Members management list */}
        {activeTab === 'members' && (
          <MemberManager
            members={members}
            massConfigs={massConfigs}
            onAddMember={handleAddMember}
            onToggleMemberActive={handleToggleMemberActive}
            onDeleteMember={handleDeleteMember}
            t={t}
          />
        )}

        {/* Tab 3: Mass Schedule Configuration */}
        {activeTab === 'masses' && (
          <MassConfigurator
            massConfigs={massConfigs}
            onAddMassConfig={handleAddMassConfig}
            onUpdateMassConfig={handleUpdateMassConfig}
            onDeleteMassConfig={handleDeleteMassConfig}
            t={t}
          />
        )}

        {/* Tab 4: Unavailability Reports */}
        {activeTab === 'absences' && (
          <UnavailabilityForm
            unavailabilities={unavailabilities}
            members={members}
            massConfigs={massConfigs}
            sundays={initialSundays}
            currentMemberId={getSimulatedMemberId()}
            userRole={activeRole}
            onAddUnavailability={handleAddUnavailability}
            onApproveUnavailability={handleApproveUnavailability}
            onDeleteUnavailability={handleDeleteUnavailability}
            t={t}
          />
        )}

        {/* Tab 5: Replacements Pool (Giełda zastępstw) */}
        {activeTab === 'replacements' && (
          <ReplacementList
            assignments={assignments}
            proposals={proposals}
            members={members}
            currentUserRole={activeRole}
            currentMemberId={getSimulatedMemberId()}
            onVolunteerForReplacement={handleVolunteerForReplacement}
            onApproveReplacement={handleApproveReplacement}
            onRejectReplacement={handleRejectReplacement}
            t={t}
          />
        )}

        {/* Tab 6: Powiadomienia email & sms template generator */}
        {activeTab === 'powiadomienia' && (
          <NotificationCenter
            members={members}
            assignments={assignments}
            notifications={notifications}
            onTriggerReminders={handleTriggerReminders}
            t={t}
          />
        )}

        {/* Tab 7: Google Calendar / sync panel details */}
        {activeTab === 'sync' && (
          <CalendarSync
            assignments={assignments}
            members={members}
            currentMemberId={getSimulatedMemberId()}
            t={t}
            currentLanguage={lang}
          />
        )}

      </main>

      {/* Styled Footer */}
      <footer className="mt-16 border-t border-slate-200/60 pt-8 max-w-7xl mx-auto px-4 text-center space-y-2">
        <p className="text-xs text-slate-400 font-medium font-mono">
          {t.footerSimTitle || "System Służby Liturgicznej &copy; 2026 • Real-Time Client Database System"}
        </p>
        <p className="text-[10px] text-slate-300">
          {t.footerSimDesc || "Użyj kontrolek \"Sandbox Controls\" na górze strony, aby zasymulować widoki lektora, szafarza oraz moderatora i sprawdzić powiadomienia, zastępstwa i automatyczne układanie dyżurów."}
        </p>
      </footer>
    </div>
  );
}
