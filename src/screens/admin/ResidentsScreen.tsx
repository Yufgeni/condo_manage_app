import React, { useState } from 'react';
import { ChevronRight, CreditCard, Info, Plus, User, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ResidentModel } from '../../types/models';
import { AppScaffold } from '../../components/common/AppScaffold';
import { UI } from '../../components/common/uiTokens';

export function ResidentsScreen() {
  const { currentUser, residents, navigate } = useApp();
  const [selectedResident, setSelectedResident] = useState<ResidentModel | null>(null);
  const [infoResident, setInfoResident] = useState<ResidentModel | null>(null);
  const isAdmin = currentUser?.role === 'admin';

  return (
    <AppScaffold
      title="Residentes"
      showBack
      fab={
        isAdmin ? (
          <button
            type="button"
            onClick={() => navigate('/add-resident')}
            aria-label="Agregar residente"
            className={UI.fab}
          >
            <Plus className="w-5 h-5" />
            <span>Agregar residente</span>
          </button>
        ) : undefined
      }
    >
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-3xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-[#55605B] tabular-nums">
            {residents.length} {residents.length === 1 ? 'unidad registrada' : 'unidades registradas'}
          </p>
        </div>

        <div className={`${UI.card} divide-y divide-[#E5E7E4]`}>
          {residents.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                if (isAdmin) {
                  setSelectedResident(r);
                } else {
                  setInfoResident(r);
                }
              }}
              className="w-full text-left px-5 py-4 hover:bg-[#FAFBF9] flex items-center gap-4 transition-colors cursor-pointer"
            >
              <div className={UI.iconBox}>
                <User className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display font-semibold text-sm sm:text-base text-[#141917] truncate">
                  {r.name}
                </p>
                <p className="text-xs sm:text-sm text-[#55605B] truncate mt-0.5">
                  Unidad <span className="font-mono text-[#141917]">{r.unitNumber}</span>
                  {r.email ? ` · ${r.email}` : ''}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-[#84908A] shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Options Dialog (Admin) */}
      {selectedResident && isAdmin && (
        <div
          className={UI.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-label={`Opciones para ${selectedResident.name}`}
        >
          <div className="fixed inset-0" onClick={() => setSelectedResident(null)} />
          <div className={`${UI.modalCard} relative z-10 max-w-md`}>
            <div className="px-6 py-4 border-b border-[#E5E7E4] flex items-center justify-between">
              <div>
                <p className="font-display font-semibold text-base text-[#141917]">
                  {selectedResident.name}
                </p>
                <p className="text-xs text-[#55605B] font-mono">
                  Unidad {selectedResident.unitNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedResident(null)}
                aria-label="Cerrar"
                className="w-8 h-8 rounded-lg text-[#55605B] hover:bg-[#EEF1EE] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 space-y-1">
              <button
                type="button"
                onClick={() => {
                  const targetId = selectedResident.id;
                  setSelectedResident(null);
                  navigate('/payment-history', { residentId: targetId });
                }}
                className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-left hover:bg-[#F3F5F3] text-[#141917] cursor-pointer"
              >
                <div className={UI.iconBox}>
                  <CreditCard className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium">Ver historial de pagos</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = selectedResident;
                  setSelectedResident(null);
                  setInfoResident(target);
                }}
                className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-left hover:bg-[#F3F5F3] text-[#141917] cursor-pointer"
              >
                <div className={UI.iconBoxMuted}>
                  <Info className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium">Ver información</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resident Info Dialog */}
      {infoResident && (
        <div
          className={UI.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="resident-info-title"
        >
          <div className={`${UI.modalCard} max-w-md p-6 space-y-5`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="resident-info-title" className="font-display text-lg font-semibold text-[#141917]">
                  {infoResident.name}
                </h2>
                <p className="text-xs text-[#55605B] font-mono mt-0.5">
                  Unidad {infoResident.unitNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInfoResident(null)}
                aria-label="Cerrar"
                className="w-8 h-8 rounded-lg text-[#55605B] hover:bg-[#EEF1EE] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-sm text-[#2C3531]">
              <div className="flex justify-between gap-4 py-1.5 border-b border-[#EEF1EE]">
                <span className="text-[#55605B]">Email</span>
                <span className="font-medium text-right truncate">
                  {infoResident.email || 'No registrado'}
                </span>
              </div>
              <div className="flex justify-between gap-4 py-1.5 border-b border-[#EEF1EE]">
                <span className="text-[#55605B]">Teléfono</span>
                <span className="font-mono tabular-nums font-medium">
                  {infoResident.phone || 'No registrado'}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#55605B]">Automóviles registrados</p>
              {infoResident.cars.length === 0 ? (
                <p className="text-sm text-[#55605B]">No hay automóviles registrados.</p>
              ) : (
                <div className="space-y-2">
                  {infoResident.cars.map((car, idx) => (
                    <div key={idx} className={`${UI.subSurface} p-3 text-sm space-y-0.5`}>
                      <p className="font-semibold text-[#141917]">
                        {car.brand} ({car.year})
                      </p>
                      <p className="text-xs text-[#55605B]">
                        Color: {car.color} · Placas:{' '}
                        <span className="font-mono text-[#141917] font-medium">{car.plates}</span>
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setInfoResident(null)}
                className={UI.btnSecondary}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </AppScaffold>
  );
}
