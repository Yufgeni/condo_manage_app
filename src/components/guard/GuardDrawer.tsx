import React from 'react';
import {
  ClipboardList,
  History,
  LayoutDashboard,
  LogIn,
  LogOut,
  Upload,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getActiveVisitors, getCurrentShiftName } from '../../utils/condominioLogic';
import { RoleNavItem, RoleNavShell } from '../common/RoleNavShell';

export function GuardDrawer({ closeDrawer }: { closeDrawer: () => void }) {
  const { visitors } = useApp();
  const activeCount = getActiveVisitors(visitors).length;
  const shift = getCurrentShiftName();

  const items: RoleNavItem[] = [
    {
      label: 'Inicio',
      route: '/guard',
      icon: <LayoutDashboard className="w-4 h-4" />,
      replaceRoute: true,
    },
    {
      label: 'Registrar Entrada',
      route: '/guard-visitor-registration',
      icon: <LogIn className="w-4 h-4" />,
    },
    {
      label: 'Registrar Salida',
      route: '/active-visitors',
      icon: <LogOut className="w-4 h-4" />,
      count: activeCount,
    },
    {
      label: 'Bitácora de Accesos',
      route: '/visitor-history',
      icon: <History className="w-4 h-4" />,
    },
    {
      label: 'Subir Reporte',
      route: '/guard-upload',
      icon: <Upload className="w-4 h-4" />,
    },
    {
      label: 'Mis Reportes',
      route: '/guard-reports',
      icon: <ClipboardList className="w-4 h-4" />,
    },
    {
      label: 'Ver Residentes',
      route: '/guard-residents',
      icon: <Users className="w-4 h-4" />,
    },
  ];

  return (
    <RoleNavShell
      roleLabel={`Vigilancia · Turno ${shift}`}
      navAriaLabel="Menú de vigilancia"
      items={items}
      closeDrawer={closeDrawer}
    />
  );
}
