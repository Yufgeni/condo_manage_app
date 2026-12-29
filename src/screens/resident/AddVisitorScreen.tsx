import React, { useState } from 'react';
import { Car, Footprints, Hash, Palette, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppScaffold } from '../../components/common/AppScaffold';
import { UI } from '../../components/common/uiTokens';
import { validateRequired } from '../../utils/condominioLogic';

export function AddVisitorScreen() {
  const { currentUser, addVisitor, goBack, showToast } = useApp();
  const [name, setName] = useState('');
  const [isPeatonal, setIsPeatonal] = useState(false);
  const [carBrand, setCarBrand] = useState('');
  const [carModel, setCarModel] = useState('');
  const [carColor, setCarColor] = useState('');
  const [carPlates, setCarPlates] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    const nameErr = validateRequired(name, 'Nombre completo');
    if (nameErr) nextErrors.name = nameErr;

    if (!isPeatonal) {
      const brandErr = validateRequired(carBrand, 'Marca del Automóvil');
      const colorErr = validateRequired(carColor, 'Color');
      const platesErr = validateRequired(carPlates, 'Placas');
      if (brandErr) nextErrors.carBrand = brandErr;
      if (colorErr) nextErrors.carColor = colorErr;
      if (platesErr) nextErrors.carPlates = platesErr;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    addVisitor({
      residentId: currentUser?.id ?? '2',
      unitNumber: currentUser?.unitNumber ?? 'A-101',
      name: name.trim(),
      carBrand: isPeatonal ? 'PEATONAL' : carBrand.trim(),
      carModel: isPeatonal ? '' : carModel.trim(),
      carColor: isPeatonal ? '' : carColor.trim(),
      carPlates: isPeatonal ? 'N/A' : carPlates.trim(),
      entryAt: new Date().toISOString(),
      exitAt: null,
    });
    showToast('Visita registrada exitosamente', 'success');
    goBack();
  };

  return (
    <AppScaffold title="Registrar Visitante" showBack>
      <div className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto">
        <form onSubmit={handleSubmit} noValidate className={`${UI.card} p-6 sm:p-8 space-y-6`}>
          <div className="space-y-1">
            <h2 className={UI.sectionTitle}>Datos del Visitante</h2>
            <p className={UI.helper}>
              Autoriza el ingreso de tu visita para agilizar el registro en caseta.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="vis-name" className={UI.label}>
                Nombre completo
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="vis-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  placeholder="Ej. Laura Hernández"
                  className={UI.inputWithIcon}
                />
              </div>
              {errors.name && <p className={UI.errorText}>{errors.name}</p>}
            </div>

            <label
              className={`${UI.subSurface} flex items-center gap-3 px-4 py-3 cursor-pointer text-sm font-medium text-[#141917]`}
            >
              <input
                type="checkbox"
                checked={isPeatonal}
                onChange={(e) => setIsPeatonal(e.target.checked)}
                className="w-4 h-4 accent-[#1B4332] rounded cursor-pointer"
              />
              <Footprints className="w-4 h-4 text-[#55605B] shrink-0" />
              <span>Acceso peatonal (sin vehículo)</span>
            </label>

            {!isPeatonal && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label htmlFor="vis-brand" className={UI.label}>
                    Marca del Automóvil
                  </label>
                  <div className="relative">
                    <Car className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="vis-brand"
                      type="text"
                      value={carBrand}
                      onChange={(e) => {
                        setCarBrand(e.target.value);
                        setErrors((prev) => ({ ...prev, carBrand: '' }));
                      }}
                      placeholder="Ej. Mazda"
                      className={UI.inputWithIcon}
                    />
                  </div>
                  {errors.carBrand && <p className={UI.errorText}>{errors.carBrand}</p>}
                </div>

                <div>
                  <label htmlFor="vis-model" className={UI.label}>
                    Modelo (Opcional)
                  </label>
                  <input
                    id="vis-model"
                    type="text"
                    value={carModel}
                    onChange={(e) => setCarModel(e.target.value)}
                    placeholder="Ej. CX-5"
                    className={UI.input}
                  />
                </div>

                <div>
                  <label htmlFor="vis-color" className={UI.label}>
                    Color
                  </label>
                  <div className="relative">
                    <Palette className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="vis-color"
                      type="text"
                      value={carColor}
                      onChange={(e) => {
                        setCarColor(e.target.value);
                        setErrors((prev) => ({ ...prev, carColor: '' }));
                      }}
                      placeholder="Ej. Blanco"
                      className={UI.inputWithIcon}
                    />
                  </div>
                  {errors.carColor && <p className={UI.errorText}>{errors.carColor}</p>}
                </div>

                <div>
                  <label htmlFor="vis-plates" className={UI.label}>
                    Placas
                  </label>
                  <div className="relative">
                    <Hash className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="vis-plates"
                      type="text"
                      value={carPlates}
                      onChange={(e) => {
                        setCarPlates(e.target.value);
                        setErrors((prev) => ({ ...prev, carPlates: '' }));
                      }}
                      placeholder="Ej. ABC-123"
                      className={`${UI.inputWithIcon} font-mono uppercase`}
                    />
                  </div>
                  {errors.carPlates && <p className={UI.errorText}>{errors.carPlates}</p>}
                </div>
              </div>
            )}
          </div>

          <div className="pt-2">
            <button type="submit" className={`${UI.btnPrimary} w-full`}>
              Registrar Visita
            </button>
          </div>
        </form>
      </div>
    </AppScaffold>
  );
}
