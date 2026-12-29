import React, { useState } from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  RefreshCw,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { APP_CONSTANTS } from '../../types/models';
import { validateEmail, validatePassword } from '../../utils/condominioLogic';
import { UI } from '../../components/common/uiTokens';
import entranceImage from '../../assets/images/privada_acacias_entrance_1798521622391.jpg';

export function LoginScreen() {
  const {
    loginWithGoogle,
    loginWithEmail,
    activateAccountWithEmail,
    resendVerificationEmail,
    refreshEmailVerification,
    logout,
    pendingVerificationEmail,
    authNotice,
    clearAuthNotice,
    showToast,
  } = useApp();

  const [authMode, setAuthMode] = useState<'login' | 'activate'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [obscurePassword, setObscurePassword] = useState(true);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isCheckingVerify, setIsCheckingVerify] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    const result = await loginWithGoogle();
    setIsGoogleLoading(false);
    if (!result.success && result.error) {
      showToast(result.error, 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailErr = validateEmail(email);
    const passwordErr = validatePassword(password);
    const confirmErr =
      authMode === 'activate' && password !== confirmPassword
        ? 'Las contraseñas no coinciden'
        : null;

    if (emailErr || passwordErr || confirmErr) {
      setErrors({
        email: emailErr ?? undefined,
        password: passwordErr ?? undefined,
        confirmPassword: confirmErr ?? undefined,
      });
      return;
    }

    setErrors({});
    setIsLoading(true);
    const result =
      authMode === 'login'
        ? await loginWithEmail(email, password)
        : await activateAccountWithEmail(email, password);
    setIsLoading(false);

    if (!result.success && result.error) {
      showToast(result.error, 'error');
    } else if (authMode === 'activate') {
      showToast('Revisa tu correo para verificar tu cuenta antes de ingresar.', 'info');
    }
  };

  const handleCheckVerification = async () => {
    setIsCheckingVerify(true);
    const result = await refreshEmailVerification();
    setIsCheckingVerify(false);
    if (!result.success && result.error) {
      showToast(result.error, 'error');
    }
  };

  const handleResendVerification = async () => {
    const result = await resendVerificationEmail();
    if (!result.success && result.error) {
      showToast(result.error, 'error');
    }
  };

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F8F9F7]">
      {/* Architectural Visual Column (Desktop) */}
      <section className="hidden lg:flex lg:col-span-7 relative overflow-hidden bg-[#142B21]">
        {!imgError ? (
          <img
            src={entranceImage}
            alt="Acceso principal de Privada Acacias"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-[#1B4332] via-[#143326] to-[#0E2219]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D1E17]/88 via-[#0D1E17]/30 to-[#0D1E17]/10" />

        <div className="relative z-10 flex flex-col justify-between w-full p-12 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white/15 backdrop-blur-xs border border-white/20 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <span className="font-display text-base font-semibold tracking-tight">
              {APP_CONSTANTS.appName}
            </span>
          </div>

          <div className="max-w-lg space-y-3">
            <h2 className="font-display text-4xl font-semibold tracking-tight leading-tight text-white">
              Gestión residencial clara, ordenada y segura.
            </h2>
            <p className="text-sm text-white/80 leading-relaxed">
              {APP_CONSTANTS.associationName}
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs text-white/70">
              <span>Tesorería y pagos</span>
              <span aria-hidden="true">·</span>
              <span>Control de accesos</span>
              <span aria-hidden="true">·</span>
              <span>Vigilancia 24/7</span>
            </div>
          </div>
        </div>
      </section>

      {/* Sign-in Form Column */}
      <section className="lg:col-span-5 flex flex-col justify-center bg-white px-6 py-10 sm:px-12 lg:px-14 border-l border-[#E5E7E4]">
        <div className="w-full max-w-sm mx-auto space-y-6">
          {/* Header */}
          <div className="space-y-2">
            <div className="w-11 h-11 rounded-xl bg-[#1B4332] text-white flex items-center justify-center mb-4 lg:hidden">
              <Building2 className="w-6 h-6" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#141917]">
              {APP_CONSTANTS.appName}
            </h1>
            <p className="text-sm text-[#55605B]">
              Inicia sesión con tu correo dado de alta por la administración o con tu cuenta de Gmail.
            </p>
          </div>

          {/* Access / Session Notice */}
          {authNotice && (
            <div
              role="alert"
              className="rounded-xl border border-[#F2CACA] bg-[#FDF2F2] px-4 py-3.5 flex items-start gap-3 text-xs sm:text-sm text-[#8F1D1D]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#B91C1C]" />
              <p className="flex-1 leading-relaxed">{authNotice}</p>
              <button
                type="button"
                onClick={clearAuthNotice}
                aria-label="Cerrar aviso"
                className="p-0.5 rounded text-[#8F1D1D] hover:bg-[#F9E1E1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {pendingVerificationEmail ? (
            <div className="rounded-xl border border-[#DCE5DF] bg-[#F8FAF8] p-5 space-y-4">
              <div className="flex items-start gap-3">
                <div className={UI.iconBox}>
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="space-y-1 min-w-0">
                  <h2 className="font-display text-base font-semibold text-[#141917]">
                    Verifica tu correo electrónico
                  </h2>
                  <p className="text-xs sm:text-sm text-[#55605B] leading-relaxed">
                    Enviamos un enlace de confirmación a{' '}
                    <span className="font-mono text-[#141917] break-all">
                      {pendingVerificationEmail}
                    </span>
                    . Confírmalo para activar tu perfil asignado.
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleCheckVerification}
                  disabled={isCheckingVerify}
                  className={`${UI.btnPrimary} w-full`}
                >
                  <RefreshCw className={`w-4 h-4 ${isCheckingVerify ? 'animate-spin' : ''}`} />
                  <span>{isCheckingVerify ? 'Verificando...' : 'Ya verifiqué mi correo'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleResendVerification}
                  className={`${UI.btnSecondary} w-full`}
                >
                  Reenviar enlace de verificación
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="w-full text-center text-xs font-medium text-[#55605B] hover:text-[#141917] py-1.5 cursor-pointer"
                >
                  Usar otra cuenta
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Primary Firebase Google Authentication */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isGoogleLoading || isLoading}
                  className={`${UI.btnPrimary} w-full h-11`}
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.24-.92 2.29-1.96 2.99v2.48h3.17c1.86-1.71 2.93-4.23 2.93-7.22 0-.42-.04-.84-.23-1.23z"
                    />
                    <path
                      fill="currentColor"
                      d="M12.17 22c2.65 0 4.88-.88 6.5-2.38l-3.17-2.48c-.88.59-2 .94-3.33.94-2.56 0-4.73-1.73-5.51-4.05H3.39v2.55C5.01 19.79 8.33 22 12.17 22z"
                    />
                    <path
                      fill="currentColor"
                      d="M6.66 14.03a5.88 5.88 0 0 1 0-4.06V7.42H3.39a9.89 9.89 0 0 0 0 9.16l3.27-2.55z"
                    />
                    <path
                      fill="currentColor"
                      d="M12.17 5.92c1.44 0 2.74.5 3.76 1.47l2.82-2.82C17.04 2.98 14.82 2 12.17 2 8.33 2 5.01 4.21 3.39 7.42l3.27 2.55c.78-2.32 2.95-4.05 5.51-4.05z"
                    />
                  </svg>
                  <span>{isGoogleLoading ? 'Conectando...' : 'Continuar con Google (Gmail)'}</span>
                </button>
              </div>

              <div className="relative flex items-center">
                <div className="flex-grow border-t border-[#E5E7E4]" />
                <span className="px-3 text-xs text-[#6B7670]">o con tu correo registrado</span>
                <div className="flex-grow border-t border-[#E5E7E4]" />
              </div>

              {/* Mode Switcher: Sign In vs First-Time Activation */}
              <div role="tablist" aria-label="Modo de acceso con correo" className={UI.tabGroup}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === 'login'}
                  onClick={() => {
                    setAuthMode('login');
                    setErrors({});
                  }}
                  className={authMode === 'login' ? UI.tabActive : UI.tabInactive}
                >
                  Iniciar sesión
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={authMode === 'activate'}
                  onClick={() => {
                    setAuthMode('activate');
                    setErrors({});
                  }}
                  className={authMode === 'activate' ? UI.tabActive : UI.tabInactive}
                >
                  Activar cuenta
                </button>
              </div>

              {/* Firebase Email/Password Form */}
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {authMode === 'activate' && (
                  <p className="text-xs text-[#55605B] leading-relaxed bg-[#F8FAF8] border border-[#DCE5DF] rounded-lg px-3.5 py-2.5">
                    Usa esta opción solo después de que el administrador haya dado de alta tu correo
                    en <span className="font-medium text-[#141917]">Perfiles</span> y desees crear
                    una contraseña en lugar de usar Google.
                  </p>
                )}
                <div>
                  <label htmlFor="login-email" className={UI.label}>
                    Correo electrónico
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      placeholder="correo@ejemplo.com"
                      className={`${UI.inputWithIcon} ${
                        errors.email
                          ? 'border-[#B91C1C] focus:border-[#B91C1C] focus:ring-[#B91C1C]/15'
                          : ''
                      }`}
                    />
                  </div>
                  {errors.email && (
                    <p className={UI.errorText} role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="login-password" className={UI.label}>
                    {authMode === 'activate' ? 'Crea tu contraseña' : 'Contraseña'}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-password"
                      type={obscurePassword ? 'password' : 'text'}
                      autoComplete={authMode === 'activate' ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                      }}
                      placeholder="Mínimo 6 caracteres"
                      className={`${UI.inputWithIcon} pr-11 ${
                        errors.password
                          ? 'border-[#B91C1C] focus:border-[#B91C1C] focus:ring-[#B91C1C]/15'
                          : ''
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setObscurePassword((prev) => !prev)}
                      aria-label={obscurePassword ? 'Mostrar contraseña' : 'Ocultar contraseña'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-[#6B7670] hover:text-[#141917] transition-colors cursor-pointer"
                    >
                      {obscurePassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p className={UI.errorText} role="alert">
                      {errors.password}
                    </p>
                  )}
                </div>

                {authMode === 'activate' && (
                  <div>
                    <label htmlFor="login-confirm-password" className={UI.label}>
                      Confirmar contraseña
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="login-confirm-password"
                        type={obscurePassword ? 'password' : 'text'}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value);
                          if (errors.confirmPassword) {
                            setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                          }
                        }}
                        placeholder="Repite tu contraseña"
                        className={`${UI.inputWithIcon} ${
                          errors.confirmPassword
                            ? 'border-[#B91C1C] focus:border-[#B91C1C] focus:ring-[#B91C1C]/15'
                            : ''
                        }`}
                      />
                    </div>
                    {errors.confirmPassword && (
                      <p className={UI.errorText} role="alert">
                        {errors.confirmPassword}
                      </p>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading || isGoogleLoading}
                  className={`${UI.btnSecondary} w-full h-11`}
                >
                  {isLoading
                    ? authMode === 'activate'
                      ? 'Activando cuenta...'
                      : 'Iniciando sesión...'
                    : authMode === 'activate'
                      ? 'Crear contraseña y verificar correo'
                      : 'Iniciar sesión con correo'}
                </button>
              </form>
            </>
          )}

          {/* Access Policy Note */}
          <div className="pt-5 border-t border-[#E5E7E4]">
            <p className="text-xs text-[#55605B] leading-relaxed">
              Acceso exclusivo para usuarios dados de alta por la administración. Tu perfil
              (Administrador, Residente o Vigilante) se asigna automáticamente con tu correo
              registrado.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
