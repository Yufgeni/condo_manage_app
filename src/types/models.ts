export type UserRole = 'admin' | 'resident' | 'guard';

export interface UserModel {
  id: string;
  email: string;
  name: string;
  lastName: string;
  role: UserRole;
  photoUrl?: string;
  isOnDuty: boolean;
  phone?: string;
  unitNumber?: string;
  livesInCondo: boolean;
  signatureUrl?: string;
  isTreasurer: boolean;
  invitationId?: string;
  profileDocId?: string;
  activeSessionId?: string;
}

export interface InvitationModel {
  id: string; // deterministic emailKey
  email: string;
  name: string;
  lastName: string;
  role: UserRole;
  phone?: string;
  unitNumber?: string;
  shift?: string;
  livesInCondo: boolean;
  isTreasurer: boolean;
  isOnDuty: boolean;
  status: 'pending' | 'claimed';
  claimedByUid?: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CarInfo {
  brand: string;
  year: string;
  color: string;
  plates: string;
}

export interface ResidentModel {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  unitNumber: string;
  cars: CarInfo[];
  photoUrl?: string;
}

export interface GuardModel {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  shift: string;
  isOnDuty: boolean;
  photoUrl?: string;
}

export interface PaymentModel {
  id: string;
  residentId: string;
  residentEmail?: string;
  residentName?: string;
  residentPhone?: string;
  amount: number;
  month: string;
  year: string;
  status: 'paid' | 'pending';
  paymentMethod?: string;
  receiptUrl?: string;
  createdAt: string; // ISO string
  description?: string;
}

export interface ExpenseModel {
  id: string;
  concept: string;
  description?: string;
  amount: number;
  month: string;
  year: number;
  expenseDate?: string; // YYYY-MM-DD
  createdAt: string; // ISO string
}

export interface ReportModel {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  status: 'pending' | 'resolved';
  createdAt: string; // ISO string
  createdBy: string;
  authorRole?: UserRole;
}

export interface VisitorModel {
  id: string;
  residentId: string;
  residentEmail?: string;
  name: string;
  carBrand: string;
  carModel: string;
  carColor: string;
  carPlates: string;
  entryAt: string; // ISO string
  exitAt?: string | null; // ISO string or null if active
  guardId?: string;
  guardName?: string;
  idImageUrl?: string;
  comments?: string;
  unitNumber?: string;
}

export type RouteName =
  | '/login'
  | '/admin'
  | '/admin-profiles'
  | '/admin-signature'
  | '/residents'
  | '/add-resident'
  | '/guards'
  | '/finance'
  | '/income'
  | '/approve-payments'
  | '/expense'
  | '/manage-movements'
  | '/admin-reports'
  | '/view-reports'
  | '/resident'
  | '/resident-payments-menu'
  | '/upload-payment'
  | '/payment-history'
  | '/visitors'
  | '/add-visitor'
  | '/guard-on-duty'
  | '/resident-profile'
  | '/guard'
  | '/guard-visitor-registration'
  | '/active-visitors'
  | '/visitor-history'
  | '/guard-upload'
  | '/guard-reports'
  | '/guard-residents'
  | '/admin-visitors'
  | '/resident-visitor-calendar';

export interface RouteEntry {
  name: RouteName;
  params?: {
    residentId?: string;
  };
}

export const MONTHS_ES_TITLE = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
] as const;

export const FINANCE_YEARS = Array.from({ length: 10 }, (_, i) => String(2024 + i));

export const DEFAULT_INCOME_CONCEPTS: readonly string[] = [
  'Mantenimiento',
  'Recargos',
  'Cuota extraordinaria',
];

export const DEFAULT_EXPENSE_CONCEPTS: readonly string[] = [
  'Vigilancia',
  'Jardinero',
  'Agua',
  'CFE',
  'Mantenimiento',
  'Varios',
];

export const APP_CONSTANTS = {
  appName: 'Privada Acacias',
  associationName: 'Asociación de colonos de la prolongación de la calle Acacias A.C.',
  roles: {
    admin: 'admin' as UserRole,
    resident: 'resident' as UserRole,
    guard: 'guard' as UserRole,
  },
};
