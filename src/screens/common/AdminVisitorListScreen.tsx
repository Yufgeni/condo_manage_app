import React from 'react';
import { CalendarDays, ChevronRight, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppScaffold } from '../../components/common/AppScaffold';
import { UI } from '../../components/common/uiTokens';

export function AdminVisitorListScreen() {
  const { residents, navigate } = useApp();

  return (
    <AppScaffold title="Ver Visitantes" showBack>
      <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto">
        <div className={`${UI.card} divide-y divide-[#ECEFEB] overflow-hidden`}>
          {residents.map((resident) => (
            <button
              key={resident.id}
              type="button"
              onClick={() =>
                navigate('/resident-visitor-calendar', { residentId: resident.id })
              }
              className="w-full text-left px-4 sm:px-5 py-4 flex items-center gap-4 hover:bg-[#F8FAF8] transition-colors cursor-pointer"
            >
              <div className={UI.iconBox}>
                <User className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-[#141917] text-sm sm:text-base truncate">
                  Residente: {resident.name}
                </p>
                <p className="text-xs text-[#55605B] mt-0.5 font-mono tabular-nums">
                  Unidad {resident.unitNumber} · ID: {resident.id}
                </p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-[#1B4332] shrink-0">
                <CalendarDays className="w-5 h-5" />
                <ChevronRight className="w-4 h-4 text-[#84908A]" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </AppScaffold>
  );
}
