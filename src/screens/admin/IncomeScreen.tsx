import React, { useState } from 'react';
import { CheckCircle2, DollarSign, Plus, Send, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FINANCE_YEARS, MONTHS_ES_TITLE, PaymentModel } from '../../types/models';
import { AppScaffold } from '../../components/common/AppScaffold';
import { ReceiptModal } from '../../components/common/ReceiptModal';
import { UI } from '../../components/common/uiTokens';
import { validateAmount, validateRequired } from '../../utils/condominioLogic';

export function IncomeScreen() {
  const {
    residents,
    incomeConcepts,
    treasurer,
    registerPayment,
    addConcept,
    deleteConcept,
    showToast,
    goBack,
  } = useApp();

  const now = new Date();
  const [month, setMonth] = useState<string>(MONTHS_ES_TITLE[now.getMonth()]);
  const [year, setYear] = useState<string>(String(now.getFullYear()));
  const [residentId, setResidentId] = useState<string>(residents[0]?.id ?? '');
  const [concept, setConcept] = useState<string>(incomeConcepts[0] ?? 'Cuota de mantenimiento');
  const [showCustomConcept, setShowCustomConcept] = useState(false);
  const [customConcept, setCustomConcept] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Efectivo' | 'Transferencia'>('Efectivo');
  const [amount, setAmount] = useState('1500');
  const [error, setError] = useState<string | null>(null);

  const [confirmReceiptPayment, setConfirmReceiptPayment] = useState<{
    payment: PaymentModel;
    unitNumber: string;
  } | null>(null);
  const [openReceiptModal, setOpenReceiptModal] = useState<{
    payment: PaymentModel;
    unitNumber: string;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountErr = validateAmount(amount);
    if (amountErr) {
      setError(amountErr);
      return;
    }
    const resident = residents.find((r) => r.id === residentId);
    if (!resident) {
      setError('Selecciona un residente');
      return;
    }

    let finalConcept = concept;
    if (showCustomConcept) {
      const cErr = validateRequired(customConcept, 'Nuevo concepto');
      if (cErr) {
        setError(cErr);
        return;
      }
      finalConcept = customConcept.trim();
      addConcept(finalConcept, 'income');
    }

    setError(null);
    const created = registerPayment({
      residentId: resident.id,
      residentName: resident.name,
      residentPhone: resident.phone,
      amount: Number(amount),
      month,
      year,
      paymentMethod,
      description: finalConcept,
      isAdminRegistration: true,
    });

    setConfirmReceiptPayment({ payment: created, unitNumber: resident.unitNumber });
  };

  return (
    <AppScaffold title="Registrar Ingreso" showBack>
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-2xl mx-auto">
        <form onSubmit={handleSubmit} noValidate className={`${UI.card} p-6 sm:p-8 space-y-5`}>
          <div className="space-y-1 pb-2 border-b border-[#E5E7E4]">
            <h2 className={UI.sectionTitle}>Datos del ingreso</h2>
            <p className={UI.helper}>El pago quedará aprobado automáticamente con recibo oficial.</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="inc-month" className={UI.label}>
                Mes
              </label>
              <select
                id="inc-month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className={UI.select}
              >
                {MONTHS_ES_TITLE.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="inc-year" className={UI.label}>
                Año
              </label>
              <select
                id="inc-year"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className={UI.select}
              >
                {FINANCE_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="inc-resident" className={UI.label}>
              Residente (incluye administradores residentes)
            </label>
            <select
              id="inc-resident"
              value={residentId}
              onChange={(e) => setResidentId(e.target.value)}
              className={UI.select}
            >
              {residents.map((r) => (
                <option key={r.id} value={r.id}>
                  Casa {r.unitNumber} · {r.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="inc-concept" className="text-sm font-medium text-[#2C3531]">
                Concepto
              </label>
              <button
                type="button"
                onClick={() => setShowCustomConcept((v) => !v)}
                className="text-xs font-medium text-[#1B4332] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {showCustomConcept ? 'Usar lista existente' : 'Nuevo concepto'}
              </button>
            </div>

            {showCustomConcept ? (
              <input
                id="inc-concept"
                type="text"
                value={customConcept}
                onChange={(e) => setCustomConcept(e.target.value)}
                placeholder="Ej. Cuota de alberca"
                className={UI.input}
              />
            ) : (
              <div className="flex gap-2">
                <select
                  id="inc-concept"
                  value={concept}
                  onChange={(e) => setConcept(e.target.value)}
                  className={`${UI.select} flex-1`}
                >
                  {incomeConcepts.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                {incomeConcepts.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      deleteConcept(concept, 'income');
                      const remaining = incomeConcepts.filter((c) => c !== concept);
                      setConcept(remaining[0] ?? '');
                      showToast(`Concepto "${concept}" eliminado`, 'info');
                    }}
                    aria-label="Eliminar concepto seleccionado"
                    className="h-11 px-3 rounded-lg border border-[#F3D1D1] text-[#B91C1C] hover:bg-[#FDF6F6] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="inc-method" className={UI.label}>
                Método de Pago
              </label>
              <select
                id="inc-method"
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(e.target.value as 'Efectivo' | 'Transferencia')
                }
                className={UI.select}
              >
                <option value="Efectivo">Efectivo</option>
                <option value="Transferencia">Transferencia</option>
              </select>
            </div>

            <div>
              <label htmlFor="inc-amount" className={UI.label}>
                Monto
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="inc-amount"
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setError(null);
                  }}
                  className={`${UI.inputWithIcon} font-mono tabular-nums`}
                />
              </div>
            </div>
          </div>

          {error && <p className={UI.errorText}>{error}</p>}

          <div className="pt-2">
            <button type="submit" className={`${UI.btnPrimary} w-full`}>
              Registrar Pago
            </button>
          </div>
        </form>
      </div>

      {/* Post-registration Receipt Dialog */}
      {confirmReceiptPayment && (
        <div
          className={UI.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="income-registered-title"
        >
          <div className={`${UI.modalCard} max-w-sm p-6 text-center space-y-4`}>
            <div className="w-12 h-12 rounded-xl bg-[#ECF3EF] text-[#1B4332] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 id="income-registered-title" className="font-display text-lg font-semibold text-[#141917]">
                ¡Pago registrado!
              </h2>
              <p className="text-sm text-[#55605B] leading-relaxed">
                ¿Desea enviar el recibo PDF con su firma por WhatsApp ahora mismo?
              </p>
            </div>
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  const data = confirmReceiptPayment;
                  setConfirmReceiptPayment(null);
                  setOpenReceiptModal(data);
                }}
                className={`${UI.btnPrimary} w-full`}
              >
                <Send className="w-4 h-4" />
                SÍ, ENVIAR AHORA
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmReceiptPayment(null);
                  showToast('Pago registrado exitosamente', 'success');
                  goBack();
                }}
                className={`${UI.btnGhost} w-full`}
              >
                NO ENVIAR
              </button>
            </div>
          </div>
        </div>
      )}

      {openReceiptModal && (
        <ReceiptModal
          payment={openReceiptModal.payment}
          residentUnit={openReceiptModal.unitNumber}
          treasurer={treasurer}
          onClose={() => {
            setOpenReceiptModal(null);
            showToast('Pago registrado exitosamente', 'success');
            goBack();
          }}
        />
      )}
    </AppScaffold>
  );
}
