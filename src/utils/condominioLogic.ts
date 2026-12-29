import {
  ExpenseModel,
  InvitationModel,
  MONTHS_ES_TITLE,
  PaymentModel,
  ReportModel,
  UserModel,
  VisitorModel,
} from '../types/models';
import { encodeEmailKey, normalizeEmail } from '../services/firestoreValidation';

export { encodeEmailKey, normalizeEmail };

export function validateEmail(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return 'El correo es requerido';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!emailRegex.test(trimmed)) return 'Correo inválido';
  return null;
}

export function validatePassword(value: string): string | null {
  if (!value) return 'La contraseña es requerida';
  if (value.length < 6) return 'Mínimo 6 caracteres';
  return null;
}

export function validateRequired(value: string, fieldName: string): string | null {
  if (!value || !value.trim()) return `${fieldName} es requerido`;
  return null;
}

export function validatePhone(value: string): string | null {
  const digits = value.replace(/\D/g, '');
  if (!digits) return 'El teléfono es requerido';
  if (digits.length < 10) return 'Teléfono inválido (mínimo 10 dígitos)';
  return null;
}

export function validateAmount(value: string): string | null {
  if (!value || !value.trim()) return 'Monto es requerido';
  const parsed = Number(value);
  if (Number.isNaN(parsed) || parsed <= 0) return 'Ingresa un monto válido mayor a 0';
  return null;
}

export function getFullName(user: Pick<UserModel, 'name' | 'lastName'>): string {
  return `${user.name} ${user.lastName}`.trim();
}

export function getCurrentShiftName(referenceDate: Date = new Date()): string {
  const hour = referenceDate.getHours();
  if (hour >= 0 && hour < 12) return 'Matutino';
  if (hour >= 12 && hour < 18) return 'Vespertino';
  return 'Nocturno';
}

export function hasDuplicateEmail(
  email: string,
  users: Pick<UserModel, 'email'>[],
  invitations: Pick<InvitationModel, 'email' | 'status'>[]
): boolean {
  const target = normalizeEmail(email);
  if (!target) return false;
  if (users.some((u) => normalizeEmail(u.email) === target)) return true;
  if (invitations.some((inv) => normalizeEmail(inv.email) === target)) return true;
  return false;
}

export function isSessionDisplaced(
  localSessionId: string | null | undefined,
  remoteSessionId: string | null | undefined
): boolean {
  if (!localSessionId || !remoteSessionId) return false;
  return localSessionId !== remoteSessionId;
}

export function matchesResidentRecord(
  record: { residentId?: string; residentEmail?: string },
  user: Pick<UserModel, 'id' | 'email' | 'profileDocId'>
): boolean {
  if (record.residentId && (record.residentId === user.id || record.residentId === user.profileDocId)) {
    return true;
  }
  if (record.residentEmail && normalizeEmail(record.residentEmail) === normalizeEmail(user.email)) {
    return true;
  }
  return false;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function getTodayVisitors(
  visitors: VisitorModel[],
  referenceDate: Date = new Date()
): VisitorModel[] {
  return visitors.filter((v) => isSameDay(new Date(v.entryAt), referenceDate));
}

export function getPastVisitors(
  visitors: VisitorModel[],
  referenceDate: Date = new Date()
): VisitorModel[] {
  const startOfToday = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  return visitors.filter((v) => new Date(v.entryAt).getTime() < startOfToday.getTime());
}

export function getActiveVisitors(visitors: VisitorModel[]): VisitorModel[] {
  return visitors
    .filter((v) => !v.exitAt)
    .sort((a, b) => new Date(b.entryAt).getTime() - new Date(a.entryAt).getTime());
}

export function filterVisitorsByDateRange(
  visitors: VisitorModel[],
  startDate: Date,
  endDate: Date,
  residentId?: string
): VisitorModel[] {
  const start = new Date(
    startDate.getFullYear(),
    startDate.getMonth(),
    startDate.getDate(),
    0,
    0,
    0,
    0
  ).getTime();
  const end = new Date(
    endDate.getFullYear(),
    endDate.getMonth(),
    endDate.getDate(),
    23,
    59,
    59,
    999
  ).getTime();

  return visitors
    .filter((v) => {
      if (residentId && v.residentId !== residentId) return false;
      const t = new Date(v.entryAt).getTime();
      return t >= start && t <= end;
    })
    .sort((a, b) => new Date(b.entryAt).getTime() - new Date(a.entryAt).getTime());
}

export function getVisitorsForResidentOnDay(
  visitors: VisitorModel[],
  residentId: string,
  day: Date
): VisitorModel[] {
  return visitors.filter(
    (v) => v.residentId === residentId && isSameDay(new Date(v.entryAt), day)
  );
}

export function sortReportsNewestFirst(reports: ReportModel[]): ReportModel[] {
  return [...reports].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getMonthIndex(monthName: string): number {
  const idx = MONTHS_ES_TITLE.findIndex(
    (m) => m.toLowerCase() === monthName.trim().toLowerCase()
  );
  return idx >= 0 ? idx : 0;
}

export interface MonthlyFinancialSummary {
  previousBalance: number;
  monthlyIncomes: PaymentModel[];
  monthlyExpenses: ExpenseModel[];
  totalIncomes: number;
  totalExpenses: number;
  finalBalance: number;
}

export function calculateMonthlyFinancialSummary(
  payments: PaymentModel[],
  expenses: ExpenseModel[],
  month: string,
  year: string
): MonthlyFinancialSummary {
  const targetYear = Number(year);
  const targetMonthIdx = getMonthIndex(month);
  const targetOrder = targetYear * 12 + targetMonthIdx;

  let prevIncomes = 0;
  let prevExpenses = 0;

  const monthlyIncomes: PaymentModel[] = [];
  for (const p of payments) {
    if (p.status !== 'paid') continue;
    const pOrder = Number(p.year) * 12 + getMonthIndex(p.month);
    if (pOrder < targetOrder) {
      prevIncomes += p.amount;
    } else if (pOrder === targetOrder) {
      monthlyIncomes.push(p);
    }
  }

  const monthlyExpenses: ExpenseModel[] = [];
  for (const e of expenses) {
    const eOrder = Number(e.year) * 12 + getMonthIndex(e.month);
    if (eOrder < targetOrder) {
      prevExpenses += e.amount;
    } else if (eOrder === targetOrder) {
      monthlyExpenses.push(e);
    }
  }

  const previousBalance = prevIncomes - prevExpenses;
  const totalIncomes = monthlyIncomes.reduce((acc, p) => acc + p.amount, 0);
  const totalExpenses = monthlyExpenses.reduce((acc, e) => acc + e.amount, 0);
  const finalBalance = previousBalance + totalIncomes - totalExpenses;

  return {
    previousBalance,
    monthlyIncomes,
    monthlyExpenses,
    totalIncomes,
    totalExpenses,
    finalBalance,
  };
}

export function formatDateDDMMYYYY(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export function formatDateTime(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  return `${formatDateDDMMYYYY(d)} ${formatTimeHHMM(d)}`;
}

export function formatTimeHHMM(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  const hours = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${hours}:${mins}`;
}

export interface CalendarCell {
  date: Date;
  inCurrentMonth: boolean;
}

export function getMonthCalendarDays(year: number, monthIndex: number): CalendarCell[] {
  const firstDay = new Date(year, monthIndex, 1);
  const startOffset = firstDay.getDay();
  const cells: CalendarCell[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(year, monthIndex, 1 - startOffset + i);
    cells.push({
      date: d,
      inCurrentMonth: d.getMonth() === monthIndex,
    });
  }
  return cells;
}

export function getMonthLabel(year: number, monthIndex: number): string {
  return `${MONTHS_ES_TITLE[monthIndex] ?? ''} ${year}`;
}
