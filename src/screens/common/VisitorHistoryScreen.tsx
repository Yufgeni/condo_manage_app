import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Car,
  CheckCircle2,
  Clock,
  Eye,
  Home,
  MessageCircle,
  Shield,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { VisitorModel } from '../../types/models';
import { AppScaffold } from '../../components/common/AppScaffold';
import { UI } from '../../components/common/uiTokens';
import {
  filterVisitorsByDateRange,
  formatDateTime,
  matchesResidentRecord,
} from '../../utils/condominioLogic';

function toInputDateValue(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseInputDate(val: string): Date {
  const [y, m, d] = val.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function VisitorHistoryScreen() {
  const { currentUser, visitors, residents } = useApp();

  const today = useMemo(() => new Date(), []);
  const sevenDaysAgo = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d;
  }, []);

  const [startDateStr, setStartDateStr] = useState(toInputDateValue(sevenDaysAgo));
  const [endDateStr, setEndDateStr] = useState(toInputDateValue(today));
  const [previewVisitor, setPreviewVisitor] = useState<VisitorModel | null>(null);

  const isResident = currentUser?.role === 'resident';

  const filteredVisitors = useMemo(() => {
    const start = parseInputDate(startDateStr);
    const end = parseInputDate(endDateStr);
    const scopedVisitors =
      isResident && currentUser
        ? visitors.filter((v) => matchesResidentRecord(v, currentUser))
        : visitors;
    return filterVisitorsByDateRange(scopedVisitors, start, end);
  }, [visitors, startDateStr, endDateStr, isResident, currentUser]);

  const getResidentInfo = (visitor: VisitorModel) => {
    const res = residents.find(
      (r) => r.id === visitor.residentId || r.userId === visitor.residentId
    );
    return {
      name: res?.name ?? 'Residente',
      unit: visitor.unitNumber ?? res?.unitNumber ?? 'S/N',
    };
  };

  const buildWhatsAppUrl = (visitor: VisitorModel) => {
    const info = getResidentInfo(visitor);
    const lines = [
      `*Privada Acacias - Registro de Acceso*`,
      `Visitante: ${visitor.name}`,
      `Unidad: ${info.unit} (${info.name})`,
      `Vehículo: ${visitor.carBrand} ${visitor.carModel} • Placas: ${visitor.carPlates}`,
      `Entrada: ${formatDateTime(visitor.entryAt)}`,
      `Salida: ${visitor.exitAt ? formatDateTime(visitor.exitAt) : 'En el condominio'}`,
    ];
    if (visitor.guardName) lines.push(`Vigilante: ${visitor.guardName}`);
    return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const title =
    currentUser?.role === 'guard' ? 'Bitácora de Accesos' : 'Historial de Accesos';

  return (
    <AppScaffold title={title} showBack>
      <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-5">
        {/* Date range filters */}
        <div className={`${UI.card} p-5`}>
          <div className="flex items-center gap-2 mb-3.5 text-sm font-semibold text-[#141917]">
            <Calendar className="w-4 h-4 text-[#1B4332]" />
            <span>Filtrar por rango de fechas</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="history-start-date" className={UI.label}>
                Desde
              </label>
              <input
                id="history-start-date"
                type="date"
                value={startDateStr}
                onChange={(e) => setStartDateStr(e.target.value)}
                className={`${UI.input} font-mono tabular-nums`}
              />
            </div>
            <div>
              <label htmlFor="history-end-date" className={UI.label}>
                Hasta
              </label>
              <input
                id="history-end-date"
                type="date"
                value={endDateStr}
                onChange={(e) => setEndDateStr(e.target.value)}
                className={`${UI.input} font-mono tabular-nums`}
              />
            </div>
          </div>
        </div>

        {/* Results summary */}
        <div className="flex items-center justify-between px-1">
          <p className="text-xs font-medium text-[#55605B]">
            <span className="font-mono tabular-nums text-[#141917]">
              {filteredVisitors.length}
            </span>{' '}
            {filteredVisitors.length === 1 ? 'acceso encontrado' : 'accesos encontrados'}
          </p>
        </div>

        {filteredVisitors.length === 0 ? (
          <div className={`${UI.card} p-12 text-center text-[#55605B] text-sm`}>
            No se encontraron registros de acceso en el rango seleccionado.
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredVisitors.map((visitor) => {
              const info = getResidentInfo(visitor);
              const isActive = !visitor.exitAt;

              return (
                <div key={visitor.id} className={`${UI.card} p-5 space-y-3.5`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-[#141917] text-base truncate">
                        {visitor.name}
                      </h3>
                      <p className="text-xs text-[#55605B] flex items-center gap-1.5 mt-1">
                        <Home className="w-3.5 h-3.5 text-[#1B4332] shrink-0" />
                        <span>
                          Unidad{' '}
                          <strong className="font-mono text-[#141917]">{info.unit}</strong> ·{' '}
                          {info.name}
                        </span>
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium shrink-0 ${
                        isActive ? 'text-[#15803D]' : 'text-[#55605B]'
                      }`}
                    >
                      {isActive ? (
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{isActive ? 'En el condominio' : 'Finalizada'}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#55605B] border-t border-[#ECEFEB] pt-3">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                      <span>
                        <strong className="text-[#2C3531]">Entrada:</strong>{' '}
                        <span className="font-mono tabular-nums">
                          {formatDateTime(visitor.entryAt)}
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#84908A] shrink-0" />
                      <span>
                        <strong className="text-[#2C3531]">Salida:</strong>{' '}
                        <span className="font-mono tabular-nums">
                          {visitor.exitAt ? formatDateTime(visitor.exitAt) : 'Pendiente'}
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Car className="w-3.5 h-3.5 text-[#84908A] shrink-0" />
                      <span>
                        {visitor.carBrand} {visitor.carModel !== 'N/A' ? visitor.carModel : ''}{' '}
                        <span className="font-mono font-medium text-[#141917]">
                          [{visitor.carPlates}]
                        </span>
                      </span>
                    </div>
                    {visitor.guardName && (
                      <div className="flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-[#84908A] shrink-0" />
                        <span>Vigilante: {visitor.guardName}</span>
                      </div>
                    )}
                  </div>

                  {visitor.comments && (
                    <p className="text-xs text-[#55605B] border-t border-[#ECEFEB] pt-2.5">
                      <span className="font-medium text-[#2C3531]">Comentarios:</span>{' '}
                      {visitor.comments}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    {visitor.idImageUrl && (
                      <button
                        type="button"
                        onClick={() => setPreviewVisitor(visitor)}
                        className={`${UI.btnSecondary} min-h-[38px] py-1.5 px-3.5 text-xs`}
                      >
                        <Eye className="w-3.5 h-3.5 text-[#1B4332]" />
                        Ver identificación
                      </button>
                    )}
                    <a
                      href={buildWhatsAppUrl(visitor)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${UI.btnSecondary} min-h-[38px] py-1.5 px-3.5 text-xs text-[#1B4332] border-[#1B4332]/25 hover:bg-[#ECF3EF]`}
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Compartir por WhatsApp
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ID Preview Dialog */}
      {previewVisitor && (
        <div
          className={UI.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="visitor-id-preview-title"
        >
          <div className={`${UI.modalCard} max-w-md`}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#ECEFEB]">
              <h2 id="visitor-id-preview-title" className="font-display font-semibold text-[#141917] text-sm">
                Identificación de {previewVisitor.name}
              </h2>
              <button
                type="button"
                onClick={() => setPreviewVisitor(null)}
                aria-label="Cerrar"
                className="p-1.5 rounded-lg hover:bg-[#F3F5F3] text-[#55605B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">
              {previewVisitor.idImageUrl && (
                <img
                  src={previewVisitor.idImageUrl}
                  alt={`Identificación de ${previewVisitor.name}`}
                  className="w-full max-h-80 object-contain rounded-lg border border-[#E5E7E4] bg-[#F8F9F7]"
                />
              )}
            </div>
            <div className="px-5 py-3.5 bg-[#F8F9F7] border-t border-[#ECEFEB] flex items-center justify-between gap-2">
              <a
                href={buildWhatsAppUrl(previewVisitor)}
                target="_blank"
                rel="noopener noreferrer"
                className={`${UI.btnPrimary} min-h-[38px] py-1.5 px-3.5 text-xs`}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setPreviewVisitor(null)}
                className={`${UI.btnGhost} min-h-[38px] py-1.5 px-3.5 text-xs`}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </AppScaffold>
  );
}
