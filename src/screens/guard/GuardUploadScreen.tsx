import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppScaffold } from '../../components/common/AppScaffold';
import { ImagePickerWidget } from '../../components/common/ImagePickerWidget';
import { UI } from '../../components/common/uiTokens';

export function GuardUploadScreen() {
  const { currentUser, addReport, showToast, goBack } = useApp();
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Agrega un título para el reporte', 'error');
      return;
    }
    if (!description.trim()) {
      showToast('Agrega una descripción', 'error');
      return;
    }

    addReport({
      title: title.trim(),
      description: description.trim(),
      imageUrl: selectedImageUrl ?? undefined,
      createdBy: currentUser?.id ?? '3',
      authorRole: 'guard',
    });
    showToast('Reporte de incidencia enviado exitosamente', 'success');
    goBack();
  };

  return (
    <AppScaffold title="Subir Reporte" showBack>
      <form
        onSubmit={handleSubmit}
        className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto space-y-5"
      >
        <div className={`${UI.card} p-5 sm:p-6 space-y-4`}>
          <div>
            <h2 className={UI.sectionTitle}>Detalle de la incidencia</h2>
            <p className={`${UI.helper} mt-0.5`}>
              Notifica a la administración sobre novedades durante tu turno.
            </p>
          </div>

          <div>
            <label htmlFor="guard-report-title" className={UI.label}>
              Título de la incidencia *
            </label>
            <input
              id="guard-report-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Luminaria apagada en acceso norte"
              className={UI.input}
            />
          </div>

          <div>
            <label htmlFor="guard-report-desc" className={UI.label}>
              Descripción *
            </label>
            <textarea
              id="guard-report-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe detalladamente la incidencia observada"
              className={UI.textarea}
            />
          </div>
        </div>

        <div className={`${UI.card} p-5 sm:p-6 space-y-3`}>
          <h2 className={UI.sectionTitle}>Evidencia fotográfica (opcional)</h2>
          <ImagePickerWidget
            selectedImageUrl={selectedImageUrl}
            onImageSelected={setSelectedImageUrl}
          />
        </div>

        <button type="submit" className={`${UI.btnPrimary} w-full`}>
          <Send className="w-4 h-4" />
          <span>Enviar reporte</span>
        </button>
      </form>
    </AppScaffold>
  );
}
