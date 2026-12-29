import React, { useState } from 'react';
import { DollarSign } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FINANCE_YEARS, MONTHS_ES_TITLE } from '../../types/models';
import { AppScaffold } from '../../components/common/AppScaffold';
import { ImagePickerWidget } from '../../components/common/ImagePickerWidget';
import { UI } from '../../components/common/uiTokens';
import { getFullName, validateAmount } from '../../utils/condominioLogic';

export function UploadPaymentScreen() {
  const { currentUser, registerPayment, showToast, goBack } = useApp();
  const now = new Date();
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null);
  const [month, setMonth] = useState<string>(MONTHS_ES_TITLE[now.getMonth()]);
  const [year, setYear] = useState<string>(String(now.getFullYear()));
  const [amount, setAmount] = useState('1500');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountErr = validateAmount(amount);
    if (amountErr) {
      setError(amountErr);
      return;
    }
    if (!selectedImageUrl) {
      showToast('Selecciona una imagen del comprobante primero', 'error');
      return;
    }

    registerPayment({
      residentId: currentUser?.id ?? '2',
      residentName: currentUser ? getFullName(currentUser) : 'Residente',
      residentPhone: currentUser?.phone,
      amount: Number(amount),
      month,
      year,
      paymentMethod: 'Transferencia',
      receiptUrl: selectedImageUrl,
      description: description.trim() || `Cuota de mantenimiento ${month} ${year}`,
      isAdminRegistration: false,
    });

    showToast('Comprobante subido exitosamente', 'success');
    goBack();
  };

  return (
    <AppScaffold title="Subir Comprobante" showBack>
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-2xl mx-auto">
        <form onSubmit={handleSubmit} noValidate className={`${UI.card} p-6 sm:p-8 space-y-6`}>
          <section className="space-y-3">
            <h2 className={UI.sectionTitle}>Imagen del Comprobante</h2>
            <ImagePickerWidget
              selectedImageUrl={selectedImageUrl}
              onImageSelected={setSelectedImageUrl}
            />
          </section>

          <section className="space-y-4 pt-2 border-t border-[#E5E7E4]">
            <h2 className={UI.sectionTitle}>Detalles del Pago</h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="up-month" className={UI.label}>
                  Mes
                </label>
                <select
                  id="up-month"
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
                <label htmlFor="up-year" className={UI.label}>
                  Año
                </label>
                <select
                  id="up-year"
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
              <label htmlFor="up-amount" className={UI.label}>
                Monto pagado
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="up-amount"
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
              {error && <p className={UI.errorText}>{error}</p>}
            </div>

            <div>
              <label htmlFor="up-desc" className={UI.label}>
                Descripción (Opcional)
              </label>
              <textarea
                id="up-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ej. Transferencia SPEI folio 4829"
                className={UI.textarea}
              />
            </div>
          </section>

          <button type="submit" className={`${UI.btnPrimary} w-full`}>
            Enviar Comprobante
          </button>
        </form>
      </div>
    </AppScaffold>
  );
}
