import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Info, Save } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppScaffold } from '../../components/common/AppScaffold';
import { UI } from '../../components/common/uiTokens';

export function SignaturePadScreen() {
  const { currentUser, saveTreasurerSignature, showToast, goBack } = useApp();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasStrokes, setHasStrokes] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#141917';
  }, []);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasStrokes(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStrokes(false);
  };

  const handleSave = () => {
    if (!hasStrokes || !canvasRef.current) {
      showToast('Por favor dibuje su firma antes de guardar', 'error');
      return;
    }
    const dataUrl = canvasRef.current.toDataURL('image/png');
    saveTreasurerSignature(dataUrl);
    showToast('Firma guardada correctamente', 'success');
    goBack();
  };

  return (
    <AppScaffold title="Firma Digital (Tesorería)" showBack>
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-2xl mx-auto space-y-5">
        <div className="bg-[#FBF9F4] border border-[#E6DAC0] rounded-xl p-4 flex items-start gap-3">
          <Info className="w-4 h-4 text-[#9A7228] shrink-0 mt-0.5" />
          <p className="text-sm text-[#4A3E24] leading-relaxed">
            Esta firma autógrafa se incluirá automáticamente en todos los recibos oficiales emitidos por tesorería.
          </p>
        </div>

        {currentUser?.signatureUrl && (
          <div className={`${UI.card} p-5 space-y-2`}>
            <p className="text-xs font-medium text-[#55605B]">Firma activa actual</p>
            <img
              src={currentUser.signatureUrl}
              alt="Firma actual de tesorería"
              className="h-20 object-contain mx-auto"
            />
          </div>
        )}

        <div className="bg-white rounded-xl border border-dashed border-[#BFCAC3] overflow-hidden">
          <canvas
            ref={canvasRef}
            width={720}
            height={320}
            data-testid="signature-canvas"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full h-64 sm:h-72 touch-none cursor-crosshair block bg-white"
          />
          <p className="text-center text-xs text-[#6B7670] py-2.5 border-t border-[#E5E7E4] bg-[#FAFBF9]">
            Dibuja tu firma dentro del recuadro
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={handleClear} className={UI.btnSecondary}>
            <Eraser className="w-4 h-4 text-[#B91C1C]" />
            Limpiar
          </button>
          <button type="button" onClick={handleSave} className={UI.btnPrimary}>
            <Save className="w-4 h-4" />
            Guardar Firma
          </button>
        </div>
      </div>
    </AppScaffold>
  );
}
