import React from 'react';
import { DutyAssignment, ReplacementProposal, Member, UserRole, RoleType } from '../types';
import { RefreshCw, Check, X, ShieldAlert, BadgeInfo, AlertCircle, HelpCircle } from 'lucide-react';

interface ReplacementListProps {
  assignments: DutyAssignment[];
  proposals: ReplacementProposal[];
  members: Member[];
  currentUserRole: UserRole;
  currentMemberId: string | null;
  onVolunteerForReplacement: (assignmentId: string, proposingMemberId: string) => void;
  onApproveReplacement: (proposalId: string) => void;
  onRejectReplacement: (proposalId: string) => void;
  t: any;
}

export const ReplacementList: React.FC<ReplacementListProps> = ({
  assignments,
  proposals,
  members,
  currentUserRole,
  currentMemberId,
  onVolunteerForReplacement,
  onApproveReplacement,
  onRejectReplacement,
  t,
}) => {
  const isAdmin = currentUserRole === 'moderator';

  // Get name of member
  const getMemberName = (id: string | null) => {
    if (!id) return t.unassigned;
    const m = members.find((x) => x.id === id);
    return m ? m.name : t.unrecognizedUser;
  };

  const getMemberRole = (id: string | null): RoleType | null => {
    if (!id) return null;
    const m = members.find((x) => x.id === id);
    return m ? m.role : null;
  };

  // Find all assignments that have "replacementRequested" set to true
  const replacementNeededAssignments = assignments.filter((a) => a.replacementRequested);

  // Check if current user is of same role and eligible to offer help
  const checkEligibilityOfCurrentUser = (assignment: DutyAssignment) => {
    if (isAdmin) return false; // Admin manages rather than volunteers directly here (or switch user to a member to test)
    if (!currentMemberId) return false;

    const me = members.find((m) => m.id === currentMemberId);
    if (!me) return false;

    // Must be same role
    if (me.role !== assignment.role) return false;

    // Must not be the original assigned member
    if (assignment.memberId === currentMemberId) return false;

    // Must not already be assigned on this exact Sunday date and Mass time
    const alreadyAssignedSameTime = assignments.some(
      (a) => a.date === assignment.date && a.massTime === assignment.massTime && a.memberId === currentMemberId
    );
    if (alreadyAssignedSameTime) return false;

    // Check if current user already submitted a proposal for this assignment
    const alreadyProposed = proposals.some(
      (p) => p.assignmentId === assignment.id && p.proposingMemberId === currentMemberId && p.status === 'pending'
    );
    if (alreadyProposed) return false;

    return true;
  };

  // Get current active proposals for an assignment
  const getProposalForAssignment = (assignmentId: string) => {
    return proposals.find((p) => p.assignmentId === assignmentId && p.status === 'pending');
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Intro info card */}
      <div className="bg-slate-50 border border-slate-200/40 rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-amber-500 animate-spin-slow" />
            {t.replacementBoardTitle}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            {t.replacementBoardDesc}
          </p>
        </div>

        {/* Informative stats */}
        <div className="text-xs font-semibold bg-white border border-slate-200/60 text-slate-700 py-1.5 px-3 rounded-lg shadow-sm">
          {t.activeRequestsCount.replace('{count}', String(replacementNeededAssignments.length))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Left pane: Active replacement requests */}
        <div className="lg:col-span-2 space-y-4">
          <h4 className="font-bold text-slate-800 text-sm">{t.ongoingReplacementsTitle}</h4>

          {replacementNeededAssignments.length === 0 ? (
            <div className="py-12 text-center text-slate-400 bg-white border border-dashed border-slate-200 rounded-xl">
              <BadgeInfo className="w-8 h-8 mx-auto text-slate-300 mb-2" />
              <p className="text-sm">{t.noReplacementsNeeded}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {replacementNeededAssignments.map((a) => {
                const isEligible = checkEligibilityOfCurrentUser(a);
                const activeProposal = getProposalForAssignment(a.id);
                const roleLabel = a.role === 'lector' ? t.lector : t.communionMinister;

                return (
                  <div
                    key={a.id}
                    className="bg-white border-2 border-amber-500 rounded-xl p-4 shadow-sm relative overflow-hidden flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800 text-sm">{a.date}</span>
                        <span className="font-mono text-xs bg-amber-50 text-amber-800 font-bold px-2 py-0.5 rounded border border-amber-200/50">
                          {a.massTime}
                        </span>
                      </div>

                      <div className="text-xs text-slate-500">
                        {t.assignedRoleText} <span className="font-semibold text-slate-700">{roleLabel}</span>
                      </div>

                      <div className="bg-slate-50 p-2.5 rounded-lg text-xs space-y-0.5">
                        <div className="text-slate-400">{t.originalMemberAssigned}</div>
                        <div className="font-bold text-slate-800">{getMemberName(a.memberId)}</div>
                      </div>

                      {/* Display proposal status if someone volunteered */}
                      {activeProposal && (
                        <div className="bg-amber-50/50 border border-amber-200/40 p-2.5 rounded-lg text-xs flex items-start gap-1.5 text-amber-900 mt-2">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold">{getMemberName(activeProposal.proposingMemberId)}</span> {t.waitingForApproval}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      {isEligible ? (
                        <button
                          id={`volunteer-btn-${a.id}`}
                          onClick={() => {
                            if (currentMemberId) {
                              onVolunteerForReplacement(a.id, currentMemberId);
                              alert(t.volunteerSuccessToast || t.replacementSuccessMsg);
                            }
                          }}
                          className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs py-2 px-3 rounded-lg transition-all text-center shadow-sm cursor-pointer"
                        >
                          {t.volunteerToReplace}
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">
                          {activeProposal
                            ? t.moderatorApprovalRequired
                            : t.noReplacementPossible}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right pane: Admin / Moderator Approval Queue for proposals */}
        <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
            </div>
            <h4 className="font-semibold text-slate-800 text-sm">{t.approveReplacementsPanel}</h4>
          </div>

          <p className="text-[11px] text-slate-400 leading-normal">
            {t.approveReplacementsDescVal}
          </p>

          <div className="space-y-3">
            {proposals.filter((p) => p.status === 'pending').length === 0 ? (
              <div className="py-6 text-center text-slate-400 border border-dashed border-slate-100 rounded-xl bg-slate-50/50">
                <HelpCircle className="w-6 h-6 mx-auto text-slate-300 mb-1" />
                <p className="text-xs">{t.noPendingReplacements}</p>
              </div>
            ) : (
              proposals
                .filter((p) => p.status === 'pending')
                .map((p) => {
                  const roleLabel = p.role === 'lector' ? t.lector : t.communionMinister;
                  return (
                    <div key={p.id} className="border border-slate-200 rounded-xl p-3 text-xs space-y-2.5">
                      <div className="flex justify-between items-center bg-slate-50 p-1.5 rounded font-semibold text-slate-700">
                        <span>{p.date} • {p.massTime}</span>
                        <span className="text-[10px] tracking-wide uppercase px-1.5 py-0.5 rounded bg-slate-200/60">{roleLabel}</span>
                      </div>

                      <div className="space-y-1">
                        <div>
                          <span className="text-slate-400 font-medium">{t.absentPerson} </span>
                          <span className="font-bold text-slate-700">{getMemberName(p.originalMemberId)}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-medium">{t.helperPerson} </span>
                          <span className="font-bold text-emerald-700">{getMemberName(p.proposingMemberId)}</span>
                        </div>
                      </div>

                      {isAdmin ? (
                        <div className="flex gap-2 pt-1.5 border-t border-slate-100">
                          <button
                            id={`approve-prop-${p.id}`}
                            onClick={() => {
                              if (window.confirm(t.confirmApproveReplacement)) {
                                onApproveReplacement(p.id);
                              }
                            }}
                            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-1.5 rounded-md flex items-center justify-center gap-1 transition-all cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{t.currentLanguage === 'pl' ? 'Zatwierdź' : t.currentLanguage === 'es' ? 'Aprobar' : 'Approve'}</span>
                          </button>
                          <button
                            id={`reject-prop-${p.id}`}
                            onClick={() => onRejectReplacement(p.id)}
                            className="bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600 font-semibold py-1.5 px-2 rounded-md transition-all cursor-pointer"
                            title={t.currentLanguage === 'pl' ? 'Odrzuć' : t.currentLanguage === 'es' ? 'Rechazar' : 'Reject'}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="text-[10px] text-slate-400 italic text-center pt-1 border-t border-slate-100">
                          {t.onlyModeratorCanApproveRepl}
                        </div>
                      )}
                    </div>
                  );
                })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
