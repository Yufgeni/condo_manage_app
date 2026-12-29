import React, { useState } from 'react';
import { Car, CheckCircle2, Clock, Home, LogOut, UserCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { VisitorModel } from '../../types/models';
import { AppScaffold } from '../../components/common/AppScaffold';
import { UI } from '../../components/common/uiTokens';
import { formatDateTime, getActiveVisitors } from '../../utils/condominioLogic';

export function ActiveVisitorsScreen() {
  const { visitors, residents, markVisitorExit, showToast } = useApp();
  const [confirmVisitor, setConfirmVisitor] = useState<VisitorModel | null>(null);

  const activeVisitors = getActiveVisitors(visitors);

  const getUnitDisplay = (visitor: VisitorModel) => {
    if (visitor.unitNumber) return visitor.unitNumber;
    const resident = residents.find(
      (r) => r.id === visitor.residentId || r.userId === visitor.residentId
    );
    return resident?.unitNumber ?? 'Sin unidad';
  };

  const handleConfirmExit = () => {
    if (!confirmVisitor) return;
    markVisitorExit(confirmVisitor.id);
    showToast(`Salida registrada para ${confirmVisitor.name}`, 'success');
    setConfirmVisitor(null);
  };

  return (
    <AppScaffold title="Visitas en el Condominio" showBack>
      <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-5">
        <div className={`${UI.card} px-5 py-4 flex items-center justify-between gap-3`}>
          <div className="flex items-center gap-3">
            <div className={UI.iconBox}>
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#141917]">
                Visitas activas actualmente
              </p>
              <p className={UI.helper}>Control de permanencia en caseta</p>
            </div>
          </div>
          <span className="font-mono tabular-nums text-xl font-semibold text-[#1B4332]">
            {activeVisitors.length}
          </span>
        </div>

        {activeVisitors.length === 0 ? (
          <div className={`${UI.card} p-12 text-center space-y-2`}>
            <div className={`${UI.iconBox} mx-auto`}>
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <p className="font-semibold text-[#141917]">No hay visitas activas</p>
            <p className="text-sm text-[#55605B]">
              Todas las visitas registradas ya han marcado su salida.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {activeVisitors.map((visitor) => (
              <div key={visitor.id} className={`${UI.card} p-5 space-y-3.5`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-[#141917] text-base truncate">
                      {visitor.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-[#55605B]">
                      <span className="inline-flex items-center gap-1">
                        <Home className="w-3.5 h-3.5 text-[#1B4332]" />
                        Unidad:{' '}
                        <strong className="font-mono text-[#141917]">
                          {getUnitDisplay(visitor)}
                        </strong>
                      </span>
                      <span aria-hidden="true" className="text-[#C8D0CB]">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#84908A]" />
                        Entrada:{' '}
                        <span className="font-mono tabular-nums">
                          {formatDateTime(visitor.entryAt)}
                        </span>
                      </span>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#15803D] shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Dentro</span>
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#2C3531] border-t border-[#ECEFEB] pt-3">
                  <span className="inline-flex items-center gap-2">
                    <Car className="w-4 h-4 text-[#84908A] shrink-0" />
                    <span>
                      {visitor.carBrand} {visitor.carModel !== 'N/A' ? visitor.carModel : ''}
                      {visitor.carColor !== 'N/A' ? ` · ${visitor.carColor}` : ''}
                    </span>
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-[#141917] bg-[#F3F5F3] border border-[#E5E7E4] px-2.5 py-0.5 rounded-md">
                    {visitor.carPlates}
                  </span>
                </div>

                {visitor.comments && (
                  <p className="text-xs text-[#55605B] italic">"{visitor.comments}"</p>
                )}

                <button
                  type="button"
                  onClick={() => setConfirmVisitor(visitor)}
                  className={`${UI.btnDanger} w-full uppercase tracking-wide text-xs font-semibold`}
                >
                  <LogOut className="w-4 h-4" />
                  <span>REGISTRAR SALIDA</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {confirmVisitor && (
        <div
          className={UI.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-exit-title"
        >
          <div className={`${UI.modalCard} max-w-sm p-6 space-y-4`}>
            <h2
              id="confirm-exit-title"
              className="font-display text-lg font-semibold text-[#141917]"
            >
              Confirmar salida
            </h2>
            <p className="text-sm text-[#55605B]">
              ¿Deseas registrar la salida de{' '}
              <strong className="text-[#141917]">{confirmVisitor.name}</strong> en este momento?
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmVisitor(null)}
                className={UI.btnSecondary}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmExit}
                className={UI.btnDanger}
              >
                Confirmar salida
              </button>
            </div>
          </div>
        </div>
      )}
    </AppScaffold>
  );
}
