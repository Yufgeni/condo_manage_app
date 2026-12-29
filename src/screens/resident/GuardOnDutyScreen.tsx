import React from 'react';
import { CheckCircle2, Clock, Phone, Shield } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppScaffold } from '../../components/common/AppScaffold';
import { UI } from '../../components/common/uiTokens';

export function GuardOnDutyScreen() {
  const { guardOnDuty } = useApp();

  return (
    <AppScaffold title="Vigilante en Turno" showBack>
      <div className="p-4 sm:p-6 lg:p-8 max-w-lg mx-auto">
        <div className={`${UI.card} overflow-hidden`}>
          <div className="p-6 sm:p-8 flex flex-col items-center text-center border-b border-[#ECEFEB]">
            <div className="w-16 h-16 rounded-2xl bg-[#ECF3EF] text-[#1B4332] flex items-center justify-center mb-4">
              <Shield className="w-8 h-8" />
            </div>
            <p className="text-xs font-medium uppercase tracking-wider text-[#55605B]">
              Caseta Principal · Privada Acacias
            </p>
            <h2 className="font-display text-xl font-semibold tracking-tight text-[#141917] mt-1">
              {guardOnDuty.name}
            </h2>
            <p
              className={`mt-2 inline-flex items-center gap-1.5 text-sm font-medium ${
                guardOnDuty.isOnDuty ? 'text-[#15803D]' : 'text-[#55605B]'
              }`}
            >
              {guardOnDuty.isOnDuty ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <Clock className="w-4 h-4 shrink-0" />
              )}
              <span>
                {guardOnDuty.isOnDuty ? 'En turno actualmente' : 'Fuera de turno'}
              </span>
            </p>
          </div>

          <div className="divide-y divide-[#ECEFEB] px-6 sm:px-8">
            <div className="py-4 flex items-center justify-between gap-4 text-sm">
              <span className="inline-flex items-center gap-2.5 text-[#55605B]">
                <Clock className="w-4 h-4 text-[#84908A] shrink-0" />
                <span>Turno</span>
              </span>
              <span className="font-medium text-[#141917] text-right">
                {guardOnDuty.shift}
              </span>
            </div>

            <div className="py-4 flex items-center justify-between gap-4 text-sm">
              <span className="inline-flex items-center gap-2.5 text-[#55605B]">
                <Phone className="w-4 h-4 text-[#84908A] shrink-0" />
                <span>Teléfono</span>
              </span>
              <a
                href={`tel:${guardOnDuty.phone}`}
                className="font-mono tabular-nums font-medium text-[#1B4332] hover:underline"
              >
                {guardOnDuty.phone}
              </a>
            </div>
          </div>
        </div>
      </div>
    </AppScaffold>
  );
}
