import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { FIREBASE_PROJECT_ID, FIRESTORE_DATABASE_ID } from '../../firebase';
import { UI } from './uiTokens';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
  isQuotaError: boolean;
  isPermissionError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = {
      hasError: false,
      message: '',
      isQuotaError: false,
      isPermissionError: false,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const raw = error?.message || 'Ocurrió un error inesperado';
    const isQuotaError = /Quota exceeded/i.test(raw);
    const isPermissionError = /Missing or insufficient permissions/i.test(raw);
    return {
      hasError: true,
      message: raw,
      isQuotaError,
      isPermissionError,
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const upgradeUrl = `https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/firestore/databases/${FIRESTORE_DATABASE_ID}/data?openUpgradeDialog=true`;

    return (
      <div className="min-h-screen bg-[#F8F9F7] flex items-center justify-center p-6">
        <div className={`${UI.card} max-w-md w-full p-6 sm:p-8 space-y-5`}>
          <div className="flex items-center gap-3.5">
            <div className={UI.iconBoxDanger}>
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-lg font-semibold text-[#141917]">
                {this.state.isQuotaError
                  ? 'Límite diario de base de datos alcanzado'
                  : this.state.isPermissionError
                  ? 'Permiso denegado en Firestore'
                  : 'Ocurrió un problema'}
              </h1>
              <p className={UI.helper}>Privada Acacias</p>
            </div>
          </div>

          <p className="text-sm text-[#55605B] leading-relaxed">
            {this.state.isQuotaError
              ? 'Se alcanzó la cuota gratuita diaria de Firestore. La cuota se restablece al día siguiente a medianoche (hora del Pacífico).'
              : this.state.isPermissionError
              ? 'Tu cuenta no cuenta con los permisos necesarios para completar esta operación en la base de datos.'
              : 'No fue posible completar la operación solicitada. Intenta recargar la aplicación.'}
          </p>

          {this.state.isQuotaError && (
            <a
              href={upgradeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-xs font-medium text-[#1B4332] hover:underline"
            >
              Revisar cuota en Firebase Console
            </a>
          )}

          <button
            type="button"
            onClick={() => window.location.reload()}
            className={`${UI.btnPrimary} w-full`}
          >
            <RotateCcw className="w-4 h-4" />
            <span>Recargar aplicación</span>
          </button>
        </div>
      </div>
    );
  }
}
