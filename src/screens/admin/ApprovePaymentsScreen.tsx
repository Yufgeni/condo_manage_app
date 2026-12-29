import React, { useState } from 'react';
import { CheckCircle2, CreditCard, Eye, Send, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PaymentModel } from '../../types/models';
import { AppScaffold } from '../../components/common/AppScaffold';
import { ReceiptModal } from '../../components/common/ReceiptModal';
import { UI } from '../../components/common/uiTokens';
import { formatDateDDMMYYYY } from '../../utils/condominioLogic';

export function ApprovePaymentsScreen() {
  const { pendingPayments, residents, treasurer, approvePayment, showToast } = useApp();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [approvedConfirm, setApprovedConfirm] = useState<{
    payment: PaymentModel;
    unitNumber: string;
  } | null>(null);
  const [receiptData, setReceiptData] = useState<{
    payment: PaymentModel;
    unitNumber: string;
  } | null>(null);

  const handleApprove = (payment: PaymentModel) => {
    const updated = approvePayment(payment.id);
    if (!updated) return;
    const resident =
      residents.find((r) => r.id === payment.residentId || r.userId === payment.residentId) ??
      residents[0];
    setApprovedConfirm({
      payment: updated,
      unitNumber: resident?.unitNumber ?? 'S/N',
    });
  };

  return (
    <AppScaffold title="Aprobar Pagos" showBack>
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-3xl mx-auto space-y-5">
        <div className="space-y-1">
          <h2 className={UI.pageTitle}>Comprobantes por Revisar</h2>
          <p className="text-sm text-[#55605B]">
            Valida las transferencias enviadas por residentes y genera su recibo oficial.
          </p>
        </div>

        {pendingPayments.length === 0 ? (
          <div className={`${UI.card} p-12 text-center space-y-2`}>
            <div className="w-12 h-12 rounded-xl bg-[#ECF3EF] text-[#1B4332] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="font-display font-semibold text-[#141917]">Todo al corriente</p>
            <p className="text-sm text-[#55605B]">No hay pagos pendientes por aprobar.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {pendingPayments.map((payment) => (
              <div
                key={payment.id}
                className={`${UI.card} p-5 flex flex-col sm:flex-row sm:items-center gap-4`}
              >
                <div className="flex items-start gap-3.5 flex-1 min-w-0">
                  <div className={UI.iconBox}>
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <p className="font-display font-semibold text-[#141917] truncate">
                      {payment.residentName ?? 'Residente'}
                    </p>
                    <p className="text-sm text-[#2C3531]">
                      Cuota {payment.month} {payment.year}{' '}
                      <span aria-hidden="true" className="text-[#84908A]">·</span>{' '}
                      <span className="font-mono tabular-nums font-semibold text-[#1B4332]">
                        ${payment.amount.toFixed(2)}
                      </span>
                    </p>
                    <p className="text-xs text-[#55605B] tabular-nums">
                      {formatDateDDMMYYYY(payment.createdAt)}
                      {payment.description ? ` · ${payment.description}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 justify-end">
                  {payment.receiptUrl && (
                    <button
                      type="button"
                      onClick={() => setPreviewUrl(payment.receiptUrl!)}
                      className={UI.btnSecondary}
                    >
                      <Eye className="w-4 h-4" />
                      Ver comprobante
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleApprove(payment)}
                    className={UI.btnPrimary}
                  >
                    Aprobar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Receipt Image Preview */}
      {previewUrl && (
        <div
          className={UI.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-label="Comprobante de pago"
        >
          <div className={`${UI.modalCard} max-w-lg`}>
            <div className="px-5 py-3.5 border-b border-[#E5E7E4] flex items-center justify-between">
              <span className="font-display font-semibold text-sm text-[#141917]">
                Comprobante adjunto
              </span>
              <button
                type="button"
                onClick={() => setPreviewUrl(null)}
                aria-label="Cerrar comprobante"
                className="w-8 h-8 rounded-lg text-[#55605B] hover:bg-[#EEF1EE] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={previewUrl}
              alt="Comprobante subido por residente"
              className="max-h-[75vh] w-full object-contain bg-[#F3F5F3]"
            />
          </div>
        </div>
      )}

      {/* Post-Approval Share Dialog */}
      {approvedConfirm && (
        <div className={UI.modalOverlay} role="dialog" aria-modal="true">
          <div className={`${UI.modalCard} max-w-sm p-6 text-center space-y-4`}>
            <div className="w-12 h-12 rounded-xl bg-[#ECF3EF] text-[#1B4332] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-display text-lg font-semibold text-[#141917]">¡Pago aprobado!</h2>
              <p className="text-sm text-[#55605B] leading-relaxed">
                ¿Desea enviar el recibo PDF con su firma por WhatsApp al residente?
              </p>
            </div>
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  const data = approvedConfirm;
                  setApprovedConfirm(null);
                  setReceiptData(data);
                }}
                className={`${UI.btnPrimary} w-full`}
              >
                <Send className="w-4 h-4" />
                SÍ, ENVIAR AHORA
              </button>
              <button
                type="button"
                onClick={() => {
                  setApprovedConfirm(null);
                  showToast('Pago aprobado exitosamente', 'success');
                }}
                className={`${UI.btnGhost} w-full`}
              >
                NO ENVIAR
              </button>
            </div>
          </div>
        </div>
      )}

      {receiptData && (
        <ReceiptModal
          payment={receiptData.payment}
          residentUnit={receiptData.unitNumber}
          treasurer={treasurer}
          onClose={() => {
            setReceiptData(null);
            showToast('Pago aprobado exitosamente', 'success');
          }}
        />
      )}
    </AppScaffold>
  );
}
