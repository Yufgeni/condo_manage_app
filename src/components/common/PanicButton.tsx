import React, { useState } from 'react';
import { AlertTriangle, PhoneCall } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UI } from './uiTokens';

export function PanicButton() {
  const { showToast } = useApp();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleCall = () => {
    setConfirmOpen(false);
    showToast('Llamada de emergencia al 911 iniciada', 'error');
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        aria-label="BOTÓN DE PÁNICO (911)"
        title="Emergencia 911"
        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg border border-[#F3D1D1] bg-[#FDF6F6] hover:bg-[#FCEAEA] text-[#B91C1C] text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]/40"
      >
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>911</span>
      </button>

      {confirmOpen && (
        <div
          className={UI.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="panic-dialog-title"
        >
          <div className={`${UI.modalCard} max-w-sm p-6`}>
            <div className="flex items-center gap-3 mb-3">
              <div className={UI.iconBoxDanger}>
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h2 id="panic-dialog-title" className="font-display text-lg font-semibold text-[#141917]">
                Emergencia 911
              </h2>
            </div>
            <p className="text-sm text-[#55605B] mb-6 leading-relaxed">
              ¿Deseas iniciar una llamada directa al servicio de emergencias 911 en este momento?
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className={UI.btnSecondary}
              >
                Cancelar
              </button>
              <a
                href="tel:911"
                onClick={handleCall}
                className={UI.btnDanger}
              >
                <PhoneCall className="w-4 h-4" />
                Llamar al 911
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
