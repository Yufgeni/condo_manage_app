import React, { useMemo, useState } from 'react';
import { Car, CheckCircle2, FileText, Footprints, Home, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppScaffold } from '../../components/common/AppScaffold';
import { ImagePickerWidget } from '../../components/common/ImagePickerWidget';
import { UI } from '../../components/common/uiTokens';
import { getFullName } from '../../utils/condominioLogic';

export function GuardVisitorRegistrationScreen() {
  const { currentUser, users, residents, addVisitor, showToast, goBack } = useApp();

  const selectableUnits = useMemo(() => {
    const map = new Map<string, { id: string; label: string; unitNumber: string }>();

    for (const r of residents) {
      map.set(r.id, {
        id: r.id,
        label: `${r.unitNumber} - ${r.name}`,
        unitNumber: r.unitNumber,
      });
    }

    for (const u of users) {
      if ((u.role === 'resident' || (u.role === 'admin' && u.livesInCondo)) && !map.has(u.id)) {
        const unit = u.unitNumber || 'S/N';
        map.set(u.id, {
          id: u.id,
          label: `${unit} - ${getFullName(u)}`,
          unitNumber: unit,
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [residents, users]);

  const [name, setName] = useState('');
  const [selectedResidentId, setSelectedResidentId] = useState(
    selectableUnits[0]?.id ?? ''
  );
  const [isPedestrian, setIsPedestrian] = useState(false);
  const [carBrand, setCarBrand] = useState('');
  const [carModel, setCarModel] = useState('');
  const [carColor, setCarColor] = useState('');
  const [carPlates, setCarPlates] = useState('');
  const [idImageUrl, setIdImageUrl] = useState<string | null>(null);
  const [comments, setComments] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!name.trim()) nextErrors.name = 'Ingresa el nombre del visitante';
    if (!selectedResidentId) nextErrors.resident = 'Selecciona la casa que visita';

    if (!isPedestrian) {
      if (!carBrand.trim()) nextErrors.carBrand = 'Ingresa la marca del vehículo';
      if (!carPlates.trim()) nextErrors.carPlates = 'Ingresa las placas';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      showToast('Completa los campos requeridos', 'error');
      return;
    }

    const targetUnit = selectableUnits.find((u) => u.id === selectedResidentId);

    addVisitor({
      residentId: selectedResidentId,
      name: name.trim(),
      carBrand: isPedestrian ? 'Peatonal' : carBrand.trim(),
      carModel: isPedestrian ? 'N/A' : carModel.trim() || 'N/A',
      carColor: isPedestrian ? 'N/A' : carColor.trim() || 'N/A',
      carPlates: isPedestrian ? 'S/P' : carPlates.trim().toUpperCase(),
      entryAt: new Date().toISOString(),
      exitAt: null,
      guardId: currentUser?.id,
      guardName: currentUser ? getFullName(currentUser) : 'Vigilancia',
      idImageUrl: idImageUrl ?? undefined,
      comments: comments.trim() || undefined,
      unitNumber: targetUnit?.unitNumber,
    });

    showToast('Entrada registrada exitosamente', 'success');
    goBack();
  };

  return (
    <AppScaffold title="Registrar Entrada" showBack>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="p-4 sm:p-6 lg:p-8 max-w-2xl mx-auto space-y-5"
      >
        <div className={`${UI.card} p-5 sm:p-6 space-y-5`}>
          <div>
            <h2 className={UI.sectionTitle}>Datos del ingreso</h2>
            <p className={`${UI.helper} mt-0.5`}>
              Captura la información del visitante y la unidad destino.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="guard-visitor-name" className={UI.label}>
                Nombre del visitante *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="guard-visitor-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  placeholder="Ej. Carlos Mendoza"
                  className={`${UI.inputWithIcon} ${
                    errors.name ? 'border-[#B91C1C]' : ''
                  }`}
                />
              </div>
              {errors.name && <p className={UI.errorText}>{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="guard-visitor-unit" className={UI.label}>
                Casa que visita *
              </label>
              <div className="relative">
                <Home className="w-4 h-4 text-[#84908A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="guard-visitor-unit"
                  value={selectedResidentId}
                  onChange={(e) => {
                    setSelectedResidentId(e.target.value);
                    setErrors((prev) => ({ ...prev, resident: '' }));
                  }}
                  className={`${UI.select} pl-10 ${
                    errors.resident ? 'border-[#B91C1C]' : ''
                  }`}
                >
                  <option value="">Selecciona una unidad</option>
                  {selectableUnits.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.label}
                    </option>
                  ))}
                </select>
              </div>
              {errors.resident && <p className={UI.errorText}>{errors.resident}</p>}
            </div>

            <label
              className={`${UI.subSurface} flex items-center gap-3 px-4 py-3 cursor-pointer`}
            >
              <input
                type="checkbox"
                checked={isPedestrian}
                onChange={(e) => setIsPedestrian(e.target.checked)}
                className="w-4 h-4 rounded accent-[#1B4332] cursor-pointer"
              />
              <Footprints className="w-4 h-4 text-[#55605B] shrink-0" />
              <span className="text-sm font-medium text-[#141917]">
                Acceso peatonal (sin vehículo)
              </span>
            </label>

            {!isPedestrian && (
              <div className="space-y-3.5 pt-2 border-t border-[#ECEFEB]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#55605B] flex items-center gap-1.5">
                  <Car className="w-4 h-4 text-[#1B4332]" /> Datos del vehículo
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="guard-car-brand" className={UI.label}>
                      Marca *
                    </label>
                    <input
                      id="guard-car-brand"
                      type="text"
                      value={carBrand}
                      onChange={(e) => {
                        setCarBrand(e.target.value);
                        setErrors((prev) => ({ ...prev, carBrand: '' }));
                      }}
                      placeholder="Ej. Nissan"
                      className={`${UI.input} ${
                        errors.carBrand ? 'border-[#B91C1C]' : ''
                      }`}
                    />
                    {errors.carBrand && <p className={UI.errorText}>{errors.carBrand}</p>}
                  </div>
                  <div>
                    <label htmlFor="guard-car-model" className={UI.label}>
                      Modelo
                    </label>
                    <input
                      id="guard-car-model"
                      type="text"
                      value={carModel}
                      onChange={(e) => setCarModel(e.target.value)}
                      placeholder="Ej. Versa 2022"
                      className={UI.input}
                    />
                  </div>
                  <div>
                    <label htmlFor="guard-car-color" className={UI.label}>
                      Color
                    </label>
                    <input
                      id="guard-car-color"
                      type="text"
                      value={carColor}
                      onChange={(e) => setCarColor(e.target.value)}
                      placeholder="Ej. Gris"
                      className={UI.input}
                    />
                  </div>
                  <div>
                    <label htmlFor="guard-car-plates" className={UI.label}>
                      Placas *
                    </label>
                    <input
                      id="guard-car-plates"
                      type="text"
                      value={carPlates}
                      onChange={(e) => {
                        setCarPlates(e.target.value);
                        setErrors((prev) => ({ ...prev, carPlates: '' }));
                      }}
                      placeholder="Ej. ABC-123"
                      className={`${UI.input} font-mono uppercase ${
                        errors.carPlates ? 'border-[#B91C1C]' : ''
                      }`}
                    />
                    {errors.carPlates && <p className={UI.errorText}>{errors.carPlates}</p>}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className={`${UI.card} p-5 sm:p-6 space-y-3`}>
          <h2 className={UI.sectionTitle}>
            Foto de Identificación (INE / Licencia)
          </h2>
          <ImagePickerWidget
            selectedImageUrl={idImageUrl}
            onImageSelected={setIdImageUrl}
          />
        </div>

        <div className={`${UI.card} p-5 sm:p-6 space-y-2`}>
          <label
            htmlFor="guard-visitor-comments"
            className="flex items-center gap-2 text-sm font-medium text-[#2C3531]"
          >
            <FileText className="w-4 h-4 text-[#84908A]" />
            <span>Observaciones (opcional)</span>
          </label>
          <textarea
            id="guard-visitor-comments"
            rows={2}
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Ej. Entrega de paquetería o visita familiar"
            className={UI.textarea}
          />
        </div>

        <button type="submit" className={`${UI.btnPrimary} w-full`}>
          <CheckCircle2 className="w-4 h-4" />
          <span>Registrar Entrada</span>
        </button>
      </form>
    </AppScaffold>
  );
}
