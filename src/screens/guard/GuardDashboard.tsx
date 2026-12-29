import React from 'react';
import {
  ArrowRight,
  ClipboardList,
  History,
  LogIn,
  LogOut as ExitIcon,
  Upload,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RouteName } from '../../types/models';
import { AppScaffold } from '../../components/common/AppScaffold';
import { PanicButton } from '../../components/common/PanicButton';
import { GuardDrawer } from '../../components/guard/GuardDrawer';
import { UI } from '../../components/common/uiTokens';
import {
  getActiveVisitors,
  getCurrentShiftName,
  getTodayVisitors,
} from '../../utils/condominioLogic';

export function GuardDashboard() {
  const { currentUser, visitors, reports, navigate } = useApp();
  const activeCount = getActiveVisitors(visitors).length;
  const todayCount = getTodayVisitors(visitors).length;
  const myReportsCount = reports.filter((r) => r.createdBy === currentUser?.id).length;
  const currentShift = getCurrentShiftName();

  const cards: {
    title: string;
    subtitle: string;
    route: RouteName;
    icon: React.ReactNode;
    meta?: string;
  }[] = [
    {
      title: 'Registrar Entrada',
      subtitle: 'Alta rápida de visitante, vehículo e INE',
      route: '/guard-visitor-registration',
      icon: <LogIn className="w-5 h-5" />,
    },
    {
      title: 'Registrar Salida',
      subtitle: 'Visitas activas dentro de la privada',
      route: '/active-visitors',
      icon: <ExitIcon className="w-5 h-5" />,
      meta: activeCount > 0 ? `${activeCount} dentro ahora` : 'Sin visitas activas',
    },
    {
      title: 'Bitácora de Accesos',
      subtitle: 'Historial completo por rango de fechas',
      route: '/visitor-history',
      icon: <History className="w-5 h-5" />,
    },
    {
      title: 'Subir Reporte',
      subtitle: 'Documenta incidencias con evidencia fotográfica',
      route: '/guard-upload',
      icon: <Upload className="w-5 h-5" />,
    },
    {
      title: 'Mis Reportes',
      subtitle: 'Seguimiento de incidencias enviadas',
      route: '/guard-reports',
      icon: <ClipboardList className="w-5 h-5" />,
    },
    {
      title: 'Ver Residentes',
      subtitle: 'Directorio de unidades, teléfonos y placas',
      route: '/guard-residents',
      icon: <Users className="w-5 h-5" />,
    },
  ];

  return (
    <AppScaffold
      title="Panel de Vigilancia"
      drawer={(closeDrawer) => <GuardDrawer closeDrawer={closeDrawer} />}
      actions={<PanicButton />}
    >
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-8">
        {/* Welcome & Shift Header */}
        <section className="space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#141917]">
            Hola, {currentUser?.name ?? ''}
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-sm text-[#55605B]">
            <span>Vigilancia</span>
            <span aria-hidden="true">·</span>
            <span>Turno actual: {currentShift}</span>
          </div>
        </section>

        {/* Live Shift Metrics Strip */}
        <section
          aria-label="Resumen del turno"
          className={`${UI.card} grid grid-cols-3 divide-x divide-[#E5E7E4]`}
        >
          <div className="p-4 sm:p-5">
            <p className="text-xs text-[#55605B]">Visitas dentro</p>
            <p className="font-mono tabular-nums text-2xl font-semibold text-[#141917] mt-1">
              {activeCount}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs text-[#55605B]">Accesos hoy</p>
            <p className="font-mono tabular-nums text-2xl font-semibold text-[#141917] mt-1">
              {todayCount}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs text-[#55605B]">Mis reportes</p>
            <p className="font-mono tabular-nums text-2xl font-semibold text-[#141917] mt-1">
              {myReportsCount}
            </p>
          </div>
        </section>

        {/* Homologated Module Grid */}
        <section className="space-y-3.5">
          <h3 className="font-display text-sm font-semibold text-[#55605B]">
            Operación de caseta
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {cards.map((card) => (
              <button
                key={card.route}
                type="button"
                onClick={() => navigate(card.route)}
                className={`${UI.cardInteractive} p-5 text-left flex items-start gap-4`}
              >
                <div className={UI.iconBox}>{card.icon}</div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-semibold text-sm sm:text-base text-[#141917] truncate">
                      {card.title}
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#84908A] shrink-0" />
                  </div>
                  <p className="text-xs sm:text-sm text-[#55605B] leading-snug">
                    {card.subtitle}
                  </p>
                  {card.meta && (
                    <p
                      className={`text-xs font-medium pt-0.5 tabular-nums ${
                        activeCount > 0 && card.route === '/active-visitors'
                          ? 'text-[#9A7228]'
                          : 'text-[#6B7670]'
                      }`}
                    >
                      {card.meta}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>
    </AppScaffold>
  );
}
