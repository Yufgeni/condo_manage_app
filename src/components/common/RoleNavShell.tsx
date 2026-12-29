import React from 'react';
import { Building2, LogOut } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { APP_CONSTANTS, RouteName } from '../../types/models';
import { getFullName } from '../../utils/condominioLogic';

export interface RoleNavItem {
  label: string;
  route: RouteName;
  icon: React.ReactNode;
  replaceRoute?: boolean;
  count?: number;
}

interface RoleNavShellProps {
  roleLabel: string;
  navAriaLabel: string;
  items: RoleNavItem[];
  closeDrawer: () => void;
}

export function RoleNavShell({
  roleLabel,
  navAriaLabel,
  items,
  closeDrawer,
}: RoleNavShellProps) {
  const { currentUser, route, navigate, replace, logout } = useApp();

  const fullName = currentUser ? getFullName(currentUser) : roleLabel;
  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Brand Lockup */}
      <div className="h-16 px-5 border-b border-[#E5E7E4] flex items-center gap-3 shrink-0">
        <div className="w-9 h-9 rounded-lg bg-[#1B4332] text-white flex items-center justify-center shrink-0">
          <Building2 className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="font-display text-sm font-bold tracking-tight text-[#141917] truncate">
            {APP_CONSTANTS.appName}
          </p>
          <p className="text-xs text-[#55605B] truncate">{roleLabel}</p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto" aria-label={navAriaLabel}>
        {items.map((item) => {
          const isActive = route.name === item.route;
          return (
            <button
              key={item.route}
              type="button"
              onClick={() => {
                closeDrawer();
                if (item.replaceRoute) {
                  replace(item.route);
                } else {
                  navigate(item.route);
                }
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 min-h-[42px] rounded-lg text-left text-sm transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]/40 ${
                isActive
                  ? 'bg-[#ECF3EF] text-[#1B4332] font-semibold'
                  : 'text-[#3F4B45] hover:bg-[#F3F5F3] hover:text-[#141917] font-medium'
              }`}
            >
              <span
                className={`shrink-0 ${
                  isActive ? 'text-[#1B4332]' : 'text-[#6B7670]'
                }`}
              >
                {item.icon}
              </span>
              <span className="truncate flex-1">{item.label}</span>
              {item.count !== undefined && item.count > 0 && (
                <span className="font-mono tabular-nums text-xs font-semibold text-[#9A7228]">
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Account Footer & Logout */}
      <div className="p-3 border-t border-[#E5E7E4] space-y-2 shrink-0">
        <div className="flex items-center gap-3 px-2 py-1.5">
          <div className="w-9 h-9 rounded-full bg-[#ECF3EF] text-[#1B4332] font-display text-xs font-bold flex items-center justify-center shrink-0">
            {initials || 'PA'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#141917] truncate">{fullName}</p>
            <p className="text-xs text-[#55605B] truncate">{currentUser?.email ?? ''}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            closeDrawer();
            logout();
          }}
          className="w-full flex items-center gap-3 px-3 py-2.5 min-h-[42px] rounded-lg text-left text-sm font-medium text-[#B91C1C] hover:bg-[#FDF2F2] transition-colors duration-150 cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </div>
  );
}
