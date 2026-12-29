import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppScaffold } from '../../components/common/AppScaffold';
import { UI } from '../../components/common/uiTokens';
import {
  formatTimeHHMM,
  getMonthCalendarDays,
  getMonthLabel,
  isSameDay,
  normalizeEmail,
} from '../../utils/condominioLogic';

const WEEKDAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export function ResidentVisitorCalendarScreen({ residentId }: { residentId: string }) {
  const { visitors, residents } = useApp();
  const today = new Date();
  const [selectedDay, setSelectedDay] = useState<Date>(today);
  const [viewYear, setViewYear] = useState<number>(today.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(today.getMonth());

  const resident = residents.find((r) => r.id === residentId || r.userId === residentId);
  const residentEmailLower = resident?.email ? normalizeEmail(resident.email) : '';
  const residentVisitors = visitors.filter(
    (v) =>
      v.residentId === residentId ||
      (resident && (v.residentId === resident.id || v.residentId === resident.userId)) ||
      (residentEmailLower && v.residentEmail && normalizeEmail(v.residentEmail) === residentEmailLower)
  );
  const cells = getMonthCalendarDays(viewYear, viewMonth);
  const selectedDayVisitors = residentVisitors.filter((v) =>
    isSameDay(new Date(v.entryAt), selectedDay)
  );

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <AppScaffold title="Calendario de Visitas" showBack>
      <div className="p-4 sm:p-6 lg:p-8 space-y-5 max-w-2xl mx-auto">
        {resident && (
          <p className="text-sm text-[#55605B]">
            Residente:{' '}
            <span className="font-semibold text-[#141917]">{resident.name}</span>{' '}
            <span className="font-mono text-xs text-[#1B4332]">
              ({resident.unitNumber})
            </span>
          </p>
        )}

        {/* Calendar Card */}
        <div className={`${UI.card} p-5`}>
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={prevMonth}
              aria-label="Mes anterior"
              className="p-2 rounded-lg hover:bg-[#F3F5F3] text-[#55605B] hover:text-[#141917] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="font-display font-semibold text-[#141917] text-base capitalize">
              {getMonthLabel(viewYear, viewMonth)}
            </h2>
            <button
              type="button"
              onClick={nextMonth}
              aria-label="Mes siguiente"
              className="p-2 rounded-lg hover:bg-[#F3F5F3] text-[#55605B] hover:text-[#141917] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-[#55605B] mb-2">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-1">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {cells.map((cell, idx) => {
              const isSelected = isSameDay(cell.date, selectedDay);
              const isToday = isSameDay(cell.date, today);
              const hasVisitors = residentVisitors.some((v) =>
                isSameDay(new Date(v.entryAt), cell.date)
              );

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSelectedDay(cell.date);
                    setViewYear(cell.date.getFullYear());
                    setViewMonth(cell.date.getMonth());
                  }}
                  aria-label={`Día ${cell.date.getDate()} de ${getMonthLabel(
                    cell.date.getFullYear(),
                    cell.date.getMonth()
                  )}`}
                  className={`relative h-10 w-10 mx-auto rounded-lg flex items-center justify-center text-sm font-mono tabular-nums transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#1B4332] text-white font-semibold'
                      : isToday
                      ? 'bg-[#ECF3EF] text-[#1B4332] font-semibold border border-[#1B4332]/30'
                      : cell.inCurrentMonth
                      ? 'text-[#141917] hover:bg-[#F3F5F3]'
                      : 'text-[#B8C2BC] hover:bg-[#F8F9F7]'
                  }`}
                >
                  <span className={hasVisitors ? '-translate-y-0.5' : ''}>
                    {cell.date.getDate()}
                  </span>
                  {hasVisitors && (
                    <span
                      className={`absolute bottom-1 w-1.5 h-1.5 rounded-full ${
                        isSelected ? 'bg-white' : 'bg-[#1B4332]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Visitors */}
        <div className="space-y-3">
          {selectedDayVisitors.length === 0 ? (
            <div className={`${UI.card} p-10 text-center text-sm text-[#55605B]`}>
              no hubo visitas registradas
            </div>
          ) : (
            <div className={`${UI.card} divide-y divide-[#ECEFEB] overflow-hidden`}>
              {selectedDayVisitors.map((visitor) => (
                <div
                  key={visitor.id}
                  className="px-4 sm:px-5 py-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#141917] text-sm sm:text-base truncate">
                      {visitor.name}
                    </p>
                    <p className="text-xs sm:text-sm text-[#55605B] mt-0.5">
                      {visitor.carBrand}
                      {visitor.carColor ? ` - ${visitor.carColor}` : ''}{' '}
                      <span className="font-mono font-medium text-[#141917]">
                        [{visitor.carPlates}]
                      </span>
                    </p>
                  </div>
                  <span className="font-mono tabular-nums text-sm font-medium text-[#55605B] shrink-0">
                    {formatTimeHHMM(visitor.entryAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppScaffold>
  );
}
