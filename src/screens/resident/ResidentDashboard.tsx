import React from 'react';
import {
  ArrowRight,
  History,
  ReceiptText,
  Shield,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RouteName } from '../../types/models';
import { AppScaffold } from '../../components/common/AppScaffold';
import { PanicButton } from '../../components/common/PanicButton';
import { ResidentDrawer } from '../../components/resident/ResidentDrawer';
import { UI } from '../../components/common/uiTokens';
import { getTodayVisitors, matchesResidentRecord } from '../../utils/condominioLogic';

export function ResidentDashboard() {
  const { currentUser, visitors, guardOnDuty, getPaymentsByResident, navigate } = useApp();

  const myPayments = currentUser ? getPaymentsByResident(currentUser.id) : [];
  const pendingMyPayments = myPayments.filter((p) => p.status === 'pending').length;
  const myTodayVisitors = currentUser
    ? getTodayVisitors(visitors.filter((v) => matchesResidentRecord(v, currentUser))).length
    : 0;

  const cards: {
    title: string;
    subtitle: string;
    route: RouteName;
    icon: React.ReactNode;
    meta?: string;
  }[] = [
    {
      title: 'Mis Pagos',
      subtitle: 'Sube comprobantes y consulta tus recibos PDF',
      route: '/resident-payments-menu',
      icon: <ReceiptText className="w-5 h-5" />,
      meta: pendingMyPayments > 0 ? `${pendingMyPayments} en revisión` : undefined,
    },
    {
      title: 'Agendar Visita',
      subtitle: 'Registra invitados y vehículos autorizados',
      route: '/visitors',
      icon: <UserPlus className="w-5 h-5" />,
    },
    {
      title: 'Historial de Accesos',
      subtitle: 'Consulta entradas y salidas a tu unidad',
      route: '/visitor-history',
      icon: <History className="w-5 h-5" />,
    },
    {
      title: 'Vigilante en Turno',
      subtitle: 'Contacto directo de caseta y guardia activo',
      route: '/guard-on-duty',
      icon: <Shield className="w-5 h-5" />,
    },
    {
      title: 'Residentes',
      subtitle: 'Directorio vecinal de Privada Acacias',
      route: '/residents',
      icon: <Users className="w-5 h-5" />,
    },
    {
      title: 'Mi Perfil',
      subtitle: 'Actualiza tu teléfono y datos de vehículo',
      route: '/resident-profile',
      icon: <User className="w-5 h-5" />,
    },
  ];

  return (
    <AppScaffold
      title="Portal de Residente"
      drawer={(closeDrawer) => <ResidentDrawer closeDrawer={closeDrawer} />}
      actions={<PanicButton />}
    >
      <div className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-8">
        {/* Welcome & Context Header */}
        <section className="space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#141917]">
            Hola, {currentUser?.name ?? ''}
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-sm text-[#55605B]">
            <span>Residente</span>
            {currentUser?.unitNumber && (
              <>
                <span aria-hidden="true">·</span>
                <span>Unidad {currentUser.unitNumber}</span>
              </>
            )}
          </div>
        </section>

        {/* Resident Summary Strip */}
        <section
          aria-label="Resumen de tu unidad"
          className={`${UI.card} grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E7E4]`}
        >
          <div className="p-4 sm:p-5">
            <p className="text-xs text-[#55605B]">Pagos registrados</p>
            <p className="font-mono tabular-nums text-2xl font-semibold text-[#141917] mt-1">
              {myPayments.length}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs text-[#55605B]">Visitas hoy</p>
            <p className="font-mono tabular-nums text-2xl font-semibold text-[#141917] mt-1">
              {myTodayVisitors}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <p className="text-xs text-[#55605B]">Vigilante en turno</p>
            <p className="font-display text-base font-semibold text-[#141917] mt-1.5 truncate">
              {guardOnDuty.name}
            </p>
          </div>
        </section>

        {/* Homologated Module Grid */}
        <section className="space-y-3.5">
          <h3 className="font-display text-sm font-semibold text-[#55605B]">
            Servicios de tu unidad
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
