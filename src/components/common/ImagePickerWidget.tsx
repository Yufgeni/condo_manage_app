import React, { useRef } from 'react';
import { Camera, Image as ImageIcon, Images } from 'lucide-react';
import { UI } from './uiTokens';
import { BLUEPRINT_LIMITS } from '../../services/firestoreValidation';

interface ImagePickerWidgetProps {
  selectedImageUrl: string | null;
  onImageSelected: (dataUrl: string) => void;
}

function compressImageDataUrl(rawDataUrl: string): Promise<string> {
  if (rawDataUrl.length <= BLUEPRINT_LIMITS.mediaDataUrlMaxLength) {
    return Promise.resolve(rawDataUrl);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 960;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl.slice(0, BLUEPRINT_LIMITS.mediaDataUrlMaxLength));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      let compressed = canvas.toDataURL('image/jpeg', 0.72);
      if (compressed.length > BLUEPRINT_LIMITS.mediaDataUrlMaxLength) {
        compressed = canvas.toDataURL('image/jpeg', 0.5);
      }
      resolve(compressed);
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

export function ImagePickerWidget({
  selectedImageUrl,
  onImageSelected,
}: ImagePickerWidgetProps) {
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const safeUrl = await compressImageDataUrl(reader.result);
        onImageSelected(safeUrl);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-3">
      {selectedImageUrl ? (
        <div className="rounded-xl overflow-hidden border border-[#E5E7E4] bg-[#F3F5F3]">
          <img
            src={selectedImageUrl}
            alt="Imagen seleccionada"
            className="h-52 w-full object-cover"
          />
        </div>
      ) : (
        <div className="h-44 w-full rounded-xl bg-[#F6F8F6] border border-dashed border-[#CBD4CE] flex flex-col items-center justify-center text-[#55605B] gap-2">
          <div className="w-11 h-11 rounded-lg bg-white border border-[#E5E7E4] flex items-center justify-center text-[#6B7670]">
            <ImageIcon className="w-5 h-5" />
          </div>
          <span className="text-sm font-medium text-[#2C3531]">Sin archivo adjunto</span>
          <span className="text-xs text-[#6B7670]">Toma una foto o selecciona desde tu galería</span>
        </div>
      )}

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Seleccionar foto desde cámara"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Seleccionar foto desde galería"
      />

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => cameraInputRef.current?.click()}
          className={UI.btnSecondary}
        >
          <Camera className="w-4 h-4 text-[#1B4332]" />
          <span>Cámara</span>
        </button>
        <button
          type="button"
          onClick={() => galleryInputRef.current?.click()}
          className={UI.btnSecondary}
        >
          <Images className="w-4 h-4 text-[#1B4332]" />
          <span>Galería</span>
        </button>
      </div>
    </div>
  );
}
