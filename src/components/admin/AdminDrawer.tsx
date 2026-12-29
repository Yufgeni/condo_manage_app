import React from 'react';
import {
  BarChart3,
  ClipboardList,
  CreditCard,
  History,
  LayoutDashboard,
  PenTool,
  Shield,
  UserCircle,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { RoleNavItem, RoleNavShell } from '../common/RoleNavShell';

export function AdminDrawer({ closeDrawer }: { closeDrawer: () => void }) {
  const { currentUser, pendingPayments } = useApp();

  const items: RoleNavItem[] = [
    {
      label: 'Inicio',
      route: '/admin',
      icon: <LayoutDashboard className="w-4 h-4" />,
      replaceRoute: true,
    },
    {
      label: 'Finanzas',
      route: '/finance',
      icon: <Wallet className="w-4 h-4" />,
      count: pendingPayments.length,
    },
    {
      label: 'Reportes Financieros',
      route: '/view-reports',
      icon: <ClipboardList className="w-4 h-4" />,
    },
    {
      label: 'Historial de Accesos',
      route: '/visitor-history',
      icon: <History className="w-4 h-4" />,
    },
    {
      label: 'Residentes',
      route: '/residents',
      icon: <Users className="w-4 h-4" />,
    },
    {
      label: 'Vigilantes',
      route: '/guards',
      icon: <Shield className="w-4 h-4" />,
    },
    {
      label: 'Reportes',
      route: '/admin-reports',
      icon: <BarChart3 className="w-4 h-4" />,
    },
    {
      label: 'Perfiles',
      route: '/admin-profiles',
      icon: <UserCircle className="w-4 h-4" />,
    },
    {
      label: 'Mis Visitas',
      route: '/visitors',
      icon: <UserPlus className="w-4 h-4" />,
    },
  ];

  if (currentUser?.livesInCondo) {
    items.push({
      label: 'Mis Pagos',
      route: '/resident-payments-menu',
      icon: <CreditCard className="w-4 h-4" />,
    });
  }

  if (currentUser?.isTreasurer) {
    items.push({
      label: 'Firma Digital (Tesorería)',
      route: '/admin-signature',
      icon: <PenTool className="w-4 h-4" />,
    });
  }

  return (
    <RoleNavShell
      roleLabel={currentUser?.isTreasurer ? 'Administración · Tesorería' : 'Administración'}
      navAriaLabel="Menú de administrador"
      items={items}
      closeDrawer={closeDrawer}
    />
  );
}
