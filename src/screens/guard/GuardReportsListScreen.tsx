import React from 'react';
import { CheckCircle2, Clock, FileWarning, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppScaffold } from '../../components/common/AppScaffold';
import { UI } from '../../components/common/uiTokens';
import { formatDateTime, sortReportsNewestFirst } from '../../utils/condominioLogic';

export function GuardReportsListScreen() {
  const { currentUser, reports, navigate } = useApp();

  const myReports = sortReportsNewestFirst(
    reports.filter((r) => r.createdBy === currentUser?.id)
  );

  return (
    <AppScaffold
      title="Mis Reportes de Incidencias"
      showBack
      fab={
        <button
          type="button"
          onClick={() => navigate('/guard-upload')}
          aria-label="Subir nuevo reporte"
          className={UI.fab}
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo reporte</span>
        </button>
      }
    >
      <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-4 pb-24">
        {myReports.length === 0 ? (
          <div className={`${UI.card} p-12 text-center space-y-2`}>
            <div className={`${UI.iconBoxMuted} mx-auto`}>
              <FileWarning className="w-5 h-5" />
            </div>
            <p className="font-semibold text-[#141917]">Sin reportes enviados</p>
            <p className="text-sm text-[#55605B]">
              Aún no has registrado incidencias en tu turno.
            </p>
          </div>
        ) : (
          myReports.map((report) => {
            const isResolved = report.status === 'resolved';
            return (
              <article key={report.id} className={`${UI.card} overflow-hidden`}>
                {report.imageUrl && (
                  <img
                    src={report.imageUrl}
                    alt={report.title}
                    className="w-full h-48 object-cover border-b border-[#ECEFEB]"
                  />
                )}
                <div className="p-5 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-semibold text-[#141917] text-base">
                      {report.title}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium shrink-0 ${
                        isResolved ? 'text-[#15803D]' : 'text-[#B45309]'
                      }`}
                    >
                      {isResolved ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Resuelto</span>
                        </>
                      ) : (
                        <>
                          <Clock className="w-3.5 h-3.5" />
                          <span>Pendiente</span>
                        </>
                      )}
                    </span>
                  </div>
                  <p className="text-sm text-[#55605B] leading-relaxed">
                    {report.description}
                  </p>
                  <p className="text-xs text-[#84908A] pt-1 font-mono tabular-nums">
                    Registrado: {formatDateTime(report.createdAt)}
                  </p>
                </div>
              </article>
            );
          })
        )}
      </div>
    </AppScaffold>
  );
}
