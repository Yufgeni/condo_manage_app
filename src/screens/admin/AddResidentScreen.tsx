import React, { useState } from 'react';
import { Calendar, Car, Hash, Home, Mail, Palette, Phone, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppScaffold } from '../../components/common/AppScaffold';
import { UI } from '../../components/common/uiTokens';
import {
  hasDuplicateEmail,
  normalizeEmail,
  validateEmail,
  validateRequired,
} from '../../utils/condominioLogic';

export function AddResidentScreen() {
  const { users, invitations, createUserProfile, goBack, showToast } = useApp();
  const [name, setName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [unit, setUnit] = useState('');
  const [carBrand, setCarBrand] = useState('');
  const [carYear, setCarYear] = useState('');
  const [carColor, setCarColor] = useState('');
  const [carPlates, setCarPlates] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    const nameErr = validateRequired(name, 'Nombre');
    const lastNameErr = validateRequired(lastName, 'Apellidos');
    const emailErr = validateEmail(email);
    const unitErr = validateRequired(unit, 'Número de casa');

    if (nameErr) nextErrors.name = nameErr;
    if (lastNameErr) nextErrors.lastName = lastNameErr;
    if (emailErr) {
      nextErrors.email = emailErr;
    } else if (hasDuplicateEmail(email, users, invitations)) {
      nextErrors.email = 'Ya existe un perfil registrado con este correo.';
    }
    if (unitErr) nextErrors.unit = unitErr;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const hasCarInfo = Boolean(
      carBrand.trim() || carYear.trim() || carColor.trim() || carPlates.trim()
    );

    setIsSubmitting(true);
    const result = await createUserProfile({
      name: name.trim(),
      lastName: lastName.trim(),
      email: normalizeEmail(email),
      phone: phone.trim(),
      role: 'resident',
      unitNumber: unit.trim(),
      livesInCondo: true,
      isTreasurer: false,
      cars: hasCarInfo
        ? [
            {
              brand: carBrand.trim() || 'N/A',
              year: carYear.trim() || 'N/A',
              color: carColor.trim() || 'N/A',
              plates: carPlates.trim() || 'S/P',
            },
          ]
        : [],
    });
    setIsSubmitting(false);

    if (!result.success) {
      showToast(result.error ?? 'No se pudo guardar al residente', 'error');
      return;
    }

    showToast('Residente dado de alta exitosamente', 'success');
    goBack();
  };

  return (
    <AppScaffold title="Nuevo Residente" showBack>
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-2xl mx-auto">
        <form onSubmit={handleSubmit} noValidate className={`${UI.card} p-6 sm:p-8 space-y-6`}>
          <section className="space-y-4">
            <h2 className={`${UI.sectionTitle} pb-2 border-b border-[#E5E7E4]`}>Datos Personales</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="res-name" className={UI.label}>
                  Nombre
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="res-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setErrors((prev) => ({ ...prev, name: '' }));
                    }}
                    className={UI.inputWithIcon}
                  />
                </div>
                {errors.name && <p className={UI.errorText}>{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="res-lastname" className={UI.label}>
                  Apellidos
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="res-lastname"
                    type="text"
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      setErrors((prev) => ({ ...prev, lastName: '' }));
                    }}
                    className={UI.inputWithIcon}
                  />
                </div>
                {errors.lastName && <p className={UI.errorText}>{errors.lastName}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="res-email" className={UI.label}>
                  Correo electrónico (acceso / Gmail)
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="res-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrors((prev) => ({ ...prev, email: '' }));
                    }}
                    placeholder="residente@gmail.com"
                    className={UI.inputWithIcon}
                  />
                </div>
                {errors.email && <p className={UI.errorText}>{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="res-phone" className={UI.label}>
                  Teléfono (Opcional)
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="res-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="5512345678"
                    className={`${UI.inputWithIcon} font-mono tabular-nums`}
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="res-unit" className={UI.label}>
                Número de casa
              </label>
              <div className="relative">
                <Home className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="res-unit"
                  type="text"
                  value={unit}
                  onChange={(e) => {
                    setUnit(e.target.value);
                    setErrors((prev) => ({ ...prev, unit: '' }));
                  }}
                  placeholder="Ej. B-204"
                  className={UI.inputWithIcon}
                />
              </div>
              {errors.unit && <p className={UI.errorText}>{errors.unit}</p>}
            </div>
          </section>

          <section className="space-y-4">
            <h2 className={`${UI.sectionTitle} pb-2 border-b border-[#E5E7E4]`}>
              Datos del Automóvil (Opcional)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="car-brand" className={UI.label}>
                  Marca
                </label>
                <div className="relative">
                  <Car className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="car-brand"
                    type="text"
                    value={carBrand}
                    onChange={(e) => setCarBrand(e.target.value)}
                    className={UI.inputWithIcon}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="car-year" className={UI.label}>
                  Modelo (Año)
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="car-year"
                    type="text"
                    value={carYear}
                    onChange={(e) => setCarYear(e.target.value)}
                    className={`${UI.inputWithIcon} font-mono tabular-nums`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="car-color" className={UI.label}>
                  Color
                </label>
                <div className="relative">
                  <Palette className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="car-color"
                    type="text"
                    value={carColor}
                    onChange={(e) => setCarColor(e.target.value)}
                    className={UI.inputWithIcon}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="car-plates" className={UI.label}>
                  Placa
                </label>
                <div className="relative">
                  <Hash className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="car-plates"
                    type="text"
                    value={carPlates}
                    onChange={(e) => setCarPlates(e.target.value)}
                    className={`${UI.inputWithIcon} font-mono uppercase`}
                  />
                </div>
              </div>
            </div>
          </section>

          <button type="submit" disabled={isSubmitting} className={`${UI.btnPrimary} w-full`}>
            {isSubmitting ? 'Guardando...' : 'Guardar Residente'}
          </button>
        </form>
      </div>
    </AppScaffold>
  );
}
