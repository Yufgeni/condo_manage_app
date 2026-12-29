import React from 'react';
import {
  ArrowRight,
  BarChart3,
  ClipboardList,
  CreditCard,
  History,
  PenTool,
  Shield,
  UserCircle,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RouteName } from '../../types/models';
import { AppScaffold } from '../../components/common/AppScaffold';
import { PanicButton } from '../../components/common/PanicButton';
import { AdminDrawer } from '../../components/admin/AdminDrawer';
import { UI } from '../../components/common/uiTokens';
import { getActiveVisitors } from '../../utils/condominioLogic';

interface DashboardCardItem {
  title: string;
  subtitle: string;
  route: RouteName;
  icon: React.ReactNode;
  meta?: string;
}

export function AdminDashboard() {
  const { currentUser, residents, pendingPayments, visitors, reports, navigate } = useApp();

  const activeVisitorsCount = getActiveVisitors(visitors).length;
  const pendingReportsCount = reports.filter((r) => r.status === 'pending').length;

  const cards: DashboardCardItem[] = [
    {
      title: 'Finanzas',
      subtitle: 'Ingresos, egresos y aprobación de pagos',
      route: '/finance',
      icon: <Wallet className="w-5 h-5" />,
      meta: pendingPayments.length > 0 ? `${pendingPayments.length} por aprobar` : undefined,
    },
    {
      title: 'Reportes Financieros',
      subtitle: 'Balance mensual y exportación PDF',
      route: '/view-reports',
      icon: <ClipboardList className="w-5 h-5" />,
    },
    {
      title: 'Historial de Accesos',
      subtitle: 'Bitácora de entradas y salidas',
      route: '/visitor-history',
      icon: <History className="w-5 h-5" />,
    },
    {
      title: 'Residentes',
      subtitle: 'Directorio, unidades e historial',
      route: '/residents',
      icon: <Users className="w-5 h-5" />,
    },
    {
      title: 'Vigilantes',
      subtitle: 'Personal de caseta y turnos activos',
      route: '/guards',
      icon: <Shield className="w-5 h-5" />,
    },
    {
      title: 'Reportes',
      subtitle: 'Incidencias de administración y vigilancia',
      route: '/admin-reports',
      icon: <BarChart3 className="w-5 h-5" />,
      meta: pendingReportsCount > 0 ? `${pendingReportsCount} pendientes` : undefined,
    },
    {
      title: 'Perfiles',
      subtitle: 'Altas, edición y permisos de tesorería',
      route: '/admin-profiles',
      icon: <UserCircle className="w-5 h-5" />,
    },
    {
      title: 'Mis Visitas',
      subtitle: 'Agenda y registro de visitas propias',
      route: '/visitors',
      icon: <UserPlus className="w-5 h-5" />,
    },
  ];

  if (currentUser?.livesInCondo) {
    cards.push({
      title: 'Mis Pagos',
      subtitle: 'Comprobantes y recibos de tu unidad',
      route: '/resident-payments-menu',
      icon: <CreditCard className="w-5 h-5" />,
    });
  }

  return (
    <AppScaffold
      title="Panel de Administración"
      drawer={(closeDrawer) => <AdminDrawer closeDrawer={closeDrawer} />}
      actions={<PanicButton />}
    >
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-8">
        {/* Welcome & Context Header */}
        <section className="space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#141917]">
            Bienvenido, {currentUser?.name ?? ''}
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-sm text-[#55605B]">
            <span>Administración</span>
            {currentUser?.isTreasurer && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#9A7228] font-medium">Tesorería</span>
              </>
            )}
            {currentUser?.livesInCondo && currentUser.unitNumber && (
              <>
                <span aria-hidden="true">·</span>
                <span>Unidad {currentUser.unitNumber}</span>
              </>
            )}
          </div>
        </section>

        {/* Live Overview Metrics Strip (Single-Elevation, Hairline Dividers) */}
        <section
          aria-label="Resumen operativo"
          className={`${UI.card} grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-[#E5E7E4]`}
        >
          <div className="p-4 sm:p-5">
            <p className="text-xs text-[#55605B]">Pagos por aprobar</p>
            <p className="font-mono tabular-nums text-2xl font-semibold text-[#141917] mt-1">
              {pendingPayments.length}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs text-[#55605B]">Visitas activas</p>
            <p className="font-mono tabular-nums text-2xl font-semibold text-[#141917] mt-1">
              {activeVisitorsCount}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs text-[#55605B]">Incidencias abiertas</p>
            <p className="font-mono tabular-nums text-2xl font-semibold text-[#141917] mt-1">
              {pendingReportsCount}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs text-[#55605B]">Residentes registrados</p>
            <p className="font-mono tabular-nums text-2xl font-semibold text-[#141917] mt-1">
              {residents.length}
            </p>
          </div>
        </section>

        {/* Treasurer Digital Signature Action */}
        {currentUser?.isTreasurer && (
          <button
            type="button"
            onClick={() => navigate('/admin-signature')}
            className="w-full text-left bg-[#FBF9F4] hover:bg-[#F7F2E6] border border-[#E6DAC0] rounded-xl px-5 py-4 flex items-center justify-between gap-4 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A7228]/40"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className={UI.iconBoxGold}>
                <PenTool className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm sm:text-base font-semibold text-[#141917]">
                  {currentUser.signatureUrl
                    ? 'Actualizar Firma Digital (Tesorería)'
                    : 'Registrar Firma Digital (Tesorería)'}
                </p>
                <p className="text-xs sm:text-sm text-[#6B5A38] truncate">
                  {currentUser.signatureUrl
                    ? 'Firma activa en recibos de pago · Toca para modificar'
                    : 'Configura tu firma autógrafa para emitir recibos oficiales'}
                </p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#9A7228] shrink-0" />
          </button>
        )}

        {/* Homologated Module Grid */}
        <section className="space-y-3.5">
          <h3 className="font-display text-sm font-semibold text-[#55605B]">
            Módulos de gestión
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
                    <p className="text-xs font-medium text-[#9A7228] pt-0.5 tabular-nums">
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
