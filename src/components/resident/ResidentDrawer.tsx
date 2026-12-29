import React from 'react';
import {
  History,
  LayoutDashboard,
  ReceiptText,
  Shield,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RoleNavItem, RoleNavShell } from '../common/RoleNavShell';

export function ResidentDrawer({ closeDrawer }: { closeDrawer: () => void }) {
  const { currentUser } = useApp();

  const items: RoleNavItem[] = [
    {
      label: 'Inicio',
      route: '/resident',
      icon: <LayoutDashboard className="w-4 h-4" />,
      replaceRoute: true,
    },
    {
      label: 'Mis Pagos',
      route: '/resident-payments-menu',
      icon: <ReceiptText className="w-4 h-4" />,
    },
    {
      label: 'Historial de Accesos',
      route: '/visitor-history',
      icon: <History className="w-4 h-4" />,
    },
    {
      label: 'Agendar Visita',
      route: '/visitors',
      icon: <UserPlus className="w-4 h-4" />,
    },
    {
      label: 'Vigilante en Turno',
      route: '/guard-on-duty',
      icon: <Shield className="w-4 h-4" />,
    },
    {
      label: 'Residentes',
      route: '/residents',
      icon: <Users className="w-4 h-4" />,
    },
    {
      label: 'Mi Perfil',
      route: '/resident-profile',
      icon: <User className="w-4 h-4" />,
    },
  ];

  const unitTag = currentUser?.unitNumber ? `Residente · ${currentUser.unitNumber}` : 'Residente';

  return (
    <RoleNavShell
      roleLabel={unitTag}
      navAriaLabel="Menú de residente"
      items={items}
      closeDrawer={closeDrawer}
    />
  );
}
