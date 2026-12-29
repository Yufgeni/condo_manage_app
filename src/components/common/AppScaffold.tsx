import React, { useState } from 'react';
import { ArrowLeft, Menu, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AdminDrawer } from '../admin/AdminDrawer';
import { ResidentDrawer } from '../resident/ResidentDrawer';
import { GuardDrawer } from '../guard/GuardDrawer';

interface AppScaffoldProps {
  title: string;
  showBack?: boolean;
  drawer?: (closeDrawer: () => void) => React.ReactNode;
  actions?: React.ReactNode;
  bottomBar?: React.ReactNode;
  fab?: React.ReactNode;
  backgroundColor?: 'default' | 'white';
  children: React.ReactNode;
}

export function AppScaffold({
  title,
  showBack = false,
  drawer,
  actions,
  bottomBar,
  fab,
  backgroundColor = 'default',
  children,
}: AppScaffoldProps) {
  const { currentUser, goBack } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const renderRoleNav = (close: () => void) => {
    if (drawer) return drawer(close);
    if (currentUser?.role === 'admin') return <AdminDrawer closeDrawer={close} />;
    if (currentUser?.role === 'resident') return <ResidentDrawer closeDrawer={close} />;
    if (currentUser?.role === 'guard') return <GuardDrawer closeDrawer={close} />;
    return null;
  };

  const hasSidebar = Boolean(currentUser);

  return (
    <div
      className={`min-h-screen flex ${
        backgroundColor === 'white' ? 'bg-white' : 'bg-[#F8F9F7]'
      }`}
    >
      {/* Persistent Desktop Sidebar (264px) */}
      {hasSidebar && (
        <aside className="hidden lg:flex lg:flex-col lg:w-[264px] lg:shrink-0 bg-white border-r border-[#E5E7E4] sticky top-0 h-screen overflow-y-auto print:hidden">
          {renderRoleNav(() => setDrawerOpen(false))}
        </aside>
      )}

      {/* Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Architectural Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-[#E5E7E4] print:hidden">
          <div className="max-w-5xl mx-auto h-14 lg:h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              {showBack ? (
                <button
                  type="button"
                  onClick={goBack}
                  aria-label="Volver"
                  className="w-10 h-10 -ml-2 rounded-lg text-[#55605B] hover:text-[#141917] hover:bg-[#EEF1EE] flex items-center justify-center transition-colors duration-150 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]/40"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              ) : hasSidebar ? (
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  aria-label="Abrir menú"
                  className="lg:hidden w-10 h-10 -ml-2 rounded-lg text-[#55605B] hover:text-[#141917] hover:bg-[#EEF1EE] flex items-center justify-center transition-colors duration-150 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]/40"
                >
                  <Menu className="w-5 h-5" />
                </button>
              ) : null}

              <h1 className="font-display text-base sm:text-lg font-semibold tracking-tight text-[#141917] truncate">
                {title}
              </h1>
            </div>

            <div className="flex items-center justify-end gap-2 shrink-0">
              {actions}
            </div>
          </div>

          {bottomBar && (
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-3">
              {bottomBar}
            </div>
          )}
        </header>

        {/* Main Content Viewport */}
        <main className="flex-1 w-full max-w-5xl mx-auto relative pb-24">
          {children}
        </main>
      </div>

      {/* Floating Action Button */}
      {fab && (
        <div className="fixed bottom-6 right-6 z-20 print:hidden">
          {fab}
        </div>
      )}

      {/* Mobile Slide-Over Drawer */}
      {hasSidebar && drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación"
        >
          <div
            className="fixed inset-0 bg-[#141917]/45 backdrop-blur-[1px] transition-opacity"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 w-[280px] max-w-[85vw] bg-white h-full border-r border-[#E5E7E4] shadow-2xl flex flex-col overflow-y-auto">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Cerrar menú"
              className="absolute top-3.5 right-3.5 w-9 h-9 rounded-lg text-[#55605B] hover:text-[#141917] hover:bg-[#EEF1EE] flex items-center justify-center z-20 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            {renderRoleNav(() => setDrawerOpen(false))}
          </div>
        </div>
      )}
    </div>
  );
}
