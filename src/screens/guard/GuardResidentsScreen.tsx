import React, { useState } from 'react';
import { Car, ChevronDown, Hash, Phone } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppScaffold } from '../../components/common/AppScaffold';
import { UI } from '../../components/common/uiTokens';

export function GuardResidentsScreen() {
  const { residents } = useApp();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <AppScaffold title="Directorio de Residentes" showBack>
      <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto">
        {residents.length === 0 ? (
          <div className={`${UI.card} p-12 text-center text-sm text-[#55605B]`}>
            No hay residentes registrados
          </div>
        ) : (
          <div className={`${UI.card} divide-y divide-[#ECEFEB] overflow-hidden`}>
            {residents.map((resident) => {
              const isExpanded = expandedId === resident.id;
              return (
                <div key={resident.id}>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedId(isExpanded ? null : resident.id)}
                    className="w-full text-left px-4 sm:px-5 py-4 flex items-center gap-4 hover:bg-[#F8FAF8] transition-colors cursor-pointer"
                  >
                    <div className="min-w-[48px] h-11 px-2 rounded-lg bg-[#ECF3EF] text-[#1B4332] font-mono font-semibold text-xs flex items-center justify-center shrink-0">
                      {resident.unitNumber}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-[#141917] text-sm sm:text-base truncate">
                        {resident.name}
                      </p>
                      <p className="text-xs text-[#55605B] mt-0.5">
                        Unidad:{' '}
                        <span className="font-mono font-medium text-[#2C3531]">
                          {resident.unitNumber}
                        </span>
                      </p>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-[#84908A] transition-transform duration-150 shrink-0 ${
                        isExpanded ? 'rotate-180 text-[#1B4332]' : ''
                      }`}
                    />
                  </button>

                  {isExpanded && (
                    <div className="px-5 sm:px-6 pb-4 pt-3 bg-[#F8F9F7] border-t border-[#ECEFEB] space-y-2.5 text-sm text-[#2C3531]">
                      <div className="flex items-center gap-3">
                        <Phone className="w-4 h-4 text-[#84908A] shrink-0" />
                        <span>
                          <strong className="font-medium text-[#141917]">Teléfono:</strong>{' '}
                          <span className="font-mono tabular-nums">
                            {resident.phone || 'No registrado'}
                          </span>
                        </span>
                      </div>

                      {resident.cars.length > 0 ? (
                        resident.cars.map((car, idx) => (
                          <div key={idx} className="space-y-1.5 pt-1">
                            <div className="flex items-center gap-3">
                              <Car className="w-4 h-4 text-[#84908A] shrink-0" />
                              <span>
                                <strong className="font-medium text-[#141917]">Vehículo:</strong>{' '}
                                {car.brand} ({car.color})
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              <Hash className="w-4 h-4 text-[#84908A] shrink-0" />
                              <span>
                                <strong className="font-medium text-[#141917]">Placa:</strong>{' '}
                                <span className="font-mono tabular-nums font-semibold text-[#141917]">
                                  {car.plates}
                                </span>
                              </span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="flex items-center gap-3">
                          <Car className="w-4 h-4 text-[#84908A] shrink-0" />
                          <span>
                            <strong className="font-medium text-[#141917]">Vehículo:</strong> Sin
                            vehículo registrado
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppScaffold>
  );
}
