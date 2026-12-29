import React, { useState } from 'react';
import { Calendar, DollarSign, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FINANCE_YEARS, MONTHS_ES_TITLE } from '../../types/models';
import { AppScaffold } from '../../components/common/AppScaffold';
import { UI } from '../../components/common/uiTokens';
import { validateAmount, validateRequired } from '../../utils/condominioLogic';

export function ExpenseScreen() {
  const {
    expenseConcepts,
    registerExpense,
    addConcept,
    deleteConcept,
    showToast,
    goBack,
  } = useApp();

  const now = new Date();
  const [month, setMonth] = useState<string>(MONTHS_ES_TITLE[now.getMonth()]);
  const [year, setYear] = useState<string>(String(now.getFullYear()));
  const [concept, setConcept] = useState<string>(expenseConcepts[0] ?? 'Pago a vigilantes');
  const [showCustomConcept, setShowCustomConcept] = useState(false);
  const [customConcept, setCustomConcept] = useState('');
  const [amount, setAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState(() => now.toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountErr = validateAmount(amount);
    if (amountErr) {
      setError(amountErr);
      return;
    }

    let finalConcept = concept;
    if (showCustomConcept) {
      const cErr = validateRequired(customConcept, 'Concepto');
      if (cErr) {
        setError(cErr);
        return;
      }
      finalConcept = customConcept.trim();
      addConcept(finalConcept, 'expense');
    }

    setError(null);
    registerExpense({
      concept: finalConcept,
      description: description.trim() || undefined,
      amount: Number(amount),
      month,
      year: Number(year),
      expenseDate,
    });
    showToast('Egreso registrado exitosamente', 'success');
    goBack();
  };

  return (
    <AppScaffold title="Registrar Egreso" showBack>
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-2xl mx-auto">
        <form onSubmit={handleSubmit} noValidate className={`${UI.card} p-6 sm:p-8 space-y-5`}>
          <div className="space-y-1 pb-2 border-b border-[#E5E7E4]">
            <h2 className={UI.sectionTitle}>Registro de gasto</h2>
            <p className={UI.helper}>Este movimiento se descontará automáticamente del balance mensual.</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="exp-month" className={UI.label}>
                Mes
              </label>
              <select
                id="exp-month"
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
              <label htmlFor="exp-year" className={UI.label}>
                Año
              </label>
              <select
                id="exp-year"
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

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="exp-concept" className="text-sm font-medium text-[#2C3531]">
                Concepto de egreso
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
                id="exp-concept"
                type="text"
                value={customConcept}
                onChange={(e) => setCustomConcept(e.target.value)}
                placeholder="Ej. Reparación de portón eléctrico"
                className={UI.input}
              />
            ) : (
              <div className="flex gap-2">
                <select
                  id="exp-concept"
                  value={concept}
                  onChange={(e) => setConcept(e.target.value)}
                  className={`${UI.select} flex-1`}
                >
                  {expenseConcepts.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                {expenseConcepts.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      deleteConcept(concept, 'expense');
                      const remaining = expenseConcepts.filter((c) => c !== concept);
                      setConcept(remaining[0] ?? '');
                      showToast(`Concepto "${concept}" eliminado`, 'info');
                    }}
                    aria-label="Eliminar concepto de egreso"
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
              <label htmlFor="exp-amount" className={UI.label}>
                Monto
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="exp-amount"
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setError(null);
                  }}
                  placeholder="0.00"
                  className={`${UI.inputWithIcon} font-mono tabular-nums`}
                />
              </div>
              {error && <p className={UI.errorText}>{error}</p>}
            </div>

            <div>
              <label htmlFor="exp-date" className={UI.label}>
                Fecha del gasto
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="exp-date"
                  type="date"
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                  className={`${UI.inputWithIcon} font-mono tabular-nums`}
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="exp-desc" className={UI.label}>
              Descripción (Opcional)
            </label>
            <textarea
              id="exp-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Notas adicionales o número de factura"
              className={UI.textarea}
            />
          </div>

          <div className="pt-2">
            <button type="submit" className={`${UI.btnDanger} w-full`}>
              Registrar Egreso
            </button>
          </div>
        </form>
      </div>
    </AppScaffold>
  );
}
