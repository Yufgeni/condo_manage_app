export const UI = {
  // Surfaces
  card: 'bg-white rounded-xl border border-[#E5E7E4]',
  cardInteractive:
    'bg-white rounded-xl border border-[#E5E7E4] hover:border-[#1B4332]/40 hover:bg-[#FCFDFC] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]/40',
  subSurface: 'bg-[#F3F5F3] rounded-lg border border-[#E5E7E4]',

  // Typography
  pageTitle: 'font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#141917]',
  sectionTitle: 'font-display text-base font-semibold tracking-tight text-[#141917]',
  label: 'block text-sm font-medium text-[#2C3531] mb-1.5',
  helper: 'text-xs text-[#55605B]',
  errorText: 'text-xs text-[#B91C1C] mt-1.5 font-medium',

  // Form Controls
  input:
    'w-full h-11 px-3.5 bg-white border border-[#D4DBD6] rounded-lg text-sm text-[#141917] placeholder:text-[#84908A] transition-colors duration-150 focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/15',
  inputWithIcon:
    'w-full h-11 pl-10 pr-3.5 bg-white border border-[#D4DBD6] rounded-lg text-sm text-[#141917] placeholder:text-[#84908A] transition-colors duration-150 focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/15',
  textarea:
    'w-full p-3.5 bg-white border border-[#D4DBD6] rounded-lg text-sm text-[#141917] placeholder:text-[#84908A] transition-colors duration-150 focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/15',
  select:
    'w-full h-11 px-3.5 bg-white border border-[#D4DBD6] rounded-lg text-sm text-[#141917] transition-colors duration-150 focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/15',

  // Buttons (padding h ~ 2x v, single-line whitespace-nowrap)
  btnPrimary:
    'inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]/40 focus-visible:ring-offset-2 disabled:opacity-50',
  btnSecondary:
    'inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg border border-[#D4DBD6] bg-white hover:bg-[#F3F5F3] text-[#141917] text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]/30',
  btnGhost:
    'inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[40px] rounded-lg text-[#55605B] hover:text-[#141917] hover:bg-[#EEF1EE] text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer',
  btnDanger:
    'inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]/40',
  btnDangerSubtle:
    'inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-[#F3D1D1] bg-[#FDF6F6] hover:bg-[#FCEAEA] text-[#B91C1C] text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer',
  fab:
    'inline-flex items-center justify-center gap-2 h-12 px-5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-medium shadow-md transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332]/40 focus-visible:ring-offset-2',

  // Icon box
  iconBox: 'w-11 h-11 rounded-lg bg-[#ECF3EF] text-[#1B4332] flex items-center justify-center shrink-0',
  iconBoxMuted: 'w-10 h-10 rounded-lg bg-[#F1F4F1] text-[#3F4B45] flex items-center justify-center shrink-0',
  iconBoxDanger: 'w-11 h-11 rounded-lg bg-[#FDF2F2] text-[#B91C1C] flex items-center justify-center shrink-0',
  iconBoxGold: 'w-11 h-11 rounded-lg bg-[#FBF6EB] text-[#9A7228] flex items-center justify-center shrink-0',

  // Segmented tabs
  tabGroup: 'inline-flex w-full p-1 bg-[#ECEFEB] rounded-lg gap-1',
  tabActive:
    'flex-1 py-2 px-3 rounded-md bg-white text-[#141917] text-sm font-medium shadow-xs transition-colors duration-150 inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer',
  tabInactive:
    'flex-1 py-2 px-3 rounded-md text-[#55605B] hover:text-[#141917] text-sm font-medium transition-colors duration-150 inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer',

  // Modal
  modalOverlay: 'fixed inset-0 z-50 flex items-center justify-center bg-[#141917]/50 backdrop-blur-[2px] p-4 overflow-y-auto',
  modalCard: 'bg-white rounded-2xl border border-[#E5E7E4] shadow-xl w-full overflow-hidden',
} as const;
