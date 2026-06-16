import React, { useState } from 'react';
import { DutyAssignment, Member, AppLanguage } from '../types';
import { Calendar, Check, Copy, Download, Share2, ShieldCheck, HelpCircle, CalendarDays, ExternalLink } from 'lucide-react';

interface CalendarSyncProps {
  assignments: DutyAssignment[];
  members: Member[];
  currentMemberId: string | null;
  t: any;
  currentLanguage: AppLanguage;
}

export const CalendarSync: React.FC<CalendarSyncProps> = ({
  assignments,
  members,
  currentMemberId,
  t,
  currentLanguage,
}) => {
  const [googleConnected, setGoogleConnected] = useState(true);
  const [copied, setCopied] = useState(false);

  // Filter assignments for the active member (if not viewing as generic or moderator)
  const myAssignments = currentMemberId
    ? assignments.filter((a) => a.memberId === currentMemberId)
    : assignments;

  const getMemberName = (id: string | null) => {
    if (!id) return "";
    const m = members.find((x) => x.id === id);
    return m ? m.name : "";
  };

  // Helper to generate an .ics format string and download it
  const handleExportIcs = () => {
    // Collect all scheduled assignments with a valid member
    const scheduled = assignments.filter((a) => a.memberId !== null);
    if (scheduled.length === 0) {
      alert(t.alertNoDuties);
      return;
    }

    let icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Służba Liturgiczna//Liturgical Sunday Schedule//PL',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
    ];

    scheduled.forEach((a) => {
      // Parse dates and times
      // e.g. a.date === "2026-06-14", a.massTime === "10:00" -> START: 20260614T100000Z
      const ymd = a.date.replace(/-/g, '');
      const timeClean = a.massTime.replace(/:/g, '');
      const startDateTime = `${ymd}T${timeClean}00`;
      
      // Assume mass takes 1 hour
      const hourVal = parseInt(a.massTime.split(':')[0], 10);
      const minVal = a.massTime.split(':')[1];
      const endHour = String(hourVal + 1).padStart(2, '0');
      const endDateTime = `${ymd}T${endHour}${minVal}00`;

      const roleText = a.role === 'lector' ? t.lector : t.communionMinister;
      const assignedName = getMemberName(a.memberId);

      icsContent.push(
        'BEGIN:VEVENT',
        `UID:duty-${a.id}@liturgicalschedule.parafia`,
        `DTSTART;TZID=Europe/Warsaw:${startDateTime}`,
        `DTEND;TZID=Europe/Warsaw:${endDateTime}`,
        `SUMMARY:${t.icsEventSummary.replace('{role}', roleText)}`,
        `DESCRIPTION:${t.icsEventDesc.replace('{time}', a.massTime).replace('{name}', assignedName).replace(/\\n/g, '\\n')}`,
        `LOCATION:${t.icsEventLocation}`,
        'STATUS:CONFIRMED',
        'END:VEVENT'
      );
    });

    icsContent.push('END:VCALENDAR');

    const blob = new Blob([icsContent.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `liturgia-grafik-dyzurow.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Helper to generate a Google Calendar template link for a single assignment
  const getGoogleCalendarUrl = (a: DutyAssignment) => {
    // Format: YYYYMMDDTHHMMSS/YYYYMMDDTHHMMSS
    const ymd = a.date.replace(/-/g, '');
    const timeClean = a.massTime.replace(/:/g, '');
    const startPattern = `${ymd}T${timeClean}00`;
    
    // Assume 1 hour
    const hourVal = parseInt(a.massTime.split(':')[0], 10);
    const minVal = a.massTime.split(':')[1];
    const endHour = String(hourVal + 1).padStart(2, '0');
    const endPattern = `${ymd}T${endHour}${minVal}00`;

    const title = encodeURIComponent(t.icsEventSummary.replace('{role}', a.role === 'lector' ? t.lector : t.communionMinister));
    const details = encodeURIComponent(t.icsEventDesc.replace('{time}', a.massTime).replace('{name}', getMemberName(a.memberId)).replace(/\\n/g, '\n'));
    const location = encodeURIComponent(t.icsEventLocation);

    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startPattern}/${endPattern}&details=${details}&location=${location}&sf=true&output=xml`;
  };

  const simulatedShareUrl = `https://calendar.liturgia.pl/feeds/ical/token_a78bc9d2b2341c.ics`;

  const copyIcalLink = () => {
    navigator.clipboard.writeText(simulatedShareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
      {/* Sync Status Panel */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center">
            <Calendar className="w-4 h-4 text-slate-600" />
          </div>
          <h3 className="font-semibold text-slate-800 text-base">{t.gcalSyncStatus}</h3>
        </div>

        {googleConnected ? (
          <div className="bg-emerald-50 border border-emerald-200/80 text-emerald-900 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <div className="font-bold text-xs uppercase tracking-wider text-emerald-800">{t.gcalUserSynced}</div>
                <div className="text-xs text-emerald-700/80 mt-0.5">{t.gcalConnectedAs}: <strong>andrzejjuszczec@gmail.com</strong></div>
              </div>
            </div>

            <div className="text-[11px] text-emerald-700 leading-normal border-t border-emerald-200/60 pt-2.5">
              {t.gcalConnectionInfo}
            </div>

            <button
              id="gcal-disconnect-btn"
              onClick={() => setGoogleConnected(false)}
              className="w-full mt-1 bg-white hover:bg-slate-50 border border-emerald-300/40 text-emerald-800 text-xs font-semibold py-1.5 rounded-lg transition-transform cursor-pointer"
            >
              {t.gcalDisconnect}
            </button>
          </div>
        ) : (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center space-y-3 py-6">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 max-w-[220px] mx-auto animate-pulse">
                {t.gcalPromptText}
              </p>
            </div>
            <button
              id="gcal-connect-btn"
              onClick={() => {
                setGoogleConnected(true);
                alert(t.alertGCalActivated);
              }}
              className="bg-amber-600 hover:bg-amber-700 text-white font-medium text-xs px-4 py-2 rounded-lg shadow-sm transition-all inline-block w-full cursor-pointer"
            >
              {currentLanguage === 'pl' ? 'Zaloguj przez Google & Synchronizuj' : currentLanguage === 'es' ? 'Iniciar Sesión en Google & Sincronizar' : 'Google Sign-In & Sync'}
            </button>
          </div>
        )}

        {/* Global Manual ICS Export */}
        <div className="pt-2 border-t border-slate-100">
          <button
            id="gcal-export-ics-btn"
            onClick={handleExportIcs}
            className="w-full bg-slate-800 hover:bg-slate-900 text-white font-medium text-xs py-2 rounded-lg flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {t.btnExportIcs}
          </button>
        </div>
      </div>

      {/* Subscription Link & Subscription Setup Instructions */}
      <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm space-y-5">
        <div>
          <h3 className="font-semibold text-slate-800 text-sm mb-1">{t.gcalTitle}</h3>
          <p className="text-xs text-slate-500 leading-normal">
            {t.gcalInstructionMain}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2 border border-slate-100 p-3.5 rounded-xl bg-slate-50/20">
            <h4 className="font-bold text-slate-700 text-xs flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
              <CalendarDays className="w-3.5 h-3.5 text-amber-500" />
              {currentLanguage === 'pl' ? 'Metoda 1: iCal URL (Rekomendowana)' : currentLanguage === 'es' ? 'Método 1: iCal URL (Recomendado)' : 'Method 1: iCal URL (Recommended)'}
            </h4>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              {t.gcalInstruction1} {t.gcalInstruction2}
            </p>

            <div className="mt-4 pt-2 border-t border-slate-100/60 space-y-2">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.gcalLinkTitle}</label>
              <div className="flex bg-slate-100 border border-slate-200 rounded-lg p-1 items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={simulatedShareUrl}
                  className="bg-transparent text-slate-600 outline-none text-xs flex-1 font-mono pl-1 px-1 py-1 truncate"
                />
                <button
                  id="ical-copy-btn"
                  onClick={copyIcalLink}
                  className="bg-white border border-slate-200 text-slate-700 hover:text-slate-900 p-1.5 rounded shadow-sm transition-all cursor-pointer"
                  title="Skopiuj"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              {copied && <span className="text-[10px] text-emerald-600 font-semibold block">{t.linkCopied}</span>}
            </div>
          </div>

          <div className="space-y-3 border border-slate-100 p-3.5 rounded-xl bg-slate-50/20 flex flex-col justify-between">
            <div className="space-y-2">
              <h4 className="font-bold text-slate-700 text-xs flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                <ExternalLink className="w-3.5 h-3.5 text-sky-500" />
                {currentLanguage === 'pl' ? 'Metoda 2: Bezpośrednie Linki' : currentLanguage === 'es' ? 'Método 2: Enlaces Directos' : 'Method 2: Direct Links'}
              </h4>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {currentLanguage === 'pl' ? 'Jeśli potrzebujesz dodać pojedynczy, konkretny dyżur do swojego kalendarza – przejdź do Głównego Terminarza i użyj skrótu.' : currentLanguage === 'es' ? 'Si necesita agregar un turno único a su calendario, vaya al Panel principal y use el acceso directo.' : 'If you need to add a single, specific duty to your calendar – go to the Main Schedule and use the shortcut.'}
              </p>
            </div>

            <div className="bg-sky-50 border border-sky-100 rounded-lg p-2.5 text-sky-900 flex gap-2">
              <HelpCircle className="w-4 h-4 shrink-0 mt-0.5 text-sky-600" />
              <p className="text-[10px] leading-normal font-medium">
                {t.syncAdvantageText}
              </p>
            </div>
          </div>
        </div>

        {/* Display single add buttons for active users */}
        {currentMemberId && myAssignments.length > 0 && (
          <div className="pt-2 border-t border-slate-100">
            <h4 className="font-bold text-slate-800 text-xs mb-2">{t.singleDutiesHeader}</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {myAssignments.map((a) => (
                <a
                  key={a.id}
                  id={`sync-single-gcal-${a.id}`}
                  href={getGoogleCalendarUrl(a)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white border hover:border-amber-500/50 p-2.5 rounded-lg text-xs flex items-center justify-between group transition-colors shadow-sm cursor-pointer"
                >
                  <div>
                    <span className="font-bold text-slate-800">{a.date}</span>
                    <span className="ml-2 font-mono text-[11px] bg-slate-100 text-slate-600 py-0.5 px-1.5 rounded">{a.massTime}</span>
                    <span className="block text-[11px] text-slate-500 mt-0.5">{t.syncSingleDutyLabel.replace('{role}', a.role === 'lector' ? t.lector : t.communionMinister)}</span>
                  </div>

                  <span className="text-[10px] text-amber-600 group-hover:underline flex items-center gap-1 font-semibold">
                    {t.addToGCalSingular}
                    <ExternalLink className="w-3 h-3" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
