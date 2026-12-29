import React, { useState } from 'react';
import { CheckCircle2, Clock, FileText, Image as ImageIcon, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PaymentModel } from '../../types/models';
import { AppScaffold } from '../../components/common/AppScaffold';
import { ReceiptModal } from '../../components/common/ReceiptModal';
import { UI } from '../../components/common/uiTokens';
import { formatDateDDMMYYYY } from '../../utils/condominioLogic';

export function PaymentHistoryScreen({ residentId }: { residentId?: string }) {
  const { currentUser, residents, treasurer, getPaymentsByResident } = useApp();
  const targetId = residentId ?? currentUser?.id ?? '';
  const payments = getPaymentsByResident(targetId);
  const resident = residents.find((r) => r.id === targetId || r.userId === targetId);

  const [proofUrl, setProofUrl] = useState<string | null>(null);
  const [receiptPayment, setReceiptPayment] = useState<PaymentModel | null>(null);

  return (
    <AppScaffold title="Historial de Pagos" showBack>
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-3xl mx-auto space-y-4">
        {resident && (
          <p className="text-xs font-medium text-[#55605B]">
            {resident.name} · Unidad <span className="font-mono text-[#141917]">{resident.unitNumber}</span>
          </p>
        )}

        {payments.length === 0 ? (
          <div className={`${UI.card} p-12 text-center text-sm text-[#55605B]`}>
            No tienes pagos registrados.
          </div>
        ) : (
          <div className="space-y-3">
            {payments.map((payment) => {
              const isPaid = payment.status === 'paid';
              return (
                <div key={payment.id} className={`${UI.card} p-5 space-y-4`}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className={isPaid ? UI.iconBox : UI.iconBoxGold}>
                        {isPaid ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          <Clock className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <p className="font-display font-semibold text-base text-[#141917]">
                          Cuota {payment.month} {payment.year}
                        </p>
                        <p className="text-xs text-[#55605B] tabular-nums">
                          {formatDateDDMMYYYY(payment.createdAt)} ·{' '}
                          {payment.paymentMethod ?? 'Transferencia'}
                        </p>
                        <p
                          className={`text-xs font-semibold pt-0.5 ${
                            isPaid ? 'text-[#15803D]' : 'text-[#B45309]'
                          }`}
                        >
                          {isPaid ? 'Aprobado' : 'Pendiente de revisión'}
                        </p>
                      </div>
                    </div>

                    <p className="font-mono tabular-nums text-lg font-semibold text-[#141917] shrink-0">
                      ${payment.amount.toFixed(2)}
                    </p>
                  </div>

                  {(payment.receiptUrl || isPaid) && (
                    <div className="flex flex-wrap gap-2.5 pt-3 border-t border-[#EEF1EE]">
                      {isPaid && (
                        <button
                          type="button"
                          onClick={() => setReceiptPayment(payment)}
                          className={`${UI.btnPrimary} !min-h-[38px] !py-1.5 !px-3.5 !text-xs`}
                        >
                          <FileText className="w-3.5 h-3.5" />
                          Ver Recibo PDF
                        </button>
                      )}
                      {payment.receiptUrl && (
                        <button
                          type="button"
                          onClick={() => setProofUrl(payment.receiptUrl!)}
                          className={`${UI.btnSecondary} !min-h-[38px] !py-1.5 !px-3.5 !text-xs`}
                        >
                          <ImageIcon className="w-3.5 h-3.5" />
                          Ver Comprobante
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {proofUrl && (
        <div className={UI.modalOverlay} role="dialog" aria-modal="true">
          <div className={`${UI.modalCard} max-w-lg`}>
            <div className="px-5 py-3.5 border-b border-[#E5E7E4] flex items-center justify-between">
              <span className="font-display font-semibold text-sm text-[#141917]">Comprobante</span>
              <button
                type="button"
                onClick={() => setProofUrl(null)}
                aria-label="Cerrar comprobante"
                className="w-8 h-8 rounded-lg text-[#55605B] hover:bg-[#EEF1EE] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={proofUrl}
              alt="Comprobante de pago"
              className="max-h-[75vh] w-full object-contain bg-[#F3F5F3]"
            />
          </div>
        </div>
      )}

      {receiptPayment && (
        <ReceiptModal
          payment={receiptPayment}
          residentUnit={resident?.unitNumber ?? currentUser?.unitNumber ?? 'S/N'}
          treasurer={treasurer}
          onClose={() => setReceiptPayment(null)}
        />
      )}
    </AppScaffold>
  );
}
