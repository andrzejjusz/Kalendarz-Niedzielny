import React, { useState } from 'react';
import { Member, MassConfig, RoleType } from '../types';
import { UserPlus, Trash2, Mail, Phone, Clock, ShieldCheck, CheckCircle2, AlertTriangle, Users } from 'lucide-react';

interface MemberManagerProps {
  members: Member[];
  massConfigs: MassConfig[];
  onAddMember: (member: Omit<Member, 'id'>) => void;
  onToggleMemberActive: (id: string) => void;
  onDeleteMember: (id: string) => void;
  t: any;
}

export const MemberManager: React.FC<MemberManagerProps> = ({
  members,
  massConfigs,
  onAddMember,
  onToggleMemberActive,
  onDeleteMember,
  t,
}) => {
  const [name, setName] = useState('');
  const [role, setRole] = useState<RoleType>('lector');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedPrefs, setSelectedPrefs] = useState<string[]>([]);
  const [filterRole, setFilterRole] = useState<'all' | RoleType>('all');
  const [successMsg, setSuccessMsg] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onAddMember({
      name: name.trim(),
      role,
      email: email.trim() || `${name.toLowerCase().replace(/\s+/g, '.')}@parafia.pl`,
      phone: phone.trim() || "+48 500 000 000",
      preferredMassTimes: selectedPrefs,
      active: true,
    });

    setName('');
    setEmail('');
    setPhone('');
    setSelectedPrefs([]);
    setSuccessMsg(true);
    setTimeout(() => setSuccessMsg(false), 3000);
  };

  const togglePref = (time: string) => {
    setSelectedPrefs((prev) =>
      prev.includes(time) ? prev.filter((t) => t !== time) : [...prev, time]
    );
  };

  const filteredMembers = members.filter((m) =>
    filterRole === 'all' ? true : m.role === filterRole
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
      {/* Add New Member Form */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
          <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center">
            <UserPlus className="w-4 h-4 text-amber-600" />
          </div>
          <h3 className="font-semibold text-slate-800 text-base">{t.addNewMember}</h3>
        </div>

        {successMsg && (
          <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2 rounded-lg text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{t.memberAdded}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              {t.fullName}
            </label>
            <input
              type="text"
              id="member-name-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Adam Nowak"
              className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              {t.liturgyRole || "Rola liturgiczna"}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                id="role-btn-lector"
                onClick={() => setRole('lector')}
                className={`py-2 px-3 border rounded-lg text-xs font-medium text-center transition-all ${
                  role === 'lector'
                    ? 'border-amber-600 bg-amber-50/60 text-amber-900 shadow-sm'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {t.lector}
              </button>
              <button
                type="button"
                id="role-btn-minister"
                onClick={() => setRole('communion_minister')}
                className={`py-2 px-3 border rounded-lg text-xs font-medium text-center transition-all ${
                  role === 'communion_minister'
                    ? 'border-amber-600 bg-amber-50/60 text-amber-900 shadow-sm'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {t.communionMinister}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                {t.emailAddr}
              </label>
              <input
                type="email"
                id="member-email-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="adam@parafia.pl"
                className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                {t.phoneNumber}
              </label>
              <input
                type="text"
                id="member-phone-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+48 600 000 000"
                className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              {t.prefMassTimes}
            </label>
            <p className="text-[10px] text-slate-400 mb-2">{t.prefTimesDesc}</p>
            <div className="flex flex-wrap gap-1.5">
              {massConfigs.map((mc) => (
                <button
                  type="button"
                  key={mc.id}
                  id={`pref-time-${mc.time}`}
                  onClick={() => togglePref(mc.time)}
                  className={`px-2.5 py-1 text-xs rounded-md border font-medium transition-all ${
                    selectedPrefs.includes(mc.time)
                      ? 'bg-slate-800 text-white border-slate-800 shadow-sm'
                      : 'bg-white text-slate-600 hover:bg-slate-50 border-slate-200'
                  }`}
                >
                  {mc.time}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            id="add-member-submit"
            className="w-full mt-4 bg-amber-600 hover:bg-amber-700 text-white font-medium text-sm py-2 rounded-lg shadow-sm hover:shadow transition-all flex items-center justify-center gap-2"
          >
            <UserPlus className="w-4 h-4" />
            {t.btnAdd}
          </button>
        </form>
      </div>

      {/* Directory List */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm lg:col-span-2">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-3 mb-4 gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center">
              <Users className="w-4 h-4 text-slate-600" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800 text-base">{t.memberDirectory}</h3>
              <p className="text-xs text-slate-400">Total: {filteredMembers.length} {t.activeRole.toLowerCase()}</p>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200/40 text-xs text-slate-700">
            <button
              onClick={() => setFilterRole('all')}
              className={`px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer ${
                filterRole === 'all'
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.filterAll || "Wszyscy"}
            </button>
            <button
              onClick={() => setFilterRole('lector')}
              className={`px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer ${
                filterRole === 'lector'
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.lectors}
            </button>
            <button
              onClick={() => setFilterRole('communion_minister')}
              className={`px-2.5 py-1 rounded-md font-medium transition-all cursor-pointer ${
                filterRole === 'communion_minister'
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.communionMinisters}
            </button>
          </div>
        </div>

        {filteredMembers.length === 0 ? (
          <div className="py-12 text-center text-slate-400 border border-dashed border-slate-200 rounded-xl">
            <Users className="w-8 h-8 mx-auto text-slate-300 mb-2" />
            <p className="text-sm">{t.noMembersYet}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-semibold text-slate-400 uppercase tracking-widest bg-slate-50/50">
                  <th className="py-3 px-4">{t.tableHeaderPerson || "Osoba"}</th>
                  <th className="py-3 px-4">{t.tableHeaderRoleContact || "Rola / Kontakt"}</th>
                  <th className="py-3 px-4">{t.tableHeaderPrefs || "Preferencje"}</th>
                  <th className="py-3 px-4 text-center">{t.tableHeaderStatus || "Status"}</th>
                  <th className="py-3 px-4 text-right">{t.tableHeaderActions || "Akcje"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredMembers.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/40 transition-colors">
                    <td className="py-3 px-4 font-medium text-slate-800">
                      <div>{m.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono tracking-tighter">ID: {m.id}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500">
                      <div className="font-semibold text-slate-700 capitalize flex items-center gap-1">
                        <span className={`w-1.5 h-1.5 rounded-full ${m.role === 'lector' ? 'bg-amber-500' : 'bg-sky-500'}`} />
                        {m.role === 'lector' ? t.lector : t.communionMinister}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5 text-[11px]">
                        <Mail className="w-3 h-3 text-slate-300" />
                        <span>{m.email}</span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5 text-[11px]">
                        <Phone className="w-3 h-3 text-slate-300" />
                        <span>{m.phone}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {m.preferredMassTimes.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {m.preferredMassTimes.map((t) => (
                            <span
                              key={t}
                              className="bg-slate-100 border border-slate-200/40 text-slate-700 px-1.5 py-0.5 rounded text-[10px] font-mono flex items-center gap-0.5"
                            >
                              <Clock className="w-2.5 h-2.5 text-slate-400" />
                              {t}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-300 font-medium italic text-[11px]">- none -</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        id={`toggle-status-${m.id}`}
                        onClick={() => onToggleMemberActive(m.id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer border select-none transition-all ${
                          m.active
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200/50'
                            : 'bg-red-50 text-red-800 border-red-200/50'
                        }`}
                      >
                        {m.active ? (
                          <>
                            <ShieldCheck className="w-3 h-3 text-emerald-600" />
                            <span>{t.statusActive || "Aktywny"}</span>
                          </>
                        ) : (
                          <>
                            <AlertTriangle className="w-3 h-3 text-red-600" />
                            <span>{t.statusSuspended || "Zawieszony"}</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        id={`delete-member-${m.id}`}
                        onClick={() => {
                          if (window.confirm(t.confirmDeleteMember.replace('{name}', m.name))) {
                            onDeleteMember(m.id);
                          }
                        }}
                        className="text-slate-400 hover:text-red-600 p-1 rounded-md hover:bg-red-50 transition-all inline-block cursor-pointer"
                        title={t.btnDelete}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
