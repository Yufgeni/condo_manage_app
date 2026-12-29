import React, { useState } from 'react';
import { ArrowRight, CreditCard, History, Upload } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppScaffold } from '../../components/common/AppScaffold';
import { UI } from '../../components/common/uiTokens';

export function ResidentPaymentsMenuScreen() {
  const { navigate } = useApp();
  const [comingSoonOpen, setComingSoonOpen] = useState(false);

  return (
    <AppScaffold title="Mis Pagos" showBack>
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-3xl mx-auto space-y-6">
        <div className="space-y-1">
          <h2 className={UI.pageTitle}>Cuotas y Comprobantes</h2>
          <p className="text-sm text-[#55605B]">
            Sube comprobantes de transferencia o descarga tus recibos oficiales firmados.
          </p>
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={() => setComingSoonOpen(true)}
            className={`${UI.cardInteractive} w-full text-left p-5 flex items-center gap-4`}
          >
            <div className={UI.iconBoxMuted}>
              <CreditCard className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-display text-base font-semibold text-[#141917]">
                Realizar un pago
              </p>
              <p className="text-sm text-[#55605B] mt-0.5">
                Pago en línea con tarjeta o transferencia directa
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#84908A] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/upload-payment')}
            className={`${UI.cardInteractive} w-full text-left p-5 flex items-center gap-4`}
          >
            <div className={UI.iconBox}>
              <Upload className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-display text-base font-semibold text-[#141917]">Subir un pago</p>
              <p className="text-sm text-[#55605B] mt-0.5">
                Registra un nuevo comprobante para validación de tesorería
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#84908A] shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => navigate('/payment-history')}
            className={`${UI.cardInteractive} w-full text-left p-5 flex items-center gap-4`}
          >
            <div className={UI.iconBoxGold}>
              <History className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-display text-base font-semibold text-[#141917]">
                Ver historial de pagos
              </p>
              <p className="text-sm text-[#55605B] mt-0.5">
                Consulta tus pagos anteriores y descarga tus recibos PDF
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#84908A] shrink-0" />
          </button>
        </div>
      </div>

      {comingSoonOpen && (
        <div
          className={UI.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="coming-soon-title"
        >
          <div className={`${UI.modalCard} max-w-sm p-6 space-y-4`}>
            <h2 id="coming-soon-title" className="font-display text-lg font-semibold text-[#141917]">
              Próximamente
            </h2>
            <p className="text-sm text-[#55605B] leading-relaxed">
              La funcionalidad de pago directo en línea estará disponible pronto. Por ahora puedes subir tu comprobante de transferencia.
            </p>
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setComingSoonOpen(false)}
                className={UI.btnPrimary}
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </AppScaffold>
  );
}
