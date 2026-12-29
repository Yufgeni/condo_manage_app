import React, { useState } from 'react';
import { CalendarDays, Car, Plus, Trash2, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppScaffold } from '../../components/common/AppScaffold';
import { UI } from '../../components/common/uiTokens';
import {
  formatDateDDMMYYYY,
  getPastVisitors,
  getTodayVisitors,
  matchesResidentRecord,
} from '../../utils/condominioLogic';

export function VisitorsScreen() {
  const { currentUser, visitors, removeVisitor, navigate, showToast } = useApp();
  const [activeTab, setActiveTab] = useState<'today' | 'past'>('today');

  const myVisitors = currentUser
    ? visitors.filter((v) => matchesResidentRecord(v, currentUser))
    : [];
  const todayVisitors = getTodayVisitors(myVisitors);
  const pastVisitors = getPastVisitors(myVisitors);
  const list = activeTab === 'today' ? todayVisitors : pastVisitors;

  return (
    <AppScaffold
      title="Mis Visitantes"
      showBack
      fab={
        activeTab === 'today' ? (
          <button
            type="button"
            onClick={() => navigate('/add-visitor')}
            aria-label="Registrar visitante"
            className={UI.fab}
          >
            <Plus className="w-4 h-4" />
            <span>Registrar visitante</span>
          </button>
        ) : undefined
      }
    >
      <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-5 pb-24">
        <div role="tablist" aria-label="Filtro de visitas" className={UI.tabGroup}>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'today'}
            onClick={() => setActiveTab('today')}
            className={activeTab === 'today' ? UI.tabActive : UI.tabInactive}
          >
            <span>Hoy</span>
            <span className="font-mono tabular-nums text-xs text-[#55605B]">
              ({todayVisitors.length})
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'past'}
            onClick={() => setActiveTab('past')}
            className={activeTab === 'past' ? UI.tabActive : UI.tabInactive}
          >
            <span>Visitas Pasadas</span>
            <span className="font-mono tabular-nums text-xs text-[#55605B]">
              ({pastVisitors.length})
            </span>
          </button>
        </div>

        {list.length === 0 ? (
          <div className={`${UI.card} p-12 text-center space-y-2`}>
            <div className={`${UI.iconBoxMuted} mx-auto`}>
              <User className="w-5 h-5" />
            </div>
            <p className="text-sm font-medium text-[#141917]">
              {activeTab === 'today'
                ? 'No hay visitas registradas hoy'
                : 'No hay visitas pasadas'}
            </p>
            {activeTab === 'today' && (
              <p className={UI.helper}>
                Usa el botón inferior para registrar una nueva visita autorizada.
              </p>
            )}
          </div>
        ) : (
          <div className={`${UI.card} divide-y divide-[#ECEFEB] overflow-hidden`}>
            {list.map((visitor) => (
              <div
                key={visitor.id}
                className="px-4 sm:px-5 py-4 flex items-center gap-4"
              >
                <div className={UI.iconBox}>
                  <User className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <p className="font-semibold text-[#141917] text-sm sm:text-base truncate">
                    {visitor.name}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#55605B]">
                    <span className="inline-flex items-center gap-1">
                      <Car className="w-3.5 h-3.5 text-[#84908A] shrink-0" />
                      <span>
                        Vehículo: {visitor.carBrand} {visitor.carModel}
                        {visitor.carColor ? ` - ${visitor.carColor}` : ''}
                      </span>
                    </span>
                    <span aria-hidden="true" className="text-[#C8D0CB]">·</span>
                    <span>
                      Placas:{' '}
                      <span className="font-mono tabular-nums font-medium text-[#141917]">
                        {visitor.carPlates}
                      </span>
                    </span>
                    <span aria-hidden="true" className="text-[#C8D0CB]">·</span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <CalendarDays className="w-3.5 h-3.5 text-[#84908A] shrink-0" />
                      Fecha: {formatDateDDMMYYYY(visitor.entryAt)}
                    </span>
                  </div>
                </div>
                {activeTab === 'today' && (
                  <button
                    type="button"
                    onClick={() => {
                      removeVisitor(visitor.id);
                      showToast('Visita eliminada', 'info');
                    }}
                    aria-label={`Eliminar visita de ${visitor.name}`}
                    className="p-2.5 rounded-lg text-[#B91C1C] hover:bg-[#FDF2F2] transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppScaffold>
  );
}
