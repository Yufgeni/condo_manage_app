import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateMonthlyFinancialSummary,
  encodeEmailKey,
  filterVisitorsByDateRange,
  getActiveVisitors,
  getPastVisitors,
  getTodayVisitors,
  hasDuplicateEmail,
  isSessionDisplaced,
  matchesResidentRecord,
  normalizeEmail,
  validateAmount,
  validateEmail,
  validatePassword,
  validatePhone,
  validateRequired,
} from './condominioLogic';
import { numberToWordsSpanish } from './numberToWordsSpanish';
import type { ExpenseModel, PaymentModel, VisitorModel } from '../types/models';

test('validators enforce email, password, required, phone, and amount rules', () => {
  assert.equal(validateEmail(''), 'El correo es requerido');
  assert.equal(validateEmail('invalido'), 'Correo inválido');
  assert.equal(validateEmail('fernoxxo@gmail.com'), null);
  assert.equal(validateEmail('usuario@privada.digital'), null);

  assert.equal(validatePassword(''), 'La contraseña es requerida');
  assert.equal(validatePassword('12345'), 'Mínimo 6 caracteres');
  assert.equal(validatePassword('claveSegura123'), null);

  assert.equal(validateRequired('  ', 'Marca'), 'Marca es requerido');
  assert.equal(validateRequired('Toyota', 'Marca'), null);

  assert.equal(validatePhone('12345'), 'Teléfono inválido (mínimo 10 dígitos)');
  assert.equal(validatePhone('5512345678'), null);

  assert.equal(validateAmount('0'), 'Ingresa un monto válido mayor a 0');
  assert.equal(validateAmount('1500'), null);
});

test('numberToWordsSpanish converts Mexican peso amounts accurately', () => {
  assert.equal(numberToWordsSpanish(1500), '(MIL QUINIENTOS PESOS 00/100 M.N.)');
  assert.equal(numberToWordsSpanish(100), '(CIEN PESOS 00/100 M.N.)');
  assert.equal(numberToWordsSpanish(2345.5), '(DOS MIL TRESCIENTOS CUARENTA Y CINCO PESOS 50/100 M.N.)');
  assert.equal(numberToWordsSpanish(0), '(CERO PESOS 00/100 M.N.)');
});

test('encodeEmailKey is deterministic, case-insensitive, injective, and Firestore ID compliant', () => {
  const k1 = encodeEmailKey('Fernoxxo@Gmail.com ');
  const k2 = encodeEmailKey('fernoxxo@gmail.com');
  assert.equal(k1, k2);
  assert.match(k1, /^[a-zA-Z0-9_-]+$/);
  assert.ok(k1.length <= 128);

  // Injectivity: dot vs dash vs underscore produce distinct keys
  const dot = encodeEmailKey('a.b@gmail.com');
  const dash = encodeEmailKey('a-b@gmail.com');
  const under = encodeEmailKey('a_b@gmail.com');
  assert.notEqual(dot, dash);
  assert.notEqual(dot, under);
  assert.notEqual(dash, under);

  // Ultra-long email still fits within 128 characters
  const longKey = encodeEmailKey(`${'a'.repeat(120)}@subdomain.example.com`);
  assert.ok(longKey.length <= 128);
  assert.match(longKey, /^[a-zA-Z0-9_-]+$/);
});

test('hasDuplicateEmail prevents duplicate users or invitations regardless of case/whitespace', () => {
  const users = [{ email: 'residente1@gmail.com' }];
  const invitations = [{ email: 'vigilante1@gmail.com', status: 'pending' as const }];

  assert.equal(hasDuplicateEmail(' RESIDENTE1@GMAIL.COM ', users, invitations), true);
  assert.equal(hasDuplicateEmail('Vigilante1@gmail.com', users, invitations), true);
  assert.equal(hasDuplicateEmail('nuevo@gmail.com', users, invitations), false);
  assert.equal(normalizeEmail('  Nuevo@Gmail.COM '), 'nuevo@gmail.com');
});

test('isSessionDisplaced detects concurrent session takeover cleanly', () => {
  assert.equal(isSessionDisplaced('sess_a', 'sess_a'), false);
  assert.equal(isSessionDisplaced('sess_a', 'sess_b'), true);
  assert.equal(isSessionDisplaced(null, 'sess_b'), false);
  assert.equal(isSessionDisplaced('sess_a', undefined), false);
});

test('matchesResidentRecord links both pre-claimed email records and claimed uid records', () => {
  const user = {
    id: 'uid_abc123',
    email: 'Vecino@Gmail.com',
    profileDocId: encodeEmailKey('vecino@gmail.com'),
  };
  assert.equal(matchesResidentRecord({ residentId: 'uid_abc123' }, user), true);
  assert.equal(matchesResidentRecord({ residentId: user.profileDocId }, user), true);
  assert.equal(matchesResidentRecord({ residentEmail: 'vecino@gmail.com' }, user), true);
  assert.equal(
    matchesResidentRecord({ residentId: 'other_uid', residentEmail: 'otro@gmail.com' }, user),
    false
  );
});

test('calculateMonthlyFinancialSummary computes previous balance, incomes, expenses, and final balance', () => {
  const payments: PaymentModel[] = [
    {
      id: '1',
      residentId: '2',
      amount: 1500,
      month: 'Enero',
      year: '2026',
      status: 'paid',
      createdAt: '2026-01-05T10:00:00.000Z',
    },
    {
      id: '2',
      residentId: '2',
      amount: 2000,
      month: 'Febrero',
      year: '2026',
      status: 'paid',
      createdAt: '2026-02-05T10:00:00.000Z',
    },
    {
      id: '3',
      residentId: '4',
      amount: 1500,
      month: 'Febrero',
      year: '2026',
      status: 'pending', // Pending should not be counted in paid incomes
      createdAt: '2026-02-06T10:00:00.000Z',
    },
  ];
  const expenses: ExpenseModel[] = [
    {
      id: 'e1',
      concept: 'Jardinero',
      amount: 500,
      month: 'Enero',
      year: 2026,
      createdAt: '2026-01-10T10:00:00.000Z',
    },
    {
      id: 'e2',
      concept: 'CFE',
      amount: 700,
      month: 'Febrero',
      year: 2026,
      createdAt: '2026-02-12T10:00:00.000Z',
    },
  ];

  const summary = calculateMonthlyFinancialSummary(payments, expenses, 'Febrero', '2026');
  assert.equal(summary.previousBalance, 1000);
  assert.equal(summary.totalIncomes, 2000);
  assert.equal(summary.totalExpenses, 700);
  assert.equal(summary.finalBalance, 2300);
});

test('visitor filtering tracks active visitors, today/past splits, and date range history', () => {
  const ref = new Date(2026, 4, 15, 14, 0, 0);
  const visitors: VisitorModel[] = [
    {
      id: '1',
      residentId: '2',
      name: 'Pedro Picapiedra',
      carBrand: 'Toyota',
      carModel: 'Corolla',
      carColor: 'Plata',
      carPlates: 'P-001',
      entryAt: new Date(2026, 4, 14, 10, 0, 0).toISOString(),
      exitAt: new Date(2026, 4, 14, 12, 0, 0).toISOString(),
    },
    {
      id: '2',
      residentId: '2',
      name: 'Pablo Marmol',
      carBrand: 'Honda',
      carModel: 'Civic',
      carColor: 'Gris',
      carPlates: 'XYZ-789',
      entryAt: new Date(2026, 4, 15, 11, 30, 0).toISOString(),
      exitAt: null,
    },
  ];

  assert.equal(getActiveVisitors(visitors).length, 1);
  assert.equal(getActiveVisitors(visitors)[0].name, 'Pablo Marmol');
  assert.equal(getTodayVisitors(visitors, ref).length, 1);
  assert.equal(getPastVisitors(visitors, ref).length, 1);

  const range = filterVisitorsByDateRange(
    visitors,
    new Date(2026, 4, 14),
    new Date(2026, 4, 15),
    '2'
  );
  assert.equal(range.length, 2);
});
