import React, { useState } from 'react';
import { Member, DutyAssignment, MockNotification } from '../types';
import { Mail, Phone, Send, ReceiptText, ShieldCheck, Clock, FileText, Smartphone } from 'lucide-react';

interface NotificationCenterProps {
  members: Member[];
  assignments: DutyAssignment[];
  notifications: MockNotification[];
  onTriggerReminders: (type: 'sms' | 'email' | 'schedule') => void;
  t: any;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  members,
  assignments,
  notifications,
  onTriggerReminders,
  t,
}) => {
  const [activeTab, setActiveTab] = useState<'preview' | 'logs'>('preview');
  const [msgType, setMsgType] = useState<'sms' | 'email'>('email');

  // Trigger simulated actions
  const handleBulkReminders = () => {
    onTriggerReminders(msgType);
  };

  const handleSendFullSchedule = () => {
    onTriggerReminders('schedule');
  };

  // Get active assignments count for upcoming Sunday
  const upcomingAssignments = assignments.filter((a) => a.memberId !== null);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
      {/* Control & Dispatch Console */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center">
            <Send className="w-4 h-4 text-slate-600" />
          </div>
          <h3 className="font-semibold text-slate-800 text-base">{t.notifTitle}</h3>
        </div>

        <p className="text-xs text-slate-500 leading-relaxed">
          {t.notifDesc}
        </p>

        <div className="space-y-3 pt-2.5 border-t border-slate-100">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">
            {t.notifChannelLabel}
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setMsgType('email')}
              className={`py-2 px-3 border rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                msgType === 'email'
                  ? 'border-amber-600 bg-amber-50/60 text-amber-900 font-semibold'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              {t.emailTemplate}
            </button>
            <button
              onClick={() => setMsgType('sms')}
              className={`py-2 px-3 border rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                msgType === 'sms'
                  ? 'border-amber-600 bg-amber-50/60 text-amber-900 font-semibold'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Phone className="w-3.5 h-3.5" />
              {t.smsTemplate}
            </button>
          </div>
        </div>

        <div className="space-y-2 pt-2">
          {upcomingAssignments.length === 0 ? (
            <div className="bg-amber-50 border border-amber-200/60 text-amber-900 p-3 rounded-lg text-xs leading-normal">
              <span dangerouslySetInnerHTML={{ __html: t.noAssignmentsNotifDesc }} />
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200/60 p-3 rounded-lg text-xs text-slate-600 space-y-1">
              <div>{t.assignmentsDetected.replace('{count}', String(upcomingAssignments.length))}</div>
              <div className="text-[10px] text-slate-400">{t.recipientMatchDesc}</div>
            </div>
          )}

          <button
            id="trigger-reminders-action"
            onClick={handleBulkReminders}
            disabled={upcomingAssignments.length === 0}
            className={`w-full font-semibold text-xs py-2.5 rounded-lg flex items-center justify-center gap-2 shadow-sm transition-all ${
              upcomingAssignments.length === 0
                ? 'bg-slate-100 text-slate-400 border border-slate-200/60 cursor-not-allowed'
                : 'bg-amber-600 hover:bg-amber-700 text-white cursor-pointer'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            {msgType === 'email' ? t.sendRemindersAction : t.bulkSmsActionLabel}
          </button>

          <button
            id="trigger-fullschedule-action"
            onClick={handleSendFullSchedule}
            className="w-full bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs py-2.5 rounded-lg flex items-center justify-center gap-2 shadow-sm transition-all"
          >
            <ReceiptText className="w-3.5 h-3.5" />
            {t.sendScheduleAction}
          </button>
        </div>
      </div>

      {/* Preview / Logs Dashboard Tabs */}
      <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex bg-slate-100 p-1 rounded-xl self-start text-xs border border-slate-200/30 font-medium mb-4 max-w-xs">
            <button
              onClick={() => setActiveTab('preview')}
              className={`flex-1 py-1.5 px-3 rounded-lg text-center transition-all flex items-center justify-center gap-1 ${
                activeTab === 'preview'
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              {t.messagePreview}
            </button>
            <button
              onClick={() => setActiveTab('logs')}
              className={`flex-1 py-1.5 px-3 rounded-lg text-center transition-all flex items-center justify-center gap-1 ${
                activeTab === 'logs'
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              {t.simulationLogs} ({notifications.length})
            </button>
          </div>

          {activeTab === 'preview' ? (
            <div className="space-y-4">
              {msgType === 'email' ? (
                /* Email Mock Container */
                <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                  <div className="bg-slate-100 border-b border-slate-200 px-4 py-2 text-xs font-mono text-slate-500 space-y-0.5">
                    <div><strong>{t.emailMockSender}</strong> kancelaria@parafia-liturgia.pl</div>
                    <div><strong>{t.emailMockRecipient}</strong> [Lektor/Szafarz]@liturgia.pl</div>
                    <div><strong>{t.emailMockSubject}</strong> {t.emailMockSubjectVal}</div>
                  </div>

                  <div className="p-5 bg-white text-slate-800 text-xs sm:text-sm space-y-4">
                    {/* Church Banner */}
                    <div className="text-center pb-4 border-b">
                      <h4 className="font-bold text-amber-700 tracking-wide uppercase text-xs">{t.emailMockTitle}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">{t.emailMockSub}</p>
                    </div>

                    <div className="space-y-2">
                      <p>{t.emailMockGreeting}</p>
                      <p>
                        {t.emailMockLead}
                      </p>
                    </div>

                    {/* Duty Bullet details */}
                    <div className="bg-amber-50/50 border border-amber-200/50 p-4 rounded-xl max-w-sm mx-auto space-y-1 text-xs">
                      <div>🗓️ <strong>{t.emailMockDate}</strong> {t.emailMockDateVal}</div>
                      <div>⏰ <strong>{t.emailMockHour}</strong> 10:00</div>
                      <div>⛪ <strong>{t.emailMockRole}</strong> {t.lector} / {t.communionMinister}</div>
                      <div className="text-slate-400 mt-2 text-[10px]">{t.emailMockLoc}</div>
                    </div>

                    <p className="text-[11px] text-slate-500 italic leading-normal">
                      {t.emailMockInstructions}
                    </p>

                    <div className="border-t pt-3 text-[10px] text-slate-400 text-center">
                      {t.emailMockFooter}
                    </div>
                  </div>
                </div>
              ) : (
                /* SMS Mock Bubble */
                <div className="max-w-xs mx-auto border-12 border-slate-800 rounded-3xl overflow-hidden shadow-xl aspect-[9/16] relative bg-slate-100 flex flex-col justify-between max-h-[360px]">
                  <div className="bg-slate-800 text-white px-4 py-1.5 flex justify-between text-[10px] items-center">
                    <span>9:41</span>
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>80%</span>
                  </div>

                  <div className="flex-1 p-3 flex flex-col justify-end space-y-3">
                    <div className="bg-slate-800 text-white px-2 py-0.5 rounded text-[8px] font-mono self-center uppercase tracking-wider opacity-60">
                      {t.smsMockDateHeader}
                    </div>

                    <div className="bg-slate-300 text-slate-800 p-2.5 rounded-2xl rounded-bl-none text-[10px] max-w-[85%] self-start leading-relaxed shadow-sm">
                      {t.smsMockBubbleText}
                    </div>
                  </div>

                  <div className="bg-white/80 p-2.5 border-t flex items-center justify-between gap-1">
                    <span className="text-[9px] text-slate-400">{t.smsMockPlaceholder}</span>
                    <Send className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Logs Terminal list */
            <div className="space-y-2 max-h-[290px] overflow-y-auto">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 bg-slate-50 p-2 rounded">
                <span>{t.logsHeaderRecip}</span>
                <span>{t.logsHeaderStatus}</span>
              </div>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className="bg-slate-50 border border-slate-100 text-xs p-2.5 rounded-lg flex items-start justify-between gap-4 font-mono hover:bg-slate-100/50 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-slate-700">
                      <span className={`w-1.5 h-1.5 rounded-full ${n.type === 'sms' ? 'bg-indigo-500' : 'bg-rose-500'}`} />
                      <span>{n.recipientName}</span>
                      <span className="text-[10px] text-slate-400 font-normal">({n.recipientContact})</span>
                    </div>
                    <div className="text-[11px] text-slate-500 line-clamp-1">{n.content}</div>
                    <div className="text-[9px] text-slate-300">{n.timestamp}</div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-full font-bold">
                      {n.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-slate-100 pt-3 text-[10px] text-slate-400 flex items-center justify-between">
          <span>{t.logsRetentionDesc}</span>
          <span>{t.notifEngineDesc}</span>
        </div>
      </div>
    </div>
  );
};
