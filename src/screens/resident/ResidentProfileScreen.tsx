import React, { useEffect, useState } from 'react';
import { Calendar, Car, Hash, Palette, Phone } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppScaffold } from '../../components/common/AppScaffold';
import { UI } from '../../components/common/uiTokens';
import { normalizeEmail, validatePhone, validateRequired } from '../../utils/condominioLogic';

export function ResidentProfileScreen() {
  const { currentUser, residents, updateResidentProfile, showToast } = useApp();
  const currentResident = currentUser
    ? residents.find(
        (r) =>
          r.userId === currentUser.id ||
          r.id === currentUser.id ||
          r.id === currentUser.profileDocId ||
          (r.email && normalizeEmail(r.email) === normalizeEmail(currentUser.email))
      )
    : undefined;

  const [phone, setPhone] = useState('');
  const [brand, setBrand] = useState('');
  const [year, setYear] = useState('');
  const [color, setColor] = useState('');
  const [plates, setPlates] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!currentResident) return;
    setPhone(currentResident.phone);
    if (currentResident.cars.length > 0) {
      const car = currentResident.cars[0];
      setBrand(car.brand);
      setYear(car.year);
      setColor(car.color);
      setPlates(car.plates);
    }
  }, [currentResident]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    const phoneErr = validatePhone(phone);
    const brandErr = validateRequired(brand, 'Marca');
    const yearErr = validateRequired(year, 'Año');
    const colorErr = validateRequired(color, 'Color');
    const platesErr = validateRequired(plates, 'Placas');

    if (phoneErr) nextErrors.phone = phoneErr;
    if (brandErr) nextErrors.brand = brandErr;
    if (yearErr) nextErrors.year = yearErr;
    if (colorErr) nextErrors.color = colorErr;
    if (platesErr) nextErrors.plates = platesErr;

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    if (currentResident) {
      updateResidentProfile(currentResident.id, phone.trim(), [
        {
          brand: brand.trim(),
          year: year.trim(),
          color: color.trim(),
          plates: plates.trim(),
        },
      ]);
      showToast('Perfil actualizado', 'success');
    }
  };

  return (
    <AppScaffold title="Mi Perfil" showBack>
      <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto">
        <form onSubmit={handleSubmit} noValidate className={`${UI.card} p-6 sm:p-8 space-y-6`}>
          <section className="space-y-4">
            <div className="space-y-1">
              <h2 className={UI.sectionTitle}>Información Personal</h2>
              {currentResident && (
                <p className={UI.helper}>
                  {currentResident.name} · Unidad{' '}
                  <span className="font-mono font-medium text-[#141917]">
                    {currentResident.unitNumber}
                  </span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="prof-phone" className={UI.label}>
                Número de teléfono
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="prof-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setErrors((prev) => ({ ...prev, phone: '' }));
                  }}
                  className={`${UI.inputWithIcon} font-mono tabular-nums`}
                />
              </div>
              {errors.phone && <p className={UI.errorText}>{errors.phone}</p>}
            </div>
          </section>

          <hr className="border-[#ECEFEB]" />

          <section className="space-y-4">
            <div className="space-y-1">
              <h2 className={UI.sectionTitle}>Información del Automóvil</h2>
              <p className={UI.helper}>
                Mantén actualizados los datos de tu vehículo para el control en caseta.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="prof-brand" className={UI.label}>
                  Marca
                </label>
                <div className="relative">
                  <Car className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="prof-brand"
                    type="text"
                    value={brand}
                    onChange={(e) => {
                      setBrand(e.target.value);
                      setErrors((prev) => ({ ...prev, brand: '' }));
                    }}
                    className={UI.inputWithIcon}
                  />
                </div>
                {errors.brand && <p className={UI.errorText}>{errors.brand}</p>}
              </div>

              <div>
                <label htmlFor="prof-year" className={UI.label}>
                  Año
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="prof-year"
                    type="text"
                    value={year}
                    onChange={(e) => {
                      setYear(e.target.value);
                      setErrors((prev) => ({ ...prev, year: '' }));
                    }}
                    className={`${UI.inputWithIcon} font-mono tabular-nums`}
                  />
                </div>
                {errors.year && <p className={UI.errorText}>{errors.year}</p>}
              </div>

              <div>
                <label htmlFor="prof-color" className={UI.label}>
                  Color
                </label>
                <div className="relative">
                  <Palette className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="prof-color"
                    type="text"
                    value={color}
                    onChange={(e) => {
                      setColor(e.target.value);
                      setErrors((prev) => ({ ...prev, color: '' }));
                    }}
                    className={UI.inputWithIcon}
                  />
                </div>
                {errors.color && <p className={UI.errorText}>{errors.color}</p>}
              </div>

              <div>
                <label htmlFor="prof-plates" className={UI.label}>
                  Placas
                </label>
                <div className="relative">
                  <Hash className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="prof-plates"
                    type="text"
                    value={plates}
                    onChange={(e) => {
                      setPlates(e.target.value);
                      setErrors((prev) => ({ ...prev, plates: '' }));
                    }}
                    className={`${UI.inputWithIcon} font-mono uppercase`}
                  />
                </div>
                {errors.plates && <p className={UI.errorText}>{errors.plates}</p>}
              </div>
            </div>
          </section>

          <div className="pt-2">
            <button type="submit" className={`${UI.btnPrimary} w-full`}>
              Guardar cambios
            </button>
          </div>
        </form>
      </div>
    </AppScaffold>
  );
}
