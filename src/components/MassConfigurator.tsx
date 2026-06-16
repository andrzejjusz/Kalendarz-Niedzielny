import React, { useState } from 'react';
import { MassConfig } from '../types';
import { Settings, Plus, Trash2, Users, Flame, Info } from 'lucide-react';

interface MassConfiguratorProps {
  massConfigs: MassConfig[];
  onAddMassConfig: (time: string, requiredLectors: number, requiredCommunionMinisters: number) => void;
  onUpdateMassConfig: (id: string, field: 'requiredLectors' | 'requiredCommunionMinisters', value: number) => void;
  onDeleteMassConfig: (id: string) => void;
  t: any;
}

export const MassConfigurator: React.FC<MassConfiguratorProps> = ({
  massConfigs,
  onAddMassConfig,
  onUpdateMassConfig,
  onDeleteMassConfig,
  t,
}) => {
  const [newTime, setNewTime] = useState('');
  const [newRequiredLectors, setNewRequiredLectors] = useState(1);
  const [newRequiredMinisters, setNewRequiredMinisters] = useState(1);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTime.trim() || !/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(newTime)) {
      alert(t.alertSelectCorrectTime || "Proszę podać poprawną godzinę w formacie HH:MM (np. 12:00)");
      return;
    }

    // Check if Mass time already exists
    if (massConfigs.some((mc) => mc.time === newTime)) {
      alert(t.alertTimeExists || "Ta godzina mszy już istnieje.");
      return;
    }

    onAddMassConfig(newTime.trim(), newRequiredLectors, newRequiredMinisters);
    setNewTime('');
    setNewRequiredLectors(1);
    setNewRequiredMinisters(1);
  };

  const getLang = () => t.currentLanguage || 'pl';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
      {/* Form / Guidance Info */}
      <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center">
            <Settings className="w-4 h-4 text-slate-600" />
          </div>
          <h3 className="font-semibold text-slate-800 text-base">{t.massConfigTitle}</h3>
        </div>

        <p className="text-xs text-slate-500 leading-relaxed">
          {t.massConfigDesc}
        </p>

        <form onSubmit={handleAdd} className="space-y-4 pt-2 border-t border-slate-100">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              {t.hourLabel}
            </label>
            <input
              type="text"
              id="mass-time-input"
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              placeholder="e.g. 19:15"
              className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 font-mono focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                {t.lectors}
              </label>
              <input
                type="number"
                id="needed-lectors-input"
                min="0"
                max="5"
                value={newRequiredLectors}
                onChange={(e) => setNewRequiredLectors(parseInt(e.target.value, 10) || 0)}
                className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 text-center"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                {t.communionMinisters}
              </label>
              <input
                type="number"
                id="needed-ministers-input"
                min="0"
                max="5"
                value={newRequiredMinisters}
                onChange={(e) => setNewRequiredMinisters(parseInt(e.target.value, 10) || 0)}
                className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 text-center"
              />
            </div>
          </div>

          <button
            type="submit"
            id="add-mass-submit"
            className="w-full bg-slate-800 hover:bg-slate-900 text-white font-medium text-sm py-2 rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {t.addMassTime}
          </button>
        </form>

        <div className="bg-amber-50 border border-amber-200/50 rounded-lg p-3 text-amber-900 flex gap-2.5">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <p className="text-[11px] leading-normal">
            {getLang() === 'pl'
              ? 'Automatyczne przypisywanie przydzieli dokładnie tylu chętnych, ilu określono w zapotrzebowaniu. Jeśli brakuje dostępnych osób, sloty pozostaną nieobsadzone i moderator będzie musiał dobrać je ręcznie.'
              : getLang() === 'es'
              ? 'La asignación automática asignará exactamente la cantidad de voluntarios especificada en la demanda. Si no hay suficientes personas disponibles, los turnos permanecerán vacíos y el moderador tendrá que asignarlos manualmente.'
              : 'Auto-assignment will assign exactly as many volunteers as specified in the demand. If there are not enough available people, slots will remain unassigned and the moderator will have to assign them manually.'}
          </p>
        </div>
      </div>

      {/* Grid of Mass Configurations */}
      <div className="lg:col-span-2 bg-slate-50/50 border border-slate-200/40 rounded-xl p-5 shadow-sm">
        <h4 className="font-semibold text-slate-800 text-sm mb-4">{t.definedMassTimesTitle || "Zdefiniowane msze niedzielne"}</h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {massConfigs.map((mc) => (
            <div
              key={mc.id}
              className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm relative overflow-hidden group hover:shadow transition-all"
            >
              {/* Gold visual bar top */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500" />

              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-lg font-bold text-slate-800 bg-slate-100 py-0.5 px-2 rounded">
                  {mc.time}
                </span>

                <button
                  id={`delete-mass-${mc.id}`}
                  onClick={() => {
                    if (window.confirm(t.confirmMassDelete)) {
                      onDeleteMassConfig(mc.id);
                    }
                  }}
                  className="text-slate-400 hover:text-red-500 p-1.5 rounded-md hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2.5">
                {/* Lectors count adjustable */}
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-slate-600 font-medium flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-amber-500" />
                    {t.lectors}
                  </span>
                  <div className="flex items-center gap-1 border border-slate-200 rounded-lg bg-slate-50 p-0.5">
                    <button
                      id={`dec-lectors-${mc.id}`}
                      onClick={() => onUpdateMassConfig(mc.id, 'requiredLectors', Math.max(0, mc.requiredLectors - 1))}
                      className="w-5 h-5 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-200 rounded"
                    >
                      -
                    </button>
                    <span className="w-6 text-center font-bold text-slate-800 font-mono text-xs">{mc.requiredLectors}</span>
                    <button
                      id={`inc-lectors-${mc.id}`}
                      onClick={() => onUpdateMassConfig(mc.id, 'requiredLectors', Math.min(5, mc.requiredLectors + 1))}
                      className="w-5 h-5 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-200 rounded"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Communion Ministers count adjustable */}
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-slate-600 font-medium flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-sky-500" />
                    {t.communionMinisters}
                  </span>
                  <div className="flex items-center gap-1 border border-slate-200 rounded-lg bg-slate-50 p-0.5">
                    <button
                      id={`dec-ministers-${mc.id}`}
                      onClick={() => onUpdateMassConfig(mc.id, 'requiredCommunionMinisters', Math.max(0, mc.requiredCommunionMinisters - 1))}
                      className="w-5 h-5 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-200 rounded"
                    >
                      -
                    </button>
                    <span className="w-6 text-center font-bold text-slate-800 font-mono text-xs">{mc.requiredCommunionMinisters}</span>
                    <button
                      id={`inc-ministers-${mc.id}`}
                      onClick={() => onUpdateMassConfig(mc.id, 'requiredCommunionMinisters', Math.min(5, mc.requiredCommunionMinisters + 1))}
                      className="w-5 h-5 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-200 rounded"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
