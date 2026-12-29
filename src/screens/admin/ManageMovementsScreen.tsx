import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FINANCE_YEARS, MONTHS_ES_TITLE } from '../../types/models';
import { AppScaffold } from '../../components/common/AppScaffold';
import { UI } from '../../components/common/uiTokens';
import { calculateMonthlyFinancialSummary } from '../../utils/condominioLogic';

export function ManageMovementsScreen() {
  const { payments, expenses, deletePayment, deleteExpense, showToast } = useApp();
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState<string>(MONTHS_ES_TITLE[now.getMonth()]);
  const [selectedYear, setSelectedYear] = useState<string>(String(now.getFullYear()));
  const [activeTab, setActiveTab] = useState<'income' | 'expense'>('income');
  const [pendingDelete, setPendingDelete] = useState<{
    id: string;
    isIncome: boolean;
    label: string;
  } | null>(null);

  const summary = calculateMonthlyFinancialSummary(
    payments,
    expenses,
    selectedMonth,
    selectedYear
  );

  const confirmDelete = () => {
    if (!pendingDelete) return;
    if (pendingDelete.isIncome) {
      deletePayment(pendingDelete.id);
    } else {
      deleteExpense(pendingDelete.id);
    }
    showToast('Eliminado correctamente', 'success');
    setPendingDelete(null);
  };

  return (
    <AppScaffold title="Gestionar Movimientos" showBack>
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-3xl mx-auto space-y-5">
        <div className={`${UI.card} p-4 grid grid-cols-2 gap-4`}>
          <div>
            <label htmlFor="mov-month" className={UI.label}>
              Mes
            </label>
            <select
              id="mov-month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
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
            <label htmlFor="mov-year" className={UI.label}>
              Año
            </label>
            <select
              id="mov-year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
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

        <div role="tablist" className={UI.tabGroup}>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'income'}
            onClick={() => setActiveTab('income')}
            className={activeTab === 'income' ? UI.tabActive : UI.tabInactive}
          >
            <span>Ingresos</span>
            <span className="font-mono tabular-nums text-xs text-[#6B7670]">
              {summary.monthlyIncomes.length}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'expense'}
            onClick={() => setActiveTab('expense')}
            className={activeTab === 'expense' ? UI.tabActive : UI.tabInactive}
          >
            <span>Egresos</span>
            <span className="font-mono tabular-nums text-xs text-[#6B7670]">
              {summary.monthlyExpenses.length}
            </span>
          </button>
        </div>

        <div className={`${UI.card} divide-y divide-[#E5E7E4]`}>
          {activeTab === 'income' ? (
            summary.monthlyIncomes.length === 0 ? (
              <p className="text-center text-sm text-[#55605B] py-12">
                No hay ingresos registrados en este periodo.
              </p>
            ) : (
              summary.monthlyIncomes.map((item) => (
                <div
                  key={item.id}
                  className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#FAFBF9] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-[#141917] truncate">
                      {item.residentName ?? 'Residente'}
                    </p>
                    <p className="text-xs text-[#55605B] mt-0.5">
                      {item.description ?? 'Pago'} · {item.paymentMethod ?? 'Transferencia'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono tabular-nums text-sm font-semibold text-[#15803D]">
                      +${item.amount.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingDelete({
                          id: item.id,
                          isIncome: true,
                          label: `${item.residentName ?? 'Residente'} ($${item.amount.toFixed(2)})`,
                        })
                      }
                      aria-label={`Eliminar ingreso de ${item.residentName ?? 'Residente'}`}
                      className="w-9 h-9 rounded-lg text-[#B91C1C] hover:bg-[#FDF2F2] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )
          ) : summary.monthlyExpenses.length === 0 ? (
            <p className="text-center text-sm text-[#55605B] py-12">
              No hay egresos registrados en este periodo.
            </p>
          ) : (
            summary.monthlyExpenses.map((item) => (
              <div
                key={item.id}
                className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#FAFBF9] transition-colors"
              >
                <div className="min-w-0">
                  <p className="font-medium text-sm text-[#141917] truncate">{item.concept}</p>
                  {item.description && (
                    <p className="text-xs text-[#55605B] mt-0.5">{item.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono tabular-nums text-sm font-semibold text-[#B91C1C]">
                    -${item.amount.toFixed(2)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setPendingDelete({
                        id: item.id,
                        isIncome: false,
                        label: `${item.concept} ($${item.amount.toFixed(2)})`,
                      })
                    }
                    aria-label={`Eliminar egreso ${item.concept}`}
                    className="w-9 h-9 rounded-lg text-[#B91C1C] hover:bg-[#FDF2F2] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {pendingDelete && (
        <div
          className={UI.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-mov-title"
        >
          <div className={`${UI.modalCard} max-w-sm p-6 space-y-4`}>
            <h2 id="delete-mov-title" className="font-display text-lg font-semibold text-[#141917]">
              Confirmar eliminación
            </h2>
            <p className="text-sm text-[#55605B] leading-relaxed">
              ¿Estás seguro de que deseas eliminar este{' '}
              {pendingDelete.isIncome ? 'ingreso' : 'egreso'} ({pendingDelete.label})? Esta acción
              no se puede deshacer.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className={UI.btnSecondary}
              >
                Cancelar
              </button>
              <button type="button" onClick={confirmDelete} className={UI.btnDanger}>
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </AppScaffold>
  );
}
