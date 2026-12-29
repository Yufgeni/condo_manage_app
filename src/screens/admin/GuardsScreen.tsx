import React, { useState } from 'react';
import { CheckCircle2, Clock, Plus, Shield } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppScaffold } from '../../components/common/AppScaffold';
import { UI } from '../../components/common/uiTokens';
import {
  hasDuplicateEmail,
  normalizeEmail,
  validateEmail,
  validateRequired,
} from '../../utils/condominioLogic';

export function GuardsScreen() {
  const { guards, users, invitations, createUserProfile, toggleGuardDuty, showToast } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [shift, setShift] = useState('Matutino');
  const [phone, setPhone] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleAddGuard = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    const nameErr = validateRequired(name, 'Nombre');
    const emailErr = validateEmail(email);
    if (nameErr) nextErrors.name = nameErr;
    if (emailErr) {
      nextErrors.email = emailErr;
    } else if (hasDuplicateEmail(email, users, invitations)) {
      nextErrors.email = 'Ya existe un perfil registrado con este correo.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setIsSaving(true);
    const result = await createUserProfile({
      name: name.trim(),
      lastName: lastName.trim(),
      email: normalizeEmail(email),
      phone: phone.trim(),
      role: 'guard',
      shift,
      livesInCondo: false,
      isTreasurer: false,
      isOnDuty: false,
    });
    setIsSaving(false);

    if (!result.success) {
      showToast(result.error ?? 'No se pudo dar de alta al vigilante', 'error');
      return;
    }

    setName('');
    setLastName('');
    setEmail('');
    setPhone('');
    setShift('Matutino');
    setErrors({});
    setModalOpen(false);
    showToast('Vigilante dado de alta correctamente', 'success');
  };

  return (
    <AppScaffold
      title="Vigilantes"
      showBack
      fab={
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          aria-label="Agregar vigilante"
          className={UI.fab}
        >
          <Plus className="w-5 h-5" />
          <span>Nuevo vigilante</span>
        </button>
      }
    >
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-3xl mx-auto space-y-4">
        <p className="text-xs font-medium text-[#55605B] tabular-nums">
          {guards.length} {guards.length === 1 ? 'elemento de seguridad' : 'elementos de seguridad'}
        </p>

        {guards.length === 0 ? (
          <div className={`${UI.card} p-12 text-center text-sm text-[#55605B]`}>
            No hay vigilantes registrados aún. Usa el botón inferior para dar de alta uno.
          </div>
        ) : (
          <div className={`${UI.card} divide-y divide-[#E5E7E4]`}>
            {guards.map((g) => (
              <div key={g.id} className="px-5 py-4 flex items-center gap-4">
                <div className={g.isOnDuty ? UI.iconBox : UI.iconBoxMuted}>
                  <Shield className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-display font-semibold text-sm sm:text-base text-[#141917] truncate">
                    {g.name}
                  </p>
                  <p className="text-xs sm:text-sm text-[#55605B] mt-0.5">
                    Turno {g.shift}
                    {g.phone ? ` · ${g.phone}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleGuardDuty(g.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    g.isOnDuty
                      ? 'border-[#C6DFCF] bg-[#ECF3EF] text-[#15803D] hover:bg-[#DFECE4]'
                      : 'border-[#D4DBD6] bg-white text-[#55605B] hover:bg-[#F3F5F3]'
                  }`}
                >
                  {g.isOnDuty ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <Clock className="w-3.5 h-3.5" />
                  )}
                  {g.isOnDuty ? 'En turno' : 'Fuera de turno'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <div
          className={UI.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-guard-title"
        >
          <form onSubmit={handleAddGuard} noValidate className={`${UI.modalCard} max-w-sm p-6 space-y-4`}>
            <h2 id="add-guard-title" className="font-display text-lg font-semibold text-[#141917]">
              Nuevo Vigilante
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="guard-name" className={UI.label}>
                  Nombre
                </label>
                <input
                  id="guard-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  className={UI.input}
                />
                {errors.name && <p className={UI.errorText}>{errors.name}</p>}
              </div>
              <div>
                <label htmlFor="guard-lastname" className={UI.label}>
                  Apellidos
                </label>
                <input
                  id="guard-lastname"
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className={UI.input}
                />
              </div>
            </div>
            <div>
              <label htmlFor="guard-email" className={UI.label}>
                Correo electrónico (acceso / Gmail)
              </label>
              <input
                id="guard-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors((prev) => ({ ...prev, email: '' }));
                }}
                placeholder="vigilante@gmail.com"
                className={UI.input}
              />
              {errors.email && <p className={UI.errorText}>{errors.email}</p>}
            </div>
            <div>
              <label htmlFor="guard-shift" className={UI.label}>
                Turno
              </label>
              <select
                id="guard-shift"
                value={shift}
                onChange={(e) => setShift(e.target.value)}
                className={UI.select}
              >
                <option value="Matutino">Matutino</option>
                <option value="Vespertino">Vespertino</option>
                <option value="Nocturno">Nocturno</option>
              </select>
            </div>
            <div>
              <label htmlFor="guard-phone" className={UI.label}>
                Teléfono de caseta
              </label>
              <input
                id="guard-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={`${UI.input} font-mono tabular-nums`}
              />
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setModalOpen(false)}
                className={UI.btnSecondary}
              >
                Cancelar
              </button>
              <button type="submit" disabled={isSaving} className={UI.btnPrimary}>
                {isSaving ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        </div>
      )}
    </AppScaffold>
  );
}
