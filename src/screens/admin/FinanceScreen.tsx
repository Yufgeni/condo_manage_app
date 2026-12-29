import React, { useState } from 'react';
import {
  ArrowRight,
  ClipboardCheck,
  PlusCircle,
  RotateCcw,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppScaffold } from '../../components/common/AppScaffold';
import { UI } from '../../components/common/uiTokens';

export function FinanceScreen() {
  const { navigate, pendingPayments } = useApp();
  const [ingresosSheetOpen, setIngresosSheetOpen] = useState(false);

  return (
    <AppScaffold title="Finanzas" showBack>
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-3xl mx-auto space-y-6">
        <div className="space-y-1">
          <h2 className={UI.pageTitle}>Administración Financiera</h2>
          <p className="text-sm text-[#55605B]">
            Registra ingresos de cuotas, aprueba comprobantes y lleva el control de egresos.
          </p>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setIngresosSheetOpen(true)}
            className={`${UI.cardInteractive} w-full text-left p-5 flex items-center gap-4`}
          >
            <div className={UI.iconBox}>
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-display text-base font-semibold text-[#141917]">Ingresos</p>
                {pendingPayments.length > 0 && (
                  <span className="text-xs font-medium text-[#9A7228] tabular-nums">
                    · {pendingPayments.length} pendiente{pendingPayments.length === 1 ? '' : 's'}
                  </span>
                )}
              </div>
              <p className="text-sm text-[#55605B] mt-0.5">
                Registro de pagos de residentes y aprobación de comprobantes
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#84908A] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/expense')}
            className={`${UI.cardInteractive} w-full text-left p-5 flex items-center gap-4`}
          >
            <div className={UI.iconBoxDanger}>
              <TrendingDown className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-display text-base font-semibold text-[#141917]">Egresos</p>
              <p className="text-sm text-[#55605B] mt-0.5">
                Registro de gastos administrativos y mantenimiento
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#84908A] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/manage-movements')}
            className={`${UI.cardInteractive} w-full text-left p-5 flex items-center gap-4`}
          >
            <div className={UI.iconBoxMuted}>
              <RotateCcw className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-display text-base font-semibold text-[#141917]">
                Gestionar Movimientos
              </p>
              <p className="text-sm text-[#55605B] mt-0.5">
                Consulta o elimina registros por periodo mensual
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#84908A] shrink-0" />
          </button>
        </div>
      </div>

      {/* Opciones de Ingresos Dialog */}
      {ingresosSheetOpen && (
        <div
          className={UI.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-label="Opciones de Ingresos"
        >
          <div className="fixed inset-0" onClick={() => setIngresosSheetOpen(false)} />
          <div className={`${UI.modalCard} relative z-10 max-w-md`}>
            <div className="px-6 py-4 border-b border-[#E5E7E4] flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#141917]">
                Opciones de Ingresos
              </h2>
              <button
                type="button"
                onClick={() => setIngresosSheetOpen(false)}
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
                  setIngresosSheetOpen(false);
                  navigate('/income');
                }}
                className="w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-left hover:bg-[#F3F5F3] transition-colors cursor-pointer"
              >
                <div className={UI.iconBox}>
                  <PlusCircle className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#141917]">Registrar ingreso</p>
                  <p className="text-xs text-[#55605B]">Captura directa y emisión de recibo</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIngresosSheetOpen(false);
                  navigate('/approve-payments');
                }}
                className="w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-left hover:bg-[#F3F5F3] transition-colors cursor-pointer"
              >
                <div className={UI.iconBoxGold}>
                  <ClipboardCheck className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#141917]">Aprobar pagos</p>
                  <p className="text-xs text-[#55605B]">Revisar comprobantes de residentes</p>
                </div>
                {pendingPayments.length > 0 && (
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#9A7228]">
                    {pendingPayments.length}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppScaffold>
  );
}
