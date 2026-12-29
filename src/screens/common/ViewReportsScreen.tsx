import React, { useState } from 'react';
import { Printer } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { APP_CONSTANTS, FINANCE_YEARS, MONTHS_ES_TITLE } from '../../types/models';
import { AppScaffold } from '../../components/common/AppScaffold';
import { UI } from '../../components/common/uiTokens';
import { calculateMonthlyFinancialSummary } from '../../utils/condominioLogic';

export function ViewReportsScreen() {
  const { payments, expenses } = useApp();
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState<string>(MONTHS_ES_TITLE[now.getMonth()]);
  const [selectedYear, setSelectedYear] = useState<string>(String(now.getFullYear()));

  const summary = calculateMonthlyFinancialSummary(
    payments,
    expenses,
    selectedMonth,
    selectedYear
  );

  return (
    <AppScaffold
      title="Reportes Financieros"
      showBack
      actions={
        <button
          type="button"
          onClick={() => window.print()}
          aria-label="Imprimir o guardar reporte PDF"
          title="Imprimir / Guardar PDF"
          className={`${UI.btnSecondary} !min-h-[40px] !py-1.5 !px-3 print:hidden`}
        >
          <Printer className="w-4 h-4" />
          <span className="hidden sm:inline">Imprimir PDF</span>
        </button>
      }
    >
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-4xl mx-auto space-y-6">
        {/* Period Filter */}
        <div className={`${UI.card} p-4 grid grid-cols-2 gap-4 print:hidden`}>
          <div>
            <label htmlFor="fin-rep-month" className={UI.label}>
              Mes
            </label>
            <select
              id="fin-rep-month"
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
            <label htmlFor="fin-rep-year" className={UI.label}>
              Año
            </label>
            <select
              id="fin-rep-year"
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

        {/* Printable Report Sheet */}
        <div className={`${UI.card} p-6 sm:p-8 space-y-8`}>
          {/* Institutional Report Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E5E7E4]">
            <div>
              <p className="text-xs font-medium text-[#9A7228]">{APP_CONSTANTS.appName}</p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#141917] mt-0.5">
                Reporte Financiero Mensual
              </h2>
              <p className="text-xs text-[#55605B] mt-1">{APP_CONSTANTS.associationName}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs text-[#55605B]">Periodo</p>
              <p className="font-display text-base font-semibold text-[#141917] mt-0.5">
                {selectedMonth} {selectedYear}
              </p>
            </div>
          </div>

          {/* Executive Summary Grid */}
          <section className="space-y-3">
            <h3 className={UI.sectionTitle}>Resumen Ejecutivo</h3>
            <div className="rounded-xl border border-[#E5E7E4] bg-[#FAFBF9] divide-y divide-[#E5E7E4] text-sm">
              <div className="px-4 py-3 flex justify-between items-center">
                <span className="text-[#55605B]">Saldo Mes Anterior</span>
                <span className="font-mono tabular-nums font-medium text-[#141917]">
                  ${summary.previousBalance.toFixed(2)}
                </span>
              </div>
              <div className="px-4 py-3 flex justify-between items-center">
                <span className="text-[#15803D] font-medium">(+) Ingresos del Mes</span>
                <span className="font-mono tabular-nums font-semibold text-[#15803D]">
                  ${summary.totalIncomes.toFixed(2)}
                </span>
              </div>
              <div className="px-4 py-3 flex justify-between items-center">
                <span className="text-[#B91C1C] font-medium">(-) Egresos del Mes</span>
                <span className="font-mono tabular-nums font-semibold text-[#B91C1C]">
                  ${summary.totalExpenses.toFixed(2)}
                </span>
              </div>
              <div className="px-4 py-3.5 bg-white rounded-b-xl flex justify-between items-center">
                <span className="font-display font-semibold text-[#141917]">
                  Saldo Final Acumulado
                </span>
                <span
                  className={`font-mono tabular-nums text-lg font-bold ${
                    summary.finalBalance >= 0 ? 'text-[#1B4332]' : 'text-[#B91C1C]'
                  }`}
                >
                  ${summary.finalBalance.toFixed(2)}
                </span>
              </div>
            </div>
          </section>

          {/* Incomes Table */}
          <section className="space-y-3">
            <h3 className={UI.sectionTitle}>Detalle de Ingresos</h3>
            <div className="overflow-x-auto rounded-xl border border-[#E5E7E4]">
              <table className="w-full text-sm">
                <thead className="bg-[#F6F8F6] text-[#55605B] text-xs">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold">Concepto / Residente</th>
                    <th className="text-left px-4 py-3 font-semibold">Método</th>
                    <th className="text-right px-4 py-3 font-semibold">Monto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7E4]">
                  {summary.monthlyIncomes.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-6 text-center text-[#55605B]">
                        Sin ingresos aprobados en este periodo
                      </td>
                    </tr>
                  ) : (
                    summary.monthlyIncomes.map((inc) => (
                      <tr key={inc.id} className="hover:bg-[#FAFBF9]">
                        <td className="px-4 py-3 text-[#141917]">
                          <span className="font-medium">{inc.residentName ?? 'Residente'}</span>
                          <span className="text-[#84908A]"> · </span>
                          <span className="text-[#55605B]">{inc.description ?? 'Cuota'}</span>
                        </td>
                        <td className="px-4 py-3 text-[#55605B]">
                          {inc.paymentMethod ?? 'Transferencia'}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-[#15803D]">
                          ${inc.amount.toFixed(2)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Expenses Table */}
          <section className="space-y-3">
            <h3 className={UI.sectionTitle}>Detalle de Egresos</h3>
            <div className="overflow-x-auto rounded-xl border border-[#E5E7E4]">
              <table className="w-full text-sm">
                <thead className="bg-[#F6F8F6] text-[#55605B] text-xs">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold">Concepto</th>
                    <th className="text-right px-4 py-3 font-semibold">Monto</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7E4]">
                  {summary.monthlyExpenses.length === 0 ? (
                    <tr>
                      <td colSpan={2} className="px-4 py-6 text-center text-[#55605B]">
                        Sin egresos registrados en este periodo
                      </td>
                    </tr>
                  ) : (
                    summary.monthlyExpenses.map((exp) => (
                      <tr key={exp.id} className="hover:bg-[#FAFBF9]">
                        <td className="px-4 py-3 text-[#141917]">
                          <span className="font-medium">{exp.concept}</span>
                          {exp.description ? (
                            <>
                              <span className="text-[#84908A]"> · </span>
                              <span className="text-[#55605B]">{exp.description}</span>
                            </>
                          ) : null}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-[#B91C1C]">
                          ${exp.amount.toFixed(2)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <button
            type="button"
            onClick={() => window.print()}
            className={`${UI.btnPrimary} w-full print:hidden`}
          >
            <Printer className="w-4 h-4" />
            Exportar / Imprimir Reporte PDF
          </button>
        </div>
      </div>
    </AppScaffold>
  );
}
