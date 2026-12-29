import React, { useEffect, useMemo, useState } from 'react';
import { ShieldCheck, Trash2, UserPlus, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types/models';
import { AppScaffold } from '../../components/common/AppScaffold';
import { UI } from '../../components/common/uiTokens';
import {
  getFullName,
  hasDuplicateEmail,
  normalizeEmail,
  validateEmail,
  validateRequired,
} from '../../utils/condominioLogic';

interface ManagedProfileEntry {
  key: string; // "user:<uid>" | "inv:<emailKey>"
  id: string;
  isPending: boolean;
  name: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole;
  unitNumber: string;
  shift: string;
  livesInCondo: boolean;
  isTreasurer: boolean;
}

const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Administrador',
  resident: 'Residente',
  guard: 'Vigilante',
};

export function AdminProfilesScreen() {
  const {
    currentUser,
    users,
    invitations,
    guards,
    createUserProfile,
    updateUserProfile,
    deletePendingInvitation,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'new' | 'modify'>('new');

  // New Profile form state
  const [name, setName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('resident');
  const [unitNumber, setUnitNumber] = useState('');
  const [shift, setShift] = useState('Matutino');
  const [livesInCondo, setLivesInCondo] = useState(true);
  const [isTreasurer, setIsTreasurer] = useState(false);
  const [newErrors, setNewErrors] = useState<Record<string, string>>({});

  // Unified list of active users + pending invitations
  const managedProfiles = useMemo<ManagedProfileEntry[]>(() => {
    const activeEntries: ManagedProfileEntry[] = users.map((u) => {
      const guardDoc = guards.find((g) => g.userId === u.id || g.id === u.profileDocId);
      return {
        key: `user:${u.id}`,
        id: u.id,
        isPending: false,
        name: u.name,
        lastName: u.lastName,
        email: u.email,
        phone: u.phone ?? '',
        role: u.role,
        unitNumber: u.unitNumber ?? '',
        shift: guardDoc?.shift ?? 'Matutino',
        livesInCondo: u.livesInCondo,
        isTreasurer: u.isTreasurer,
      };
    });

    const activeEmails = new Set(users.map((u) => normalizeEmail(u.email)));
    const pendingEntries: ManagedProfileEntry[] = invitations
      .filter((inv) => inv.status === 'pending' && !activeEmails.has(normalizeEmail(inv.email)))
      .map((inv) => ({
        key: `inv:${inv.id}`,
        id: inv.id,
        isPending: true,
        name: inv.name,
        lastName: inv.lastName,
        email: inv.email,
        phone: inv.phone ?? '',
        role: inv.role,
        unitNumber: inv.unitNumber ?? '',
        shift: inv.shift ?? 'Matutino',
        livesInCondo: inv.livesInCondo,
        isTreasurer: inv.isTreasurer,
      }));

    return [...activeEntries, ...pendingEntries];
  }, [users, invitations, guards]);

  const [selectedKey, setSelectedKey] = useState<string>('');
  const selectedProfile =
    managedProfiles.find((p) => p.key === selectedKey) ?? managedProfiles[0] ?? null;

  const [editName, setEditName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('resident');
  const [editUnit, setEditUnit] = useState('');
  const [editShift, setEditShift] = useState('Matutino');
  const [editLivesInCondo, setEditLivesInCondo] = useState(true);
  const [editIsTreasurer, setEditIsTreasurer] = useState(false);

  // Confirmation modal state
  const [confirmModal, setConfirmModal] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    destructive?: boolean;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const syncEditForm = (entry: ManagedProfileEntry | null) => {
    if (!entry) return;
    setSelectedKey(entry.key);
    setEditName(entry.name);
    setEditLastName(entry.lastName);
    setEditPhone(entry.phone);
    setEditRole(entry.role);
    setEditUnit(entry.unitNumber);
    setEditShift(entry.shift);
    setEditLivesInCondo(entry.livesInCondo);
    setEditIsTreasurer(entry.isTreasurer);
  };

  useEffect(() => {
    if (!selectedKey && managedProfiles.length > 0) {
      syncEditForm(managedProfiles[0]);
    }
  }, [managedProfiles, selectedKey]);

  const handleSelectProfile = (key: string) => {
    const match = managedProfiles.find((p) => p.key === key) ?? null;
    syncEditForm(match);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    const nameErr = validateRequired(name, 'Nombre');
    const lastErr = validateRequired(lastName, 'Apellidos');
    const emailErr = validateEmail(email);

    if (nameErr) errs.name = nameErr;
    if (lastErr) errs.lastName = lastErr;
    if (emailErr) {
      errs.email = emailErr;
    } else if (hasDuplicateEmail(email, users, invitations)) {
      errs.email = 'Ya existe un perfil o invitación registrada con este correo.';
    }

    if ((role === 'resident' || (role === 'admin' && livesInCondo)) && !unitNumber.trim()) {
      errs.unitNumber = 'El número de casa es requerido';
    }

    if (Object.keys(errs).length > 0) {
      setNewErrors(errs);
      return;
    }

    const normalizedEmail = normalizeEmail(email);
    setConfirmModal({
      title: 'Confirmar alta de perfil',
      description: `Se dará de alta a ${name.trim()} ${lastName.trim()} (${normalizedEmail}) con el rol de ${ROLE_LABELS[role]}. Al iniciar sesión con Gmail o correo y contraseña, recibirá automáticamente este perfil.`,
      confirmLabel: 'Dar de alta',
      onConfirm: async () => {
        const result = await createUserProfile({
          name: name.trim(),
          lastName: lastName.trim(),
          email: normalizedEmail,
          phone: phone.trim(),
          role,
          unitNumber:
            role === 'resident' || (role === 'admin' && livesInCondo)
              ? unitNumber.trim() || 'S/N'
              : undefined,
          shift: role === 'guard' ? shift : undefined,
          livesInCondo: role === 'resident' ? true : role === 'admin' ? livesInCondo : false,
          isTreasurer: role === 'admin' ? isTreasurer : false,
          isOnDuty: false,
        });

        if (!result.success) {
          showToast(result.error ?? 'No se pudo dar de alta el perfil', 'error');
          return;
        }

        setName('');
        setLastName('');
        setEmail('');
        setPhone('');
        setUnitNumber('');
        setShift('Matutino');
        setIsTreasurer(false);
        setNewErrors({});
        showToast('Perfil dado de alta correctamente en Firebase', 'success');
      },
    });
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProfile) return;

    const isSelf = !selectedProfile.isPending && selectedProfile.id === currentUser?.id;
    if (isSelf && editRole !== 'admin') {
      showToast('No puedes quitarte tu propio rol de administrador.', 'error');
      return;
    }

    setConfirmModal({
      title: 'Confirmar cambios de perfil',
      description: `Se actualizarán los datos de ${selectedProfile.email} con el rol de ${ROLE_LABELS[editRole]}.`,
      confirmLabel: 'Guardar cambios',
      onConfirm: async () => {
        const result = await updateUserProfile(
          selectedProfile.id,
          {
            name: editName.trim() || selectedProfile.name,
            lastName: editLastName.trim() || selectedProfile.lastName,
            phone: editPhone.trim(),
            role: editRole,
            unitNumber:
              editRole === 'resident' || (editRole === 'admin' && editLivesInCondo)
                ? editUnit.trim() || 'S/N'
                : undefined,
            shift: editRole === 'guard' ? editShift : undefined,
            livesInCondo:
              editRole === 'resident' ? true : editRole === 'admin' ? editLivesInCondo : false,
            isTreasurer: editRole === 'admin' ? editIsTreasurer : false,
          },
          selectedProfile.isPending
        );

        if (!result.success) {
          showToast(result.error ?? 'No se pudo actualizar el perfil', 'error');
          return;
        }
        showToast('Perfil actualizado correctamente', 'success');
      },
    });
  };

  const handleDeletePending = () => {
    if (!selectedProfile || !selectedProfile.isPending) return;
    setConfirmModal({
      title: 'Eliminar alta pendiente',
      description: `Se eliminará la invitación pendiente de ${selectedProfile.email}. El usuario ya no podrá iniciar sesión hasta que lo des de alta nuevamente.`,
      confirmLabel: 'Eliminar',
      destructive: true,
      onConfirm: async () => {
        const result = await deletePendingInvitation(selectedProfile.id);
        if (!result.success) {
          showToast(result.error ?? 'No se pudo eliminar la invitación', 'error');
          return;
        }
        setSelectedKey('');
        showToast('Invitación eliminada', 'info');
      },
    });
  };

  const handleConfirmModalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmModal) return;
    setIsSaving(true);
    await confirmModal.onConfirm();
    setIsSaving(false);
    setConfirmModal(null);
  };

  const isEditingSelf =
    selectedProfile !== null && !selectedProfile.isPending && selectedProfile.id === currentUser?.id;

  return (
    <AppScaffold title="Gestión de Perfiles" showBack>
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-2xl mx-auto space-y-5">
        <div role="tablist" className={UI.tabGroup}>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'new'}
            onClick={() => setActiveTab('new')}
            className={activeTab === 'new' ? UI.tabActive : UI.tabInactive}
          >
            <UserPlus className="w-4 h-4" />
            Nuevo perfil
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'modify'}
            onClick={() => {
              setActiveTab('modify');
              if (selectedProfile) syncEditForm(selectedProfile);
            }}
            className={activeTab === 'modify' ? UI.tabActive : UI.tabInactive}
          >
            <Users className="w-4 h-4" />
            Gestionar perfiles ({managedProfiles.length})
          </button>
        </div>

        {activeTab === 'new' ? (
          <form onSubmit={handleCreateSubmit} noValidate className={`${UI.card} p-6 sm:p-8 space-y-4`}>
            <div className="space-y-1 pb-2 border-b border-[#ECEFEB]">
              <h2 className={UI.sectionTitle}>Alta de nuevo usuario</h2>
              <p className={UI.helper}>
                Registra el correo (Gmail o personal) y asigna su rol. El sistema respetará este
                perfil desde su primer inicio de sesión sin duplicar cuentas.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prof-new-name" className={UI.label}>
                  Nombre
                </label>
                <input
                  id="prof-new-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setNewErrors((p) => ({ ...p, name: '' }));
                  }}
                  className={UI.input}
                />
                {newErrors.name && <p className={UI.errorText}>{newErrors.name}</p>}
              </div>
              <div>
                <label htmlFor="prof-new-last" className={UI.label}>
                  Apellidos
                </label>
                <input
                  id="prof-new-last"
                  type="text"
                  value={lastName}
                  onChange={(e) => {
                    setLastName(e.target.value);
                    setNewErrors((p) => ({ ...p, lastName: '' }));
                  }}
                  className={UI.input}
                />
                {newErrors.lastName && <p className={UI.errorText}>{newErrors.lastName}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prof-new-email" className={UI.label}>
                  Correo electrónico (Gmail o personal)
                </label>
                <input
                  id="prof-new-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setNewErrors((p) => ({ ...p, email: '' }));
                  }}
                  placeholder="usuario@gmail.com"
                  className={UI.input}
                />
                {newErrors.email && <p className={UI.errorText}>{newErrors.email}</p>}
              </div>

              <div>
                <label htmlFor="prof-new-phone" className={UI.label}>
                  Teléfono
                </label>
                <input
                  id="prof-new-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="5512345678"
                  className={`${UI.input} font-mono tabular-nums`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="prof-new-role" className={UI.label}>
                Perfil / Rol asignado
              </label>
              <select
                id="prof-new-role"
                value={role}
                onChange={(e) => {
                  const next = e.target.value as UserRole;
                  setRole(next);
                  setNewErrors((p) => ({ ...p, unitNumber: '' }));
                }}
                className={UI.select}
              >
                <option value="resident">Residente</option>
                <option value="guard">Vigilante</option>
                <option value="admin">Administrador</option>
              </select>
            </div>

            {role === 'guard' && (
              <div>
                <label htmlFor="prof-new-shift" className={UI.label}>
                  Turno de vigilancia
                </label>
                <select
                  id="prof-new-shift"
                  value={shift}
                  onChange={(e) => setShift(e.target.value)}
                  className={UI.select}
                >
                  <option value="Matutino">Matutino</option>
                  <option value="Vespertino">Vespertino</option>
                  <option value="Nocturno">Nocturno</option>
                </select>
              </div>
            )}

            {role === 'admin' && (
              <div className={`${UI.subSurface} p-4 space-y-3`}>
                <label className="flex items-start gap-3 text-sm text-[#141917] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={livesInCondo}
                    onChange={(e) => setLivesInCondo(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#1B4332]"
                  />
                  <span>¿Vive en el condominio? (habilita Mis Pagos y registro de cuota)</span>
                </label>
                <label className="flex items-start gap-3 text-sm text-[#141917] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isTreasurer}
                    onChange={(e) => setIsTreasurer(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#9A7228]"
                  />
                  <span>¿Es Tesorero? (autorizado para registrar firma digital)</span>
                </label>
              </div>
            )}

            {(role === 'resident' || (role === 'admin' && livesInCondo)) && (
              <div>
                <label htmlFor="prof-new-unit" className={UI.label}>
                  Número de casa / Unidad
                </label>
                <input
                  id="prof-new-unit"
                  type="text"
                  value={unitNumber}
                  onChange={(e) => {
                    setUnitNumber(e.target.value);
                    setNewErrors((p) => ({ ...p, unitNumber: '' }));
                  }}
                  placeholder="Ej. C-301"
                  className={UI.input}
                />
                {newErrors.unitNumber && <p className={UI.errorText}>{newErrors.unitNumber}</p>}
              </div>
            )}

            <div className="pt-2">
              <button type="submit" className={`${UI.btnPrimary} w-full`}>
                Dar de alta perfil
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleUpdateSubmit} className={`${UI.card} p-6 sm:p-8 space-y-4`}>
            <div className="space-y-1 pb-2 border-b border-[#ECEFEB]">
              <h2 className={UI.sectionTitle}>Editar perfil o asignar rol de administrador</h2>
              <p className={UI.helper}>
                Puedes modificar perfiles activos o invitaciones pendientes, incluyendo asignar o
                cambiar el rol de Administrador, Residente o Vigilante.
              </p>
            </div>

            {managedProfiles.length === 0 ? (
              <p className="text-sm text-[#55605B] py-4">No hay perfiles registrados aún.</p>
            ) : (
              <>
                <div>
                  <label htmlFor="prof-select" className={UI.label}>
                    Seleccionar usuario
                  </label>
                  <select
                    id="prof-select"
                    value={selectedProfile?.key ?? ''}
                    onChange={(e) => handleSelectProfile(e.target.value)}
                    className={UI.select}
                  >
                    {managedProfiles.map((p) => (
                      <option key={p.key} value={p.key}>
                        {getFullName(p)} · {ROLE_LABELS[p.role]} ·{' '}
                        {p.isPending ? 'Pendiente de acceso' : 'Activo'} · {p.email}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedProfile && (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#55605B] py-1">
                      <span className="font-mono text-[#141917]">{selectedProfile.email}</span>
                      <span
                        className={`font-medium ${
                          selectedProfile.isPending || selectedProfile.id.startsWith('u-')
                            ? 'text-[#B45309]'
                            : 'text-[#15803D]'
                        }`}
                      >
                        {selectedProfile.isPending || selectedProfile.id.startsWith('u-')
                          ? 'Pendiente de primer acceso'
                          : 'Cuenta activa en Firebase'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="prof-edit-name" className={UI.label}>
                          Nombre
                        </label>
                        <input
                          id="prof-edit-name"
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className={UI.input}
                        />
                      </div>
                      <div>
                        <label htmlFor="prof-edit-last" className={UI.label}>
                          Apellidos
                        </label>
                        <input
                          id="prof-edit-last"
                          type="text"
                          value={editLastName}
                          onChange={(e) => setEditLastName(e.target.value)}
                          className={UI.input}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="prof-edit-role" className={UI.label}>
                          Rol asignado
                        </label>
                        <select
                          id="prof-edit-role"
                          value={editRole}
                          disabled={isEditingSelf}
                          onChange={(e) => setEditRole(e.target.value as UserRole)}
                          className={`${UI.select} ${isEditingSelf ? 'opacity-65 cursor-not-allowed' : ''}`}
                        >
                          <option value="resident">Residente</option>
                          <option value="guard">Vigilante</option>
                          <option value="admin">Administrador</option>
                        </select>
                        {isEditingSelf && (
                          <p className="text-xs text-[#6B7670] mt-1">
                            No puedes cambiar tu propio rol de administrador.
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="prof-edit-phone" className={UI.label}>
                          Teléfono
                        </label>
                        <input
                          id="prof-edit-phone"
                          type="tel"
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          className={`${UI.input} font-mono tabular-nums`}
                        />
                      </div>
                    </div>

                    {editRole === 'guard' && (
                      <div>
                        <label htmlFor="prof-edit-shift" className={UI.label}>
                          Turno de vigilancia
                        </label>
                        <select
                          id="prof-edit-shift"
                          value={editShift}
                          onChange={(e) => setEditShift(e.target.value)}
                          className={UI.select}
                        >
                          <option value="Matutino">Matutino</option>
                          <option value="Vespertino">Vespertino</option>
                          <option value="Nocturno">Nocturno</option>
                        </select>
                      </div>
                    )}

                    {(editRole === 'resident' || (editRole === 'admin' && editLivesInCondo)) && (
                      <div>
                        <label htmlFor="prof-edit-unit" className={UI.label}>
                          Número de casa / Unidad
                        </label>
                        <input
                          id="prof-edit-unit"
                          type="text"
                          value={editUnit}
                          onChange={(e) => setEditUnit(e.target.value)}
                          className={UI.input}
                        />
                      </div>
                    )}

                    {editRole === 'admin' && (
                      <div className={`${UI.subSurface} p-4 space-y-3`}>
                        <label className="flex items-start gap-3 text-sm text-[#141917] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editLivesInCondo}
                            onChange={(e) => setEditLivesInCondo(e.target.checked)}
                            className="mt-0.5 w-4 h-4 accent-[#1B4332]"
                          />
                          <span>¿Vive en el condominio?</span>
                        </label>
                        <label className="flex items-start gap-3 text-sm text-[#141917] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editIsTreasurer}
                            onChange={(e) => setEditIsTreasurer(e.target.checked)}
                            className="mt-0.5 w-4 h-4 accent-[#9A7228]"
                          />
                          <span>¿Es Tesorero?</span>
                        </label>
                      </div>
                    )}

                    <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                      <button type="submit" className={`${UI.btnPrimary} flex-1`}>
                        Guardar Cambios
                      </button>
                      {selectedProfile.isPending && (
                        <button
                          type="button"
                          onClick={handleDeletePending}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-[#F2CACA] bg-white hover:bg-[#FDF2F2] text-sm font-medium text-[#B91C1C] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Eliminar</span>
                        </button>
                      )}
                    </div>
                  </>
                )}
              </>
            )}
          </form>
        )}
      </div>

      {/* Confirmation Modal */}
      {confirmModal && (
        <div
          className={UI.modalOverlay}
          role="dialog"
          aria-modal="true"
          aria-labelledby="sec-dialog-title"
        >
          <form onSubmit={handleConfirmModalSubmit} className={`${UI.modalCard} max-w-sm p-6 space-y-4`}>
            <div className="flex items-center gap-3">
              <div className={UI.iconBox}>
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h2 id="sec-dialog-title" className="font-display text-lg font-semibold text-[#141917]">
                {confirmModal.title}
              </h2>
            </div>
            <p className="text-sm text-[#55605B] leading-relaxed">{confirmModal.description}</p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setConfirmModal(null)}
                className={UI.btnSecondary}
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className={confirmModal.destructive ? UI.btnDanger : UI.btnPrimary}
              >
                {isSaving ? 'Guardando...' : confirmModal.confirmLabel}
              </button>
            </div>
          </form>
        </div>
      )}
    </AppScaffold>
  );
}
