import React, { useState } from 'react';
import { Unavailability, Member, MassConfig, UserRole } from '../types';
import { Calendar, AlertCircle, Check, X, ShieldAlert, BadgeHelp, CheckSquare } from 'lucide-react';

interface UnavailabilityFormProps {
  unavailabilities: Unavailability[];
  members: Member[];
  massConfigs: MassConfig[];
  sundays: string[];
  currentMemberId: string | null;
  userRole: UserRole;
  onAddUnavailability: (data: { memberId: string; date: string; massTime: string; reason: string }) => void;
  onApproveUnavailability: (id: string, approved: boolean) => void;
  onDeleteUnavailability: (id: string) => void;
  t: any;
}

export const UnavailabilityForm: React.FC<UnavailabilityFormProps> = ({
  unavailabilities,
  members,
  massConfigs,
  sundays,
  currentMemberId,
  userRole,
  onAddUnavailability,
  onApproveUnavailability,
  onDeleteUnavailability,
  t,
}) => {
  const [selectedDate, setSelectedDate] = useState(sundays[0] || '');
  const [selectedTime, setSelectedTime] = useState('ALL');
  const [reason, setReason] = useState('');
  const [absentMemberId, setAbsentMemberId] = useState('');

  const isAdmin = userRole === 'moderator';
  // If not admin, the member is reporting for themselves
  const effectiveMemberId = isAdmin ? absentMemberId : (currentMemberId || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveMemberId) {
      alert(t.alertSelectMember);
      return;
    }
    if (!selectedDate) {
      alert(t.alertSelectDate);
      return;
    }

    onAddUnavailability({
      memberId: effectiveMemberId,
      date: selectedDate,
      massTime: selectedTime,
      reason: reason.trim(),
    });

    setReason('');
  };

  // Get name of member
  const getMemberName = (id: string) => {
    const m = members.find((x) => x.id === id);
    return m ? m.name : t.unrecognizedUser;
  };

  const getMemberRoleLabel = (id: string) => {
    const m = members.find((x) => x.id === id);
    if (!m) return "";
    return m.role === 'lector' ? t.lector : t.communionMinister;
  };

  // Filter unavailabilities to show
  // Admins see all, members see only their own
  const displayedUnavailabilities = isAdmin
    ? unavailabilities
    : unavailabilities.filter((u) => u.memberId === currentMemberId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
      {/* Report Form */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center">
            <Calendar className="w-4 h-4 text-slate-600" />
          </div>
          <h3 className="font-semibold text-slate-800 text-base">{t.reportAbsenceTitle}</h3>
        </div>

        <p className="text-xs text-slate-500 leading-relaxed">
          {t.reportAbsenceDesc}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Admin can report unavailability for anyone */}
          {isAdmin && (
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                {t.selectServiceMember}
              </label>
              <select
                id="unavailability-member-select"
                value={absentMemberId}
                onChange={(e) => setAbsentMemberId(e.target.value)}
                className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white"
                required
              >
                <option value="">{t.selectMemberPlaceholder}</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.role === 'lector' ? t.lector : t.communionMinister})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              {t.selectDate}
            </label>
            <select
              id="unavailability-date-select"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white"
              required
            >
              {sundays.map((sun) => (
                <option key={sun} value={sun}>
                  {sun}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              {t.massDutyHour}
            </label>
            <select
              id="unavailability-time-select"
              value={selectedTime}
              onChange={(e) => setSelectedTime(e.target.value)}
              className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white"
            >
              <option value="ALL">{t.allMasses}</option>
              {massConfigs.map((mc) => (
                <option key={mc.id} value={mc.time}>
                  {mc.time}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              {t.absenceReason}
            </label>
            <input
              type="text"
              id="unavailability-reason-input"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t.reasonVacationPlaceholder}
              className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2"
            />
          </div>

          <button
            type="submit"
            id="sub-unavailability-btn"
            className="w-full bg-slate-800 hover:bg-slate-900 text-white font-medium text-sm py-2 rounded-lg shadow-sm transition-all cursor-pointer"
          >
            {t.submitAbsenceReport}
          </button>
        </form>
      </div>

      {/* List Queue */}
      <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm">
        <h3 className="font-semibold text-slate-800 text-sm mb-4">
          {isAdmin ? t.unavailabilityListAdmin : t.yourUnavailabilities}
        </h3>

        {displayedUnavailabilities.length === 0 ? (
          <div className="py-12 text-center text-slate-400 border border-dashed border-slate-200 rounded-xl">
            <CheckSquare className="w-8 h-8 mx-auto text-slate-300 mb-2" />
            <p className="text-sm">{t.noAbsencesYet}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayedUnavailabilities.map((u) => {
              const approved = u.approved;
              return (
                <div
                  key={u.id}
                  className={`border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 transition-colors ${
                    approved
                      ? 'bg-emerald-50/20 border-emerald-100'
                      : 'bg-amber-50/20 border-amber-100'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 text-sm">{u.date}</span>
                      <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-600 font-semibold">
                        {u.massTime === 'ALL' ? t.allMasses : u.massTime}
                      </span>
                      <span
                        className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold ${
                          approved
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {approved ? t.statusApproved : t.statusPending}
                      </span>
                    </div>

                    <div className="text-xs text-slate-600 font-medium">
                      {getMemberName(u.memberId)} • <span className="text-slate-400 font-normal italic">{getMemberRoleLabel(u.memberId)}</span>
                    </div>

                    {u.reason && (
                      <div className="text-xs text-slate-400 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{t.absenceReasonLabel} {u.reason}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {isAdmin ? (
                      <>
                        {!approved && (
                          <button
                            id={`approve-unavail-${u.id}`}
                            onClick={() => onApproveUnavailability(u.id, true)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                            title="Zatwierdź nieobecność"
                          >
                            <Check className="w-4 h-4" />
                            <span>{userRole === 'moderator' && (t.currentLanguage === 'pl' ? 'Zatwierdź' : u.approved ? 'Aprobado' : 'Approve')}</span>
                          </button>
                        )}
                        <button
                          id={`reject-unavail-${u.id}`}
                          onClick={() => onDeleteUnavailability(u.id)}
                          className="bg-red-50 text-red-600 hover:bg-red-100 p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
                          title="Usuń / Odrzuć zgłoszenie"
                        >
                          <X className="w-4 h-4" />
                          <span>{t.currentLanguage === 'pl' ? 'Odrzuć' : t.currentLanguage === 'es' ? 'Rechazar' : 'Reject'}</span>
                        </button>
                      </>
                    ) : (
                      <button
                        id={`cancel-my-unavail-${u.id}`}
                        onClick={() => onDeleteUnavailability(u.id)}
                        className="text-xs text-red-600 hover:underline hover:text-red-800 cursor-pointer"
                      >
                        {t.withdrawAbsenceRequest}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
