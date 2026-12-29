import React, { useState } from 'react';
import { Camera, CheckCircle2, Clock, ListChecks } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppScaffold } from '../../components/common/AppScaffold';
import { ImagePickerWidget } from '../../components/common/ImagePickerWidget';
import { UI } from '../../components/common/uiTokens';
import { formatDateDDMMYYYY, sortReportsNewestFirst } from '../../utils/condominioLogic';

export function AdminReportsScreen() {
  const { currentUser, reports, addReport, toggleReportStatus, showToast } = useApp();
  const [activeTab, setActiveTab] = useState<'create' | 'manage'>('create');
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const sortedReports = sortReportsNewestFirst(reports);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      showToast('Completa título y descripción', 'error');
      return;
    }

    addReport({
      title: title.trim(),
      description: description.trim(),
      imageUrl: selectedImageUrl ?? undefined,
      createdBy: currentUser?.id ?? '1',
      authorRole: 'admin',
    });

    setTitle('');
    setDescription('');
    setSelectedImageUrl(null);
    showToast('Reporte enviado exitosamente', 'success');
    setActiveTab('manage');
  };

  return (
    <AppScaffold title="Gestión de Reportes" showBack>
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-3xl mx-auto space-y-5">
        <div role="tablist" className={UI.tabGroup}>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'create'}
            onClick={() => setActiveTab('create')}
            className={activeTab === 'create' ? UI.tabActive : UI.tabInactive}
          >
            <Camera className="w-4 h-4" />
            Crear
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'manage'}
            onClick={() => setActiveTab('manage')}
            className={activeTab === 'manage' ? UI.tabActive : UI.tabInactive}
          >
            <ListChecks className="w-4 h-4" />
            <span>Gestionar</span>
            <span className="font-mono tabular-nums text-xs text-[#6B7670]">
              {sortedReports.length}
            </span>
          </button>
        </div>

        {activeTab === 'create' ? (
          <form onSubmit={handleSubmit} className={`${UI.card} p-6 sm:p-8 space-y-6`}>
            <div className="space-y-2.5">
              <h2 className={UI.sectionTitle}>Adjuntar imagen</h2>
              <ImagePickerWidget
                selectedImageUrl={selectedImageUrl}
                onImageSelected={setSelectedImageUrl}
              />
            </div>

            <div className="space-y-4">
              <h2 className={UI.sectionTitle}>Detalles del reporte</h2>
              <div>
                <label htmlFor="admin-rep-title" className={UI.label}>
                  Título (ej: Fuga de agua)
                </label>
                <input
                  id="admin-rep-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Describe brevemente la incidencia"
                  className={UI.input}
                />
              </div>

              <div>
                <label htmlFor="admin-rep-desc" className={UI.label}>
                  Descripción
                </label>
                <textarea
                  id="admin-rep-desc"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe la incidencia con detalle"
                  className={UI.textarea}
                />
              </div>
            </div>

            <button type="submit" className={`${UI.btnPrimary} w-full`}>
              Enviar Reporte
            </button>
          </form>
        ) : sortedReports.length === 0 ? (
          <div className={`${UI.card} p-12 text-center text-sm text-[#55605B]`}>
            No hay reportes registrados.
          </div>
        ) : (
          <div className="space-y-4">
            {sortedReports.map((report) => {
              const isResolved = report.status === 'resolved';
              return (
                <article key={report.id} className={`${UI.card} overflow-hidden`}>
                  {report.imageUrl && (
                    <img
                      src={report.imageUrl}
                      alt={report.title}
                      className="h-52 w-full object-cover bg-[#F3F5F3] border-b border-[#E5E7E4]"
                    />
                  )}
                  <div className="p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <h3 className="font-display font-semibold text-base text-[#141917]">
                          {report.title}
                        </h3>
                        <p className="text-xs text-[#55605B] tabular-nums">
                          {report.authorRole === 'guard' ? 'Reporte Vigilancia' : 'Reporte Admin'} ·{' '}
                          {formatDateDDMMYYYY(report.createdAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          toggleReportStatus(report.id);
                          showToast(
                            isResolved ? 'Marcado como pendiente' : 'Reporte marcado como resuelto',
                            'success'
                          );
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
                          isResolved
                            ? 'border-[#C6DFCF] bg-[#ECF3EF] text-[#15803D] hover:bg-[#DFECE4]'
                            : 'border-[#E6DAC0] bg-[#FBF9F4] text-[#B45309] hover:bg-[#F5EEDC]'
                        }`}
                      >
                        {isResolved ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        {isResolved ? 'Resuelto' : 'Pendiente'}
                      </button>
                    </div>
                    <p className="text-sm text-[#3F4B45] leading-relaxed">{report.description}</p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </AppScaffold>
  );
}
