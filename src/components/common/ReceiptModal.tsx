import React from 'react';
import { Printer, Send, X } from 'lucide-react';
import { APP_CONSTANTS, PaymentModel, UserModel } from '../../types/models';
import { numberToWordsSpanish } from '../../utils/numberToWordsSpanish';
import { getFullName } from '../../utils/condominioLogic';
import { UI } from './uiTokens';

interface ReceiptModalProps {
  payment: PaymentModel;
  residentUnit: string;
  treasurer: UserModel | null;
  onClose: () => void;
}

export function ReceiptModal({
  payment,
  residentUnit,
  treasurer,
  onClose,
}: ReceiptModalProps) {
  const created = new Date(payment.createdAt);
  const amountInWords = numberToWordsSpanish(payment.amount);
  const treasurerName = treasurer ? getFullName(treasurer) : 'Pendiente de asignar';

  const whatsappText = encodeURIComponent(
    `RECIBO DE PAGO CUOTA MENSUAL ${payment.month.toUpperCase()} ${payment.year}\n` +
      `Privada Acacias — ${APP_CONSTANTS.associationName}\n` +
      `Recibimos de: ${payment.residentName ?? 'Residente'} (Unidad ${residentUnit})\n` +
      `Monto: $${payment.amount.toFixed(2)} ${amountInWords}\n` +
      `Método: ${payment.paymentMethod ?? 'Transferencia'}\n` +
      `Concepto: Servicios de portería del mes de ${payment.month} del ${payment.year}.`
  );

  const phoneDigits = (payment.residentPhone ?? '').replace(/\D/g, '');
  const whatsappUrl = phoneDigits
    ? `https://wa.me/${phoneDigits.length === 10 ? '52' + phoneDigits : phoneDigits}?text=${whatsappText}`
    : `https://wa.me/?text=${whatsappText}`;

  return (
    <div
      className={UI.modalOverlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div className={`${UI.modalCard} max-w-2xl my-4`}>
        {/* Top bar */}
        <div className="bg-white border-b border-[#E5E7E4] px-6 py-4 flex items-center justify-between print:hidden">
          <h2 id="receipt-modal-title" className="font-display font-semibold text-base text-[#141917]">
            Recibo de Pago · {payment.month} {payment.year}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar recibo"
            className="w-9 h-9 rounded-lg text-[#55605B] hover:text-[#141917] hover:bg-[#EEF1EE] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Official Receipt Document */}
        <div className="p-6 sm:p-8 bg-white">
          <div className="space-y-6">
            {/* Institutional Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#D8CEB8]">
              <div>
                <p className="text-xs font-medium text-[#9A7228]">
                  {APP_CONSTANTS.appName}
                </p>
                <h3 className="font-display text-2xl font-bold tracking-tight text-[#141917] mt-0.5">
                  Recibo de Pago
                </h3>
                <p className="text-xs text-[#55605B] mt-1">
                  {APP_CONSTANTS.associationName}
                </p>
              </div>
              <div className="bg-[#F6F8F6] border border-[#E5E7E4] rounded-xl px-5 py-3.5 text-right">
                <p className="text-xs text-[#55605B]">Monto total</p>
                <p className="font-mono tabular-nums text-2xl font-semibold text-[#1B4332] mt-0.5">
                  ${payment.amount.toFixed(2)}
                </p>
              </div>
            </div>

            {/* Payer & Method */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-xs text-[#55605B]">Recibimos de</p>
                <p className="font-display text-lg font-semibold text-[#141917]">
                  {payment.residentName ?? 'N/A'}
                </p>
                <p className="text-sm text-[#55605B]">
                  Unidad Residencial <span className="font-mono text-[#141917] font-medium">{residentUnit}</span>
                </p>
              </div>
              <div className="sm:text-right space-y-1">
                <p className="text-xs text-[#55605B]">Método de pago</p>
                <p className="text-sm font-semibold text-[#141917]">
                  {payment.paymentMethod ?? 'Transferencia'}
                </p>
                <p className="text-xs text-[#55605B]">
                  Periodo: {payment.month} {payment.year}
                </p>
              </div>
            </div>

            {/* Amount in Words */}
            <div className="bg-[#FBF9F4] border border-[#EAE2D0] rounded-xl px-4 py-3.5">
              <p className="text-xs text-[#7D5E24] font-medium">Cantidad con letra</p>
              <p className="text-sm italic text-[#141917] mt-0.5">{amountInWords}</p>
            </div>

            {/* Concept */}
            <div className="space-y-1">
              <p className="text-xs text-[#55605B]">Por concepto de</p>
              <p className="text-sm text-[#141917] leading-relaxed">
                {payment.description ||
                  `Servicios de portería del mes de ${payment.month} del ${payment.year}.`}
              </p>
              <p className="text-xs text-[#55605B]">{APP_CONSTANTS.associationName}</p>
            </div>

            {/* Issue Date & Digital Signature */}
            <div className="pt-5 border-t border-[#E5E7E4] grid grid-cols-1 sm:grid-cols-2 gap-6 items-end">
              <div>
                <p className="text-xs text-[#55605B]">Fecha de emisión</p>
                <p className="text-sm font-semibold text-[#141917] tabular-nums mt-0.5">
                  {created.getDate()} de {payment.month} de {payment.year}
                </p>
              </div>
              <div className="flex flex-col sm:items-end">
                <div className="w-52 flex flex-col items-center">
                  {treasurer?.signatureUrl ? (
                    <img
                      src={treasurer.signatureUrl}
                      alt="Firma digital de Tesorería"
                      className="h-14 object-contain mb-1.5"
                    />
                  ) : (
                    <div className="h-12 flex items-end justify-center text-xs text-[#84908A] italic pb-1">
                      Sin firma registrada
                    </div>
                  )}
                  <div className="w-full border-t border-[#CBD4CE] pt-2 text-center">
                    <p className="text-xs text-[#55605B]">Tesorería</p>
                    <p className="text-xs font-semibold text-[#141917] mt-0.5">{treasurerName}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-[#F8F9F7] border-t border-[#E5E7E4] flex flex-wrap justify-end gap-3 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className={UI.btnSecondary}
          >
            <Printer className="w-4 h-4" />
            Imprimir / Guardar PDF
          </button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={UI.btnPrimary}
          >
            <Send className="w-4 h-4" />
            Enviar por WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
