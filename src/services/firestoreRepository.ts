import { User as FirebaseUser } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';
import {
  APP_CONSTANTS,
  CarInfo,
  DEFAULT_EXPENSE_CONCEPTS,
  DEFAULT_INCOME_CONCEPTS,
  ExpenseModel,
  GuardModel,
  InvitationModel,
  PaymentModel,
  ReportModel,
  ResidentModel,
  UserModel,
  UserRole,
  VisitorModel,
} from '../types/models';
import { handleFirestoreError, OperationType } from './firestoreError';
import {
  BLUEPRINT_LIMITS,
  clampMediaUrl,
  clampOptionalString,
  clampString,
  encodeEmailKey,
  normalizeAmount,
  normalizeEmail,
  normalizeExpenseDate,
  normalizeMonth,
  normalizeRole,
  normalizeYearInt,
  normalizeYearString,
  sanitizeCars,
  sanitizeId,
  stripUndefined,
} from './firestoreValidation';
import { getFullName, hasDuplicateEmail } from '../utils/condominioLogic';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'fernoxxo@gmail.com';

export interface TreasurySettingsModel {
  treasurerUserId: string;
  treasurerName: string;
  signatureUrl?: string;
  associationName: string;
}

export interface ConceptRecord {
  id: string;
  name: string;
  type: 'income' | 'expense';
}

export type BootstrapUserResult =
  | { status: 'ok'; profile: UserModel }
  | { status: 'email_unverified'; email: string }
  | { status: 'unregistered'; email: string }
  | { status: 'already_claimed'; email: string };

export interface CreateProfileInput {
  email: string;
  name: string;
  lastName: string;
  role: UserRole;
  phone?: string;
  unitNumber?: string;
  shift?: string;
  livesInCondo: boolean;
  isTreasurer: boolean;
  isOnDuty?: boolean;
  cars?: CarInfo[];
}

export interface UpdateProfileInput {
  name?: string;
  lastName?: string;
  role?: UserRole;
  phone?: string;
  unitNumber?: string;
  shift?: string;
  livesInCondo?: boolean;
  isTreasurer?: boolean;
  isOnDuty?: boolean;
}

function timestampToIso(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string' && val.length > 0) {
    return val;
  }
  return new Date().toISOString();
}

function mapUserDoc(id: string, data: Record<string, unknown>): UserModel {
  return {
    id,
    email: normalizeEmail(String(data.email ?? '')),
    name: String(data.name ?? ''),
    lastName: String(data.lastName ?? ''),
    role: normalizeRole(String(data.role ?? 'resident')),
    photoUrl: typeof data.photoUrl === 'string' ? data.photoUrl : undefined,
    isOnDuty: Boolean(data.isOnDuty),
    phone: typeof data.phone === 'string' ? data.phone : undefined,
    unitNumber: typeof data.unitNumber === 'string' ? data.unitNumber : undefined,
    livesInCondo: Boolean(data.livesInCondo),
    signatureUrl: typeof data.signatureUrl === 'string' ? data.signatureUrl : undefined,
    isTreasurer: Boolean(data.isTreasurer),
    invitationId: typeof data.invitationId === 'string' ? data.invitationId : undefined,
    profileDocId: typeof data.profileDocId === 'string' ? data.profileDocId : undefined,
    activeSessionId: typeof data.activeSessionId === 'string' ? data.activeSessionId : undefined,
  };
}

function mapInvitationDoc(id: string, data: Record<string, unknown>): InvitationModel {
  return {
    id,
    email: normalizeEmail(String(data.email ?? '')),
    name: String(data.name ?? ''),
    lastName: String(data.lastName ?? ''),
    role: normalizeRole(String(data.role ?? 'resident')),
    phone: typeof data.phone === 'string' ? data.phone : undefined,
    unitNumber: typeof data.unitNumber === 'string' ? data.unitNumber : undefined,
    shift: typeof data.shift === 'string' ? data.shift : undefined,
    livesInCondo: Boolean(data.livesInCondo),
    isTreasurer: Boolean(data.isTreasurer),
    isOnDuty: Boolean(data.isOnDuty),
    status: data.status === 'claimed' ? 'claimed' : 'pending',
    claimedByUid: typeof data.claimedByUid === 'string' ? data.claimedByUid : null,
    createdBy: String(data.createdBy ?? ''),
    createdAt: timestampToIso(data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
  };
}

function mapResidentDoc(id: string, data: Record<string, unknown>): ResidentModel {
  const rawCars = Array.isArray(data.cars) ? (data.cars as CarInfo[]) : [];
  return {
    id,
    userId: String(data.userId ?? id),
    name: String(data.name ?? ''),
    email: normalizeEmail(String(data.email ?? '')),
    phone: String(data.phone ?? ''),
    unitNumber: String(data.unitNumber ?? 'S/N'),
    cars: rawCars.map((c) => ({
      brand: String(c.brand ?? ''),
      year: String(c.year ?? ''),
      color: String(c.color ?? ''),
      plates: String(c.plates ?? ''),
    })),
    photoUrl: typeof data.photoUrl === 'string' ? data.photoUrl : undefined,
  };
}

function mapDirectoryDoc(id: string, data: Record<string, unknown>): ResidentModel {
  return {
    id,
    userId: String(data.residentId ?? id),
    name: String(data.name ?? ''),
    email: '',
    phone: '',
    unitNumber: String(data.unitNumber ?? 'S/N'),
    cars: [],
  };
}

function mapGuardDoc(id: string, data: Record<string, unknown>): GuardModel {
  return {
    id,
    userId: String(data.userId ?? id),
    name: String(data.name ?? ''),
    email: '',
    phone: String(data.workPhone ?? ''),
    shift: String(data.shift ?? 'Matutino'),
    isOnDuty: Boolean(data.isOnDuty),
  };
}

function mapPaymentDoc(id: string, data: Record<string, unknown>): PaymentModel {
  return {
    id,
    residentId: String(data.residentId ?? ''),
    residentEmail: typeof data.residentEmail === 'string' ? normalizeEmail(data.residentEmail) : undefined,
    residentName: typeof data.residentName === 'string' ? data.residentName : undefined,
    residentPhone: typeof data.residentPhone === 'string' ? data.residentPhone : undefined,
    amount: Number(data.amount ?? 0),
    month: String(data.month ?? 'Enero'),
    year: String(data.year ?? new Date().getFullYear()),
    status: data.status === 'paid' ? 'paid' : 'pending',
    paymentMethod: typeof data.paymentMethod === 'string' ? data.paymentMethod : 'Transferencia',
    receiptUrl: typeof data.receiptUrl === 'string' ? data.receiptUrl : undefined,
    createdAt: timestampToIso(data.createdAt),
    description: typeof data.description === 'string' ? data.description : undefined,
  };
}

function mapExpenseDoc(id: string, data: Record<string, unknown>): ExpenseModel {
  return {
    id,
    concept: String(data.concept ?? ''),
    description: typeof data.description === 'string' ? data.description : undefined,
    amount: Number(data.amount ?? 0),
    month: String(data.month ?? 'Enero'),
    year: Number(data.year ?? new Date().getFullYear()),
    expenseDate: typeof data.expenseDate === 'string' ? data.expenseDate : undefined,
    createdAt: timestampToIso(data.createdAt),
  };
}

function mapVisitorDoc(id: string, data: Record<string, unknown>): VisitorModel {
  return {
    id,
    residentId: String(data.residentId ?? ''),
    residentEmail: typeof data.residentEmail === 'string' ? normalizeEmail(data.residentEmail) : undefined,
    name: String(data.name ?? ''),
    carBrand: String(data.carBrand ?? ''),
    carModel: String(data.carModel ?? ''),
    carColor: String(data.carColor ?? ''),
    carPlates: String(data.carPlates ?? ''),
    entryAt: typeof data.entryAt === 'string' ? data.entryAt : timestampToIso(data.createdAt),
    exitAt: typeof data.exitAt === 'string' ? data.exitAt : null,
    guardId: typeof data.guardId === 'string' ? data.guardId : undefined,
    guardName: typeof data.guardName === 'string' ? data.guardName : undefined,
    idImageUrl: typeof data.idImageUrl === 'string' ? data.idImageUrl : undefined,
    comments: typeof data.comments === 'string' ? data.comments : undefined,
    unitNumber: typeof data.unitNumber === 'string' ? data.unitNumber : undefined,
  };
}

function mapReportDoc(id: string, data: Record<string, unknown>): ReportModel {
  return {
    id,
    title: String(data.title ?? ''),
    description: String(data.description ?? ''),
    imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : undefined,
    status: data.status === 'resolved' ? 'resolved' : 'pending',
    createdAt: timestampToIso(data.createdAt),
    createdBy: String(data.createdBy ?? ''),
    authorRole: normalizeRole(String(data.authorRole ?? 'guard')),
  };
}

/**
 * Verifies the authenticated Firebase user against Firestore:
 * 1) Requires verified email.
 * 2) If `/users/{uid}` exists, stamps the single active `activeSessionId` and returns their exact Admin-controlled profile.
 * 3) If first login for `fernoxxo@gmail.com`, bootstraps primary Administrator atomically.
 * 4) Otherwise, looks up their Admin-created `/invitations` record by email and atomically claims it with the exact assigned role (admin, resident, or guard).
 * 5) Rejects unregistered emails and already-claimed accounts cleanly.
 */
export async function bootstrapFirebaseUser(
  fbUser: FirebaseUser,
  sessionId: string
): Promise<BootstrapUserResult> {
  const rawEmail = (fbUser.email || '').trim();
  const email = normalizeEmail(rawEmail);
  if (!email) {
    return { status: 'unregistered', email: '' };
  }
  if (!fbUser.emailVerified) {
    return { status: 'email_unverified', email };
  }

  // Force-refresh ID token so Firestore rules see `request.auth.token.email_verified == true`
  // immediately after the user clicks the email verification link.
  try {
    await fbUser.getIdToken(true);
  } catch {
    // Continue with current token if refresh fails transiently
  }

  const uid = sanitizeId(fbUser.uid, 'user');
  const emailKey = encodeEmailKey(email);
  const userRef = doc(db, 'users', uid);

  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
  }

  if (snap.exists()) {
    const existingProfile = mapUserDoc(snap.id, snap.data() as Record<string, unknown>);
    try {
      await updateDoc(userRef, {
        activeSessionId: sessionId,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
    }
    return {
      status: 'ok',
      profile: {
        ...existingProfile,
        activeSessionId: sessionId,
      },
    };
  }

  // Case A: First-time login of the bootstrapped primary Administrator
  if (email === BOOTSTRAPPED_ADMIN_EMAIL) {
    const displayParts = (fbUser.displayName || 'Administrador Principal').trim().split(/\s+/);
    const firstName = clampString(displayParts[0] || 'Administrador', BLUEPRINT_LIMITS.nameMaxLength);
    const lastName = clampString(displayParts.slice(1).join(' '), BLUEPRINT_LIMITS.nameMaxLength);
    const fullName = clampString(`${firstName} ${lastName}`.trim() || firstName, BLUEPRINT_LIMITS.fullNameMaxLength);
    const unitNumber = 'A-100';

    const batch = writeBatch(db);
    batch.set(doc(db, 'admins', uid), {
      uid,
      email,
      grantedBy: uid,
      createdAt: serverTimestamp(),
    });
    batch.set(
      userRef,
      stripUndefined({
        uid,
        email,
        name: firstName,
        lastName,
        role: 'admin',
        isOnDuty: false,
        phone: '',
        unitNumber,
        livesInCondo: true,
        isTreasurer: true,
        profileDocId: emailKey,
        activeSessionId: sessionId,
        photoUrl: clampOptionalString(fbUser.photoURL, BLUEPRINT_LIMITS.photoUrlMaxLength),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
    batch.set(
      doc(db, 'residents', emailKey),
      stripUndefined({
        userId: uid,
        name: fullName,
        email,
        phone: '',
        unitNumber,
        cars: [],
        photoUrl: clampOptionalString(fbUser.photoURL, BLUEPRINT_LIMITS.photoUrlMaxLength),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
    batch.set(doc(db, 'directory', emailKey), {
      residentId: emailKey,
      name: fullName,
      unitNumber,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'settings', 'treasury'), {
      treasurerUserId: uid,
      treasurerName: fullName,
      associationName: APP_CONSTANTS.associationName,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
    }

    return {
      status: 'ok',
      profile: {
        id: uid,
        email,
        name: firstName,
        lastName,
        role: 'admin',
        photoUrl: fbUser.photoURL ?? undefined,
        isOnDuty: false,
        phone: '',
        unitNumber,
        livesInCondo: true,
        isTreasurer: true,
        profileDocId: emailKey,
        activeSessionId: sessionId,
      },
    };
  }

  // Case B: Look up Admin-created invitation matching this verified email
  let inviteQuerySnap;
  try {
    inviteQuerySnap = await getDocs(
      query(collection(db, 'invitations'), where('email', '==', email), limit(1))
    );
    if (inviteQuerySnap.empty && rawEmail && rawEmail !== email) {
      inviteQuerySnap = await getDocs(
        query(collection(db, 'invitations'), where('email', '==', rawEmail), limit(1))
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'invitations');
  }

  if (!inviteQuerySnap.empty) {
    const inviteDoc = inviteQuerySnap.docs[0];
    const invite = mapInvitationDoc(inviteDoc.id, inviteDoc.data() as Record<string, unknown>);

    if (invite.status === 'claimed' && invite.claimedByUid && invite.claimedByUid !== uid) {
      return { status: 'already_claimed', email };
    }

    let preRegisteredResidentId: string | null = null;
    if (invite.role === 'resident' || (invite.role === 'admin' && invite.livesInCondo)) {
      try {
        const resSnap = await getDocs(
          query(collection(db, 'residents'), where('email', '==', email), limit(1))
        );
        if (!resSnap.empty) {
          preRegisteredResidentId = resSnap.docs[0].id;
        }
      } catch {
        // Safe fallback if resident record wasn't created separately
      }
    }

    const batch = writeBatch(db);
    batch.update(doc(db, 'invitations', invite.id), {
      status: 'claimed',
      claimedByUid: uid,
      updatedAt: serverTimestamp(),
    });
    batch.set(
      userRef,
      stripUndefined({
        uid,
        email,
        name: clampString(invite.name, BLUEPRINT_LIMITS.nameMaxLength) || 'Usuario',
        lastName: clampString(invite.lastName, BLUEPRINT_LIMITS.nameMaxLength),
        role: invite.role,
        isOnDuty: Boolean(invite.isOnDuty),
        phone: clampOptionalString(invite.phone, BLUEPRINT_LIMITS.phoneMaxLength),
        unitNumber: clampOptionalString(invite.unitNumber, BLUEPRINT_LIMITS.unitMaxLength),
        livesInCondo: Boolean(invite.livesInCondo),
        isTreasurer: Boolean(invite.isTreasurer),
        photoUrl: clampOptionalString(fbUser.photoURL, BLUEPRINT_LIMITS.photoUrlMaxLength),
        invitationId: invite.id,
        profileDocId: preRegisteredResidentId ?? invite.id,
        activeSessionId: sessionId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );

    if (invite.role === 'admin') {
      batch.set(doc(db, 'admins', uid), {
        uid,
        email,
        grantedBy: sanitizeId(invite.createdBy, 'admin'),
        invitationId: invite.id,
        createdAt: serverTimestamp(),
      });
    }

    if (preRegisteredResidentId) {
      batch.update(doc(db, 'residents', preRegisteredResidentId), {
        userId: uid,
        updatedAt: serverTimestamp(),
      });
    }

    if (invite.role === 'guard') {
      batch.update(doc(db, 'guards', invite.id), {
        userId: uid,
        updatedAt: serverTimestamp(),
      });
    }

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
    }

    return {
      status: 'ok',
      profile: {
        id: uid,
        email,
        name: invite.name,
        lastName: invite.lastName,
        role: invite.role,
        photoUrl: fbUser.photoURL ?? undefined,
        isOnDuty: Boolean(invite.isOnDuty),
        phone: invite.phone,
        unitNumber: invite.unitNumber,
        livesInCondo: Boolean(invite.livesInCondo),
        isTreasurer: Boolean(invite.isTreasurer),
        invitationId: invite.id,
        profileDocId: preRegisteredResidentId ?? invite.id,
        activeSessionId: sessionId,
      },
    };
  }

  // Case C: Fallback for legacy profiles previously created directly in /users/{legacyId} by Admin
  let legacyUserSnap;
  try {
    legacyUserSnap = await getDocs(
      query(collection(db, 'users'), where('email', '==', email), limit(1))
    );
    if (legacyUserSnap.empty && rawEmail && rawEmail !== email) {
      legacyUserSnap = await getDocs(
        query(collection(db, 'users'), where('email', '==', rawEmail), limit(1))
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }

  if (legacyUserSnap.empty) {
    return { status: 'unregistered', email };
  }

  const legacyDoc = legacyUserSnap.docs[0];
  const legacyProfile = mapUserDoc(legacyDoc.id, legacyDoc.data() as Record<string, unknown>);
  const legacyId = legacyDoc.id;

  let legacyResidentId: string | null = null;
  if (legacyProfile.role === 'resident' || (legacyProfile.role === 'admin' && legacyProfile.livesInCondo)) {
    try {
      const resSnap = await getDocs(
        query(collection(db, 'residents'), where('email', '==', email), limit(1))
      );
      if (!resSnap.empty) {
        legacyResidentId = resSnap.docs[0].id;
      }
    } catch {
      // Safe fallback
    }
  }

  const legacyBatch = writeBatch(db);
  legacyBatch.set(
    userRef,
    stripUndefined({
      uid,
      email,
      name: clampString(legacyProfile.name, BLUEPRINT_LIMITS.nameMaxLength) || 'Usuario',
      lastName: clampString(legacyProfile.lastName, BLUEPRINT_LIMITS.nameMaxLength),
      role: legacyProfile.role,
      isOnDuty: Boolean(legacyProfile.isOnDuty),
      phone: clampOptionalString(legacyProfile.phone, BLUEPRINT_LIMITS.phoneMaxLength),
      unitNumber: clampOptionalString(legacyProfile.unitNumber, BLUEPRINT_LIMITS.unitMaxLength),
      livesInCondo: Boolean(legacyProfile.livesInCondo),
      isTreasurer: Boolean(legacyProfile.isTreasurer),
      photoUrl: clampOptionalString(fbUser.photoURL, BLUEPRINT_LIMITS.photoUrlMaxLength),
      invitationId: legacyId,
      profileDocId: legacyResidentId ?? legacyId,
      activeSessionId: sessionId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );
  legacyBatch.delete(doc(db, 'users', legacyId));

  if (legacyProfile.role === 'admin') {
    legacyBatch.set(doc(db, 'admins', uid), {
      uid,
      email,
      grantedBy: sanitizeId(legacyId, 'admin'),
      invitationId: legacyId,
      createdAt: serverTimestamp(),
    });
    legacyBatch.delete(doc(db, 'admins', legacyId));
  }

  if (legacyResidentId) {
    legacyBatch.update(doc(db, 'residents', legacyResidentId), {
      userId: uid,
      updatedAt: serverTimestamp(),
    });
  }

  if (legacyProfile.role === 'guard') {
    legacyBatch.update(doc(db, 'guards', legacyId), {
      userId: uid,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await legacyBatch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }

  return {
    status: 'ok',
    profile: {
      ...legacyProfile,
      id: uid,
      email,
      photoUrl: fbUser.photoURL ?? legacyProfile.photoUrl,
      invitationId: legacyId,
      profileDocId: legacyResidentId ?? legacyId,
      activeSessionId: sessionId,
    },
  };
}

export interface RoleSubscriptionCallbacks {
  onSelfUser: (user: UserModel) => void;
  onUsers: (users: UserModel[]) => void;
  onInvitations: (invitations: InvitationModel[]) => void;
  onResidents: (residents: ResidentModel[]) => void;
  onGuards: (guards: GuardModel[]) => void;
  onPayments: (payments: PaymentModel[]) => void;
  onExpenses: (expenses: ExpenseModel[]) => void;
  onConcepts: (concepts: ConceptRecord[]) => void;
  onVisitors: (visitors: VisitorModel[]) => void;
  onReports: (reports: ReportModel[]) => void;
  onTreasurySettings: (settings: TreasurySettingsModel | null) => void;
}

/**
 * Attaches role-scoped, strictly bounded Firestore listeners.
 * Every query matches `firestore.rules` `allow list` conditions.
 * Also monitors `/users/{uid}` in real time for single-session displacement and Admin role updates.
 */
export function subscribeRoleCollections(
  profile: UserModel,
  cb: RoleSubscriptionCallbacks
): Unsubscribe {
  const unsubs: Unsubscribe[] = [];
  const uid = profile.id;
  const userEmailLower = normalizeEmail(profile.email);

  // Always watch own user document for single-session enforcement & live role/profile sync
  unsubs.push(
    onSnapshot(
      doc(db, 'users', uid),
      (snap) => {
        if (!snap.exists()) return;
        const mapped = mapUserDoc(snap.id, snap.data() as Record<string, unknown>);
        cb.onSelfUser(mapped);
        if (profile.role !== 'admin') {
          cb.onUsers([mapped]);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `users/${uid}`)
    )
  );

  // Treasury settings (for receipts) — Admin and Residents
  if (profile.role === 'admin' || profile.role === 'resident') {
    unsubs.push(
      onSnapshot(
        doc(db, 'settings', 'treasury'),
        (snap) => {
          if (!snap.exists()) {
            cb.onTreasurySettings(null);
            return;
          }
          const d = snap.data() as Record<string, unknown>;
          cb.onTreasurySettings({
            treasurerUserId: String(d.treasurerUserId ?? ''),
            treasurerName: String(d.treasurerName ?? 'Tesorería'),
            signatureUrl: typeof d.signatureUrl === 'string' ? d.signatureUrl : undefined,
            associationName: String(d.associationName ?? APP_CONSTANTS.associationName),
          });
        },
        (err) => handleFirestoreError(err, OperationType.GET, 'settings/treasury')
      )
    );
  }

  if (profile.role === 'admin') {
    unsubs.push(
      onSnapshot(
        query(collection(db, 'users'), limit(100)),
        (snap) => {
          cb.onUsers(snap.docs.map((d) => mapUserDoc(d.id, d.data() as Record<string, unknown>)));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'users')
      )
    );
    unsubs.push(
      onSnapshot(
        query(collection(db, 'invitations'), limit(100)),
        (snap) => {
          const list = snap.docs
            .map((d) => mapInvitationDoc(d.id, d.data() as Record<string, unknown>))
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          cb.onInvitations(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'invitations')
      )
    );
    unsubs.push(
      onSnapshot(
        query(collection(db, 'residents'), limit(100)),
        (snap) => {
          cb.onResidents(
            snap.docs.map((d) => mapResidentDoc(d.id, d.data() as Record<string, unknown>))
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'residents')
      )
    );
    unsubs.push(
      onSnapshot(
        query(collection(db, 'guards'), limit(50)),
        (snap) => {
          cb.onGuards(snap.docs.map((d) => mapGuardDoc(d.id, d.data() as Record<string, unknown>)));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'guards')
      )
    );
    unsubs.push(
      onSnapshot(
        query(collection(db, 'payments'), limit(200)),
        (snap) => {
          const list = snap.docs
            .map((d) => mapPaymentDoc(d.id, d.data() as Record<string, unknown>))
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          cb.onPayments(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'payments')
      )
    );
    unsubs.push(
      onSnapshot(
        query(collection(db, 'expenses'), limit(200)),
        (snap) => {
          const list = snap.docs
            .map((d) => mapExpenseDoc(d.id, d.data() as Record<string, unknown>))
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          cb.onExpenses(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'expenses')
      )
    );
    unsubs.push(
      onSnapshot(
        query(collection(db, 'concepts'), limit(100)),
        (snap) => {
          cb.onConcepts(
            snap.docs.map((d) => {
              const data = d.data() as Record<string, unknown>;
              return {
                id: d.id,
                name: String(data.name ?? ''),
                type: data.type === 'expense' ? 'expense' : 'income',
              };
            })
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'concepts')
      )
    );
    unsubs.push(
      onSnapshot(
        query(collection(db, 'visitors'), limit(200)),
        (snap) => {
          const list = snap.docs
            .map((d) => mapVisitorDoc(d.id, d.data() as Record<string, unknown>))
            .sort((a, b) => new Date(b.entryAt).getTime() - new Date(a.entryAt).getTime());
          cb.onVisitors(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'visitors')
      )
    );
    unsubs.push(
      onSnapshot(
        query(collection(db, 'reports'), limit(100)),
        (snap) => {
          const list = snap.docs
            .map((d) => mapReportDoc(d.id, d.data() as Record<string, unknown>))
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          cb.onReports(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'reports')
      )
    );
  } else if (profile.role === 'guard') {
    let onDutyGuards: GuardModel[] = [];
    let selfGuards: GuardModel[] = [];
    const mergeGuards = () => {
      const map = new Map<string, GuardModel>();
      for (const g of onDutyGuards) map.set(g.id, g);
      for (const g of selfGuards) map.set(g.id, g);
      cb.onGuards(Array.from(map.values()));
    };

    unsubs.push(
      onSnapshot(
        query(collection(db, 'residents'), limit(100)),
        (snap) => {
          cb.onResidents(
            snap.docs.map((d) => mapResidentDoc(d.id, d.data() as Record<string, unknown>))
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'residents')
      )
    );
    unsubs.push(
      onSnapshot(
        query(collection(db, 'guards'), where('isOnDuty', '==', true), limit(10)),
        (snap) => {
          onDutyGuards = snap.docs.map((d) => mapGuardDoc(d.id, d.data() as Record<string, unknown>));
          mergeGuards();
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'guards')
      )
    );
    unsubs.push(
      onSnapshot(
        query(collection(db, 'guards'), where('userId', '==', uid), limit(2)),
        (snap) => {
          selfGuards = snap.docs.map((d) => mapGuardDoc(d.id, d.data() as Record<string, unknown>));
          mergeGuards();
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'guards')
      )
    );
    unsubs.push(
      onSnapshot(
        query(collection(db, 'visitors'), limit(200)),
        (snap) => {
          const list = snap.docs
            .map((d) => mapVisitorDoc(d.id, d.data() as Record<string, unknown>))
            .sort((a, b) => new Date(b.entryAt).getTime() - new Date(a.entryAt).getTime());
          cb.onVisitors(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'visitors')
      )
    );
    unsubs.push(
      onSnapshot(
        query(collection(db, 'reports'), where('createdBy', '==', uid), limit(100)),
        (snap) => {
          const list = snap.docs
            .map((d) => mapReportDoc(d.id, d.data() as Record<string, unknown>))
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          cb.onReports(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'reports')
      )
    );
  } else {
    // Resident: own resident doc (by email) + non-PII neighbor directory + active guard + own payments (by residentEmail) + income concepts + own visitors (by residentEmail)
    let ownResident: ResidentModel | null = null;
    let directoryList: ResidentModel[] = [];

    const mergeResidents = () => {
      const map = new Map<string, ResidentModel>();
      for (const item of directoryList) {
        map.set(item.id, item);
      }
      if (ownResident) {
        map.set(ownResident.id, ownResident);
      }
      cb.onResidents(Array.from(map.values()));
    };

    unsubs.push(
      onSnapshot(
        query(collection(db, 'residents'), where('email', '==', userEmailLower), limit(2)),
        (snap) => {
          ownResident = snap.docs[0]
            ? mapResidentDoc(snap.docs[0].id, snap.docs[0].data() as Record<string, unknown>)
            : null;
          mergeResidents();
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'residents')
      )
    );
    unsubs.push(
      onSnapshot(
        query(collection(db, 'directory'), limit(100)),
        (snap) => {
          directoryList = snap.docs.map((d) =>
            mapDirectoryDoc(d.id, d.data() as Record<string, unknown>)
          );
          mergeResidents();
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'directory')
      )
    );
    unsubs.push(
      onSnapshot(
        query(collection(db, 'guards'), where('isOnDuty', '==', true), limit(5)),
        (snap) => {
          cb.onGuards(snap.docs.map((d) => mapGuardDoc(d.id, d.data() as Record<string, unknown>)));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'guards')
      )
    );
    unsubs.push(
      onSnapshot(
        query(collection(db, 'payments'), where('residentEmail', '==', userEmailLower), limit(100)),
        (snap) => {
          const list = snap.docs
            .map((d) => mapPaymentDoc(d.id, d.data() as Record<string, unknown>))
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          cb.onPayments(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'payments')
      )
    );
    unsubs.push(
      onSnapshot(
        query(collection(db, 'concepts'), where('type', '==', 'income'), limit(50)),
        (snap) => {
          cb.onConcepts(
            snap.docs.map((d) => {
              const data = d.data() as Record<string, unknown>;
              return {
                id: d.id,
                name: String(data.name ?? ''),
                type: 'income',
              };
            })
          );
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'concepts')
      )
    );
    unsubs.push(
      onSnapshot(
        query(collection(db, 'visitors'), where('residentEmail', '==', userEmailLower), limit(100)),
        (snap) => {
          const list = snap.docs
            .map((d) => mapVisitorDoc(d.id, d.data() as Record<string, unknown>))
            .sort((a, b) => new Date(b.entryAt).getTime() - new Date(a.entryAt).getTime());
          cb.onVisitors(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'visitors')
      )
    );
  }

  return () => {
    for (const unsub of unsubs) {
      unsub();
    }
  };
}

// =============================================================================
// FIRESTORE MUTATIONS (Admin-Controlled Provisioning + Blueprint Validation)
// =============================================================================

/**
 * Creates an Admin-assigned invitation profile keyed deterministically by emailKey.
 * Prevents duplicate profiles/invitations and pre-creates the linked Resident/Directory or Guard record.
 */
export async function fsCreateInvitationProfile(
  adminUid: string,
  input: CreateProfileInput,
  existingUsers: UserModel[],
  existingInvitations: InvitationModel[]
): Promise<InvitationModel> {
  const email = clampString(normalizeEmail(input.email), BLUEPRINT_LIMITS.emailMaxLength);
  if (!email || !email.includes('@')) {
    throw new Error('Ingresa un correo electrónico válido.');
  }
  if (hasDuplicateEmail(email, existingUsers, existingInvitations)) {
    throw new Error('Ya existe un perfil o invitación registrada con este correo electrónico.');
  }

  const emailKey = encodeEmailKey(email);
  const name = clampString(input.name, BLUEPRINT_LIMITS.nameMaxLength) || 'Usuario';
  const lastName = clampString(input.lastName, BLUEPRINT_LIMITS.nameMaxLength);
  const role = normalizeRole(input.role);
  const phone = clampOptionalString(input.phone, BLUEPRINT_LIMITS.phoneMaxLength);
  const livesInCondo = role === 'resident' ? true : role === 'admin' ? Boolean(input.livesInCondo) : false;
  const isTreasurer = role === 'admin' ? Boolean(input.isTreasurer) : false;
  const unitNumber =
    role === 'resident' || (role === 'admin' && livesInCondo)
      ? clampOptionalString(input.unitNumber, BLUEPRINT_LIMITS.unitMaxLength) ?? 'S/N'
      : undefined;
  const shift =
    role === 'guard'
      ? clampOptionalString(input.shift || 'Matutino', BLUEPRINT_LIMITS.shiftMaxLength)
      : undefined;
  const fullName = clampString(`${name} ${lastName}`.trim() || name, BLUEPRINT_LIMITS.fullNameMaxLength);

  const batch = writeBatch(db);

  if (isTreasurer) {
    for (const u of existingUsers) {
      if (u.isTreasurer) {
        batch.update(doc(db, 'users', u.id), {
          isTreasurer: false,
          updatedAt: serverTimestamp(),
        });
      }
    }
    for (const inv of existingInvitations) {
      if (inv.status === 'pending' && inv.isTreasurer) {
        batch.update(doc(db, 'invitations', inv.id), {
          isTreasurer: false,
          updatedAt: serverTimestamp(),
        });
      }
    }
    batch.set(
      doc(db, 'settings', 'treasury'),
      stripUndefined({
        treasurerUserId: emailKey,
        treasurerName: fullName,
        associationName: APP_CONSTANTS.associationName,
        updatedBy: adminUid,
        updatedAt: serverTimestamp(),
      })
    );
  }

  batch.set(
    doc(db, 'invitations', emailKey),
    stripUndefined({
      email,
      name,
      lastName,
      role,
      phone,
      unitNumber,
      shift,
      livesInCondo,
      isTreasurer,
      isOnDuty: Boolean(input.isOnDuty),
      status: 'pending',
      claimedByUid: null,
      createdBy: sanitizeId(adminUid, 'admin'),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );

  if (role === 'resident' || (role === 'admin' && livesInCondo)) {
    const unit = unitNumber || 'S/N';
    batch.set(doc(db, 'residents', emailKey), {
      userId: emailKey,
      name: fullName,
      email,
      phone: phone ?? '',
      unitNumber: unit,
      cars: sanitizeCars(input.cars ?? []),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'directory', emailKey), {
      residentId: emailKey,
      name: fullName,
      unitNumber: unit,
      updatedAt: serverTimestamp(),
    });
  }

  if (role === 'guard') {
    batch.set(doc(db, 'guards', emailKey), {
      userId: emailKey,
      name: fullName,
      workPhone: phone ?? '',
      shift: shift ?? 'Matutino',
      isOnDuty: Boolean(input.isOnDuty),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `invitations/${emailKey}`);
  }

  const nowIso = new Date().toISOString();
  return {
    id: emailKey,
    email,
    name,
    lastName,
    role,
    phone,
    unitNumber,
    shift,
    livesInCondo,
    isTreasurer,
    isOnDuty: Boolean(input.isOnDuty),
    status: 'pending',
    claimedByUid: null,
    createdBy: adminUid,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

/**
 * Updates an active user profile in Firestore, including promoting/demoting Admin role
 * and synchronizing `/admins`, `/residents`, `/directory`, `/guards`, and `/settings/treasury`.
 */
export async function fsUpdateUserProfile(
  adminUid: string,
  userId: string,
  updates: UpdateProfileInput,
  existingUsers: UserModel[],
  existingInvitations: InvitationModel[],
  existingResidents: ResidentModel[],
  existingGuards: GuardModel[]
): Promise<void> {
  const target = existingUsers.find((u) => u.id === userId);
  if (!target) return;

  const nextRole = updates.role ? normalizeRole(updates.role) : target.role;
  if (userId === adminUid && nextRole !== 'admin') {
    throw new Error('No puedes quitar el rol de administrador a tu propia cuenta.');
  }

  const nextLivesInCondo =
    nextRole === 'resident'
      ? true
      : nextRole === 'admin'
        ? updates.livesInCondo !== undefined
          ? Boolean(updates.livesInCondo)
          : target.livesInCondo
        : false;
  const nextIsTreasurer =
    nextRole === 'admin'
      ? updates.isTreasurer !== undefined
        ? Boolean(updates.isTreasurer)
        : target.isTreasurer
      : false;

  const merged: UserModel = {
    ...target,
    ...updates,
    role: nextRole,
    livesInCondo: nextLivesInCondo,
    isTreasurer: nextIsTreasurer,
  };
  const fullName = clampString(getFullName(merged), BLUEPRINT_LIMITS.fullNameMaxLength) || merged.name;
  const emailKey = encodeEmailKey(merged.email);
  const batch = writeBatch(db);

  // Sync /admins/{userId} on role promotion or demotion
  if (target.role !== 'admin' && nextRole === 'admin') {
    batch.set(doc(db, 'admins', userId), {
      uid: userId,
      email: normalizeEmail(merged.email),
      grantedBy: sanitizeId(adminUid, 'admin'),
      createdAt: serverTimestamp(),
    });
  } else if (target.role === 'admin' && nextRole !== 'admin') {
    batch.delete(doc(db, 'admins', userId));
  }

  if (nextIsTreasurer) {
    for (const u of existingUsers) {
      if (u.id !== userId && u.isTreasurer) {
        batch.update(doc(db, 'users', u.id), {
          isTreasurer: false,
          updatedAt: serverTimestamp(),
        });
      }
    }
    for (const inv of existingInvitations) {
      if (inv.status === 'pending' && inv.isTreasurer) {
        batch.update(doc(db, 'invitations', inv.id), {
          isTreasurer: false,
          updatedAt: serverTimestamp(),
        });
      }
    }
    batch.set(
      doc(db, 'settings', 'treasury'),
      stripUndefined({
        treasurerUserId: userId,
        treasurerName: fullName,
        signatureUrl: clampMediaUrl(merged.signatureUrl),
        associationName: APP_CONSTANTS.associationName,
        updatedBy: adminUid,
        updatedAt: serverTimestamp(),
      })
    );
  }

  const userUpdate: Record<string, string | boolean | ReturnType<typeof serverTimestamp>> = {
    name: clampString(merged.name, BLUEPRINT_LIMITS.nameMaxLength) || 'Usuario',
    lastName: clampString(merged.lastName, BLUEPRINT_LIMITS.nameMaxLength),
    role: nextRole,
    livesInCondo: nextLivesInCondo,
    isTreasurer: nextIsTreasurer,
    updatedAt: serverTimestamp(),
  };
  const safePhone = clampOptionalString(merged.phone, BLUEPRINT_LIMITS.phoneMaxLength);
  if (safePhone !== undefined) userUpdate.phone = safePhone;
  const safeUnit = clampOptionalString(merged.unitNumber, BLUEPRINT_LIMITS.unitMaxLength);
  if (safeUnit !== undefined) userUpdate.unitNumber = safeUnit;

  batch.update(doc(db, 'users', userId), userUpdate);

  // Sync residents + directory
  const shouldBeResident = nextRole === 'resident' || (nextRole === 'admin' && nextLivesInCondo);
  const existingRes = existingResidents.find(
    (r) =>
      r.userId === userId ||
      r.id === userId ||
      r.id === emailKey ||
      normalizeEmail(r.email) === normalizeEmail(merged.email)
  );

  if (shouldBeResident) {
    const unit = clampString(
      merged.unitNumber || existingRes?.unitNumber || 'S/N',
      BLUEPRINT_LIMITS.unitMaxLength
    );
    const resDocId = existingRes?.id ?? emailKey;
    if (existingRes) {
      batch.update(doc(db, 'residents', resDocId), {
        userId,
        name: fullName,
        phone: clampString(merged.phone ?? existingRes.phone, BLUEPRINT_LIMITS.phoneMaxLength),
        unitNumber: unit,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(doc(db, 'residents', resDocId), {
        userId,
        name: fullName,
        email: normalizeEmail(merged.email),
        phone: clampString(merged.phone ?? '', BLUEPRINT_LIMITS.phoneMaxLength),
        unitNumber: unit,
        cars: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'directory', resDocId), {
      residentId: resDocId,
      name: fullName,
      unitNumber: unit,
      updatedAt: serverTimestamp(),
    });
  } else if (existingRes) {
    batch.delete(doc(db, 'residents', existingRes.id));
    batch.delete(doc(db, 'directory', existingRes.id));
  }

  // Sync guards
  const existingGuard = existingGuards.find(
    (g) => g.userId === userId || g.id === userId || g.id === emailKey
  );
  if (nextRole === 'guard') {
    const guardDocId = existingGuard?.id ?? emailKey;
    const nextShift = clampString(
      updates.shift ?? existingGuard?.shift ?? 'Matutino',
      BLUEPRINT_LIMITS.shiftMaxLength
    );
    if (existingGuard) {
      batch.update(doc(db, 'guards', guardDocId), {
        userId,
        name: fullName,
        workPhone: clampString(merged.phone ?? existingGuard.phone, BLUEPRINT_LIMITS.phoneMaxLength),
        shift: nextShift,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(doc(db, 'guards', guardDocId), {
        userId,
        name: fullName,
        workPhone: clampString(merged.phone ?? '', BLUEPRINT_LIMITS.phoneMaxLength),
        shift: nextShift,
        isOnDuty: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } else if (existingGuard) {
    batch.delete(doc(db, 'guards', existingGuard.id));
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
  }
}

/**
 * Updates a pending invitation BEFORE the user's first sign-in (including changing role/flags/unit/shift).
 */
export async function fsUpdateInvitationProfile(
  adminUid: string,
  invitationId: string,
  updates: UpdateProfileInput,
  existingUsers: UserModel[],
  existingInvitations: InvitationModel[],
  existingResidents: ResidentModel[],
  existingGuards: GuardModel[]
): Promise<void> {
  const target = existingInvitations.find((inv) => inv.id === invitationId);
  if (!target || target.status !== 'pending') return;

  const nextRole = updates.role ? normalizeRole(updates.role) : target.role;
  const nextLivesInCondo =
    nextRole === 'resident'
      ? true
      : nextRole === 'admin'
        ? updates.livesInCondo !== undefined
          ? Boolean(updates.livesInCondo)
          : target.livesInCondo
        : false;
  const nextIsTreasurer =
    nextRole === 'admin'
      ? updates.isTreasurer !== undefined
        ? Boolean(updates.isTreasurer)
        : target.isTreasurer
      : false;

  const nextName = clampString(updates.name ?? target.name, BLUEPRINT_LIMITS.nameMaxLength) || 'Usuario';
  const nextLastName = clampString(updates.lastName ?? target.lastName, BLUEPRINT_LIMITS.nameMaxLength);
  const fullName = clampString(`${nextName} ${nextLastName}`.trim() || nextName, BLUEPRINT_LIMITS.fullNameMaxLength);
  const nextPhone = clampOptionalString(updates.phone ?? target.phone, BLUEPRINT_LIMITS.phoneMaxLength);
  const nextUnit =
    nextRole === 'resident' || (nextRole === 'admin' && nextLivesInCondo)
      ? clampOptionalString(updates.unitNumber ?? target.unitNumber, BLUEPRINT_LIMITS.unitMaxLength) ?? 'S/N'
      : undefined;
  const nextShift =
    nextRole === 'guard'
      ? clampOptionalString(updates.shift ?? target.shift ?? 'Matutino', BLUEPRINT_LIMITS.shiftMaxLength)
      : undefined;

  const batch = writeBatch(db);

  if (nextIsTreasurer) {
    for (const u of existingUsers) {
      if (u.isTreasurer) {
        batch.update(doc(db, 'users', u.id), {
          isTreasurer: false,
          updatedAt: serverTimestamp(),
        });
      }
    }
    for (const inv of existingInvitations) {
      if (inv.id !== invitationId && inv.status === 'pending' && inv.isTreasurer) {
        batch.update(doc(db, 'invitations', inv.id), {
          isTreasurer: false,
          updatedAt: serverTimestamp(),
        });
      }
    }
    batch.set(
      doc(db, 'settings', 'treasury'),
      stripUndefined({
        treasurerUserId: invitationId,
        treasurerName: fullName,
        associationName: APP_CONSTANTS.associationName,
        updatedBy: adminUid,
        updatedAt: serverTimestamp(),
      })
    );
  }

  const invUpdate: Record<string, string | boolean | ReturnType<typeof serverTimestamp>> = {
    name: nextName,
    lastName: nextLastName,
    role: nextRole,
    livesInCondo: nextLivesInCondo,
    isTreasurer: nextIsTreasurer,
    updatedAt: serverTimestamp(),
  };
  if (nextPhone !== undefined) invUpdate.phone = nextPhone;
  if (nextUnit !== undefined) invUpdate.unitNumber = nextUnit;
  if (nextShift !== undefined) invUpdate.shift = nextShift;

  batch.update(doc(db, 'invitations', invitationId), invUpdate);

  const shouldBeResident = nextRole === 'resident' || (nextRole === 'admin' && nextLivesInCondo);
  const existingRes = existingResidents.find(
    (r) => r.id === invitationId || normalizeEmail(r.email) === normalizeEmail(target.email)
  );
  if (shouldBeResident) {
    const resDocId = existingRes?.id ?? invitationId;
    const unit = nextUnit ?? existingRes?.unitNumber ?? 'S/N';
    if (existingRes) {
      batch.update(doc(db, 'residents', resDocId), {
        name: fullName,
        phone: nextPhone ?? existingRes.phone,
        unitNumber: unit,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(doc(db, 'residents', resDocId), {
        userId: resDocId,
        name: fullName,
        email: normalizeEmail(target.email),
        phone: nextPhone ?? '',
        unitNumber: unit,
        cars: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    batch.set(doc(db, 'directory', resDocId), {
      residentId: resDocId,
      name: fullName,
      unitNumber: unit,
      updatedAt: serverTimestamp(),
    });
  } else if (existingRes) {
    batch.delete(doc(db, 'residents', existingRes.id));
    batch.delete(doc(db, 'directory', existingRes.id));
  }

  const existingGuard = existingGuards.find((g) => g.id === invitationId);
  if (nextRole === 'guard') {
    const shift = nextShift ?? existingGuard?.shift ?? 'Matutino';
    if (existingGuard) {
      batch.update(doc(db, 'guards', invitationId), {
        name: fullName,
        workPhone: nextPhone ?? existingGuard.phone,
        shift,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(doc(db, 'guards', invitationId), {
        userId: invitationId,
        name: fullName,
        workPhone: nextPhone ?? '',
        shift,
        isOnDuty: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } else if (existingGuard) {
    batch.delete(doc(db, 'guards', existingGuard.id));
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `invitations/${invitationId}`);
  }
}

export async function fsDeletePendingInvitation(
  invitationId: string,
  existingResidents: ResidentModel[],
  existingGuards: GuardModel[]
): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'invitations', invitationId));

  if (existingResidents.some((r) => r.id === invitationId)) {
    batch.delete(doc(db, 'residents', invitationId));
    batch.delete(doc(db, 'directory', invitationId));
  }
  if (existingGuards.some((g) => g.id === invitationId)) {
    batch.delete(doc(db, 'guards', invitationId));
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `invitations/${invitationId}`);
  }
}

export async function fsSaveTreasurerSignature(
  user: UserModel,
  signatureDataUrl: string
): Promise<void> {
  const safeSig = clampMediaUrl(signatureDataUrl);
  if (!safeSig) {
    throw new Error('La firma excede el tamaño permitido para Firestore.');
  }
  const fullName = clampString(getFullName(user), BLUEPRINT_LIMITS.fullNameMaxLength) || user.name;
  const batch = writeBatch(db);

  batch.update(doc(db, 'users', user.id), {
    signatureUrl: safeSig,
    updatedAt: serverTimestamp(),
  });
  batch.set(doc(db, 'settings', 'treasury'), {
    treasurerUserId: user.id,
    treasurerName: fullName,
    signatureUrl: safeSig,
    associationName: APP_CONSTANTS.associationName,
    updatedBy: user.id,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'settings/treasury');
  }
}

export async function fsUpdateResidentProfile(
  residentId: string,
  ownerUid: string,
  phone: string,
  cars: CarInfo[]
): Promise<void> {
  const safePhone = clampString(phone, BLUEPRINT_LIMITS.phoneMaxLength);
  const safeCars = sanitizeCars(cars);
  const batch = writeBatch(db);

  batch.update(doc(db, 'residents', residentId), {
    phone: safePhone,
    cars: safeCars,
    updatedAt: serverTimestamp(),
  });

  if (ownerUid) {
    batch.update(doc(db, 'users', ownerUid), {
      phone: safePhone,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `residents/${residentId}`);
  }
}

export async function fsToggleGuardDuty(guardId: string, nextOnDuty: boolean): Promise<void> {
  try {
    await updateDoc(doc(db, 'guards', guardId), {
      isOnDuty: nextOnDuty,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `guards/${guardId}`);
  }
}

export async function fsRegisterPayment(input: {
  id: string;
  residentId: string;
  residentEmail: string;
  residentName: string;
  residentPhone?: string;
  amount: number;
  month: string;
  year: string;
  status: 'paid' | 'pending';
  paymentMethod?: string;
  receiptUrl?: string;
  description?: string;
}): Promise<void> {
  const id = sanitizeId(input.id, 'p');
  const safeEmail = clampString(normalizeEmail(input.residentEmail), BLUEPRINT_LIMITS.emailMaxLength);
  if (!safeEmail || safeEmail.length < 3) {
    throw new Error('No se encontró el correo del residente para vincular el pago.');
  }
  const payload = stripUndefined({
    residentId: sanitizeId(input.residentId, 'res'),
    residentEmail: safeEmail,
    residentName: clampString(input.residentName, BLUEPRINT_LIMITS.fullNameMaxLength) || 'Residente',
    residentPhone: clampOptionalString(input.residentPhone, BLUEPRINT_LIMITS.phoneMaxLength),
    amount: normalizeAmount(input.amount),
    month: normalizeMonth(input.month),
    year: normalizeYearString(input.year),
    status: input.status,
    paymentMethod: clampString(input.paymentMethod || 'Transferencia', BLUEPRINT_LIMITS.paymentMethodMaxLength),
    receiptUrl: clampMediaUrl(input.receiptUrl),
    description: clampOptionalString(input.description, BLUEPRINT_LIMITS.descriptionMaxLength),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await setDoc(doc(db, 'payments', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `payments/${id}`);
  }
}

export async function fsApprovePayment(paymentId: string, paymentMethod?: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'payments', paymentId), {
      status: 'paid',
      paymentMethod: clampString(paymentMethod || 'Transferencia', BLUEPRINT_LIMITS.paymentMethodMaxLength),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `payments/${paymentId}`);
  }
}

export async function fsDeletePayment(paymentId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'payments', paymentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `payments/${paymentId}`);
  }
}

export async function fsRegisterExpense(
  adminUid: string,
  expense: Omit<ExpenseModel, 'id' | 'createdAt'>
): Promise<void> {
  const id = sanitizeId(`e-${Date.now()}`, 'e');
  const payload = stripUndefined({
    concept: clampString(expense.concept, BLUEPRINT_LIMITS.expenseConceptMaxLength) || 'Gasto',
    description: clampOptionalString(expense.description, BLUEPRINT_LIMITS.expenseDescriptionMaxLength),
    amount: normalizeAmount(expense.amount),
    month: normalizeMonth(expense.month),
    year: normalizeYearInt(expense.year),
    expenseDate: normalizeExpenseDate(expense.expenseDate),
    createdBy: sanitizeId(adminUid, 'admin'),
    createdAt: serverTimestamp(),
  });

  try {
    await setDoc(doc(db, 'expenses', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `expenses/${id}`);
  }
}

export async function fsDeleteExpense(expenseId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'expenses', expenseId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `expenses/${expenseId}`);
  }
}

export async function fsAddConcept(
  adminUid: string,
  name: string,
  type: 'income' | 'expense'
): Promise<void> {
  const id = sanitizeId(`c-${type}-${Date.now()}`, 'c');
  try {
    await setDoc(doc(db, 'concepts', id), {
      name: clampString(name, BLUEPRINT_LIMITS.conceptMaxLength) || 'Concepto',
      type,
      createdBy: sanitizeId(adminUid, 'admin'),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `concepts/${id}`);
  }
}

export async function fsDeleteConcept(conceptId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'concepts', conceptId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `concepts/${conceptId}`);
  }
}

export async function fsAddVisitor(
  visitor: Omit<VisitorModel, 'id'> & { residentEmail: string }
): Promise<void> {
  const id = sanitizeId(`v-${Date.now()}`, 'v');
  const safeEmail = clampString(normalizeEmail(visitor.residentEmail), BLUEPRINT_LIMITS.emailMaxLength);
  if (!safeEmail || safeEmail.length < 3) {
    throw new Error('No se encontró el correo del residente para registrar la visita.');
  }
  const payload = stripUndefined({
    residentId: sanitizeId(visitor.residentId, 'res'),
    residentEmail: safeEmail,
    name: clampString(visitor.name, BLUEPRINT_LIMITS.fullNameMaxLength) || 'Visitante',
    carBrand: clampString(visitor.carBrand, BLUEPRINT_LIMITS.carBrandMaxLength) || 'Peatonal',
    carModel: clampString(visitor.carModel, BLUEPRINT_LIMITS.carModelMaxLength),
    carColor: clampString(visitor.carColor, BLUEPRINT_LIMITS.carColorMaxLength),
    carPlates: clampString(visitor.carPlates, BLUEPRINT_LIMITS.carPlatesMaxLength) || 'S/P',
    entryAt: clampString(visitor.entryAt || new Date().toISOString(), 40),
    exitAt: visitor.exitAt ?? null,
    guardId: visitor.guardId ? sanitizeId(visitor.guardId, 'guard') : undefined,
    guardName: clampOptionalString(visitor.guardName, BLUEPRINT_LIMITS.fullNameMaxLength),
    idImageUrl: clampMediaUrl(visitor.idImageUrl),
    comments: clampOptionalString(visitor.comments, BLUEPRINT_LIMITS.commentsMaxLength),
    unitNumber: clampOptionalString(visitor.unitNumber, BLUEPRINT_LIMITS.unitMaxLength),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await setDoc(doc(db, 'visitors', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `visitors/${id}`);
  }
}

export async function fsMarkVisitorExit(visitorId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'visitors', visitorId), {
      exitAt: new Date().toISOString(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `visitors/${visitorId}`);
  }
}

export async function fsRemoveVisitor(visitorId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'visitors', visitorId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `visitors/${visitorId}`);
  }
}

export async function fsAddReport(input: {
  title: string;
  description: string;
  imageUrl?: string;
  createdBy: string;
  authorRole: UserRole;
}): Promise<void> {
  const id = sanitizeId(`r-${Date.now()}`, 'r');
  const payload = stripUndefined({
    title: clampString(input.title, BLUEPRINT_LIMITS.reportTitleMaxLength) || 'Incidencia',
    description: clampString(input.description, BLUEPRINT_LIMITS.reportDescriptionMaxLength) || 'Sin descripción',
    imageUrl: clampMediaUrl(input.imageUrl),
    status: 'pending',
    createdBy: sanitizeId(input.createdBy, 'user'),
    authorRole: normalizeRole(input.authorRole),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await setDoc(doc(db, 'reports', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reports/${id}`);
  }
}

export async function fsToggleReportStatus(
  reportId: string,
  nextStatus: 'pending' | 'resolved'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'reports', reportId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reports/${reportId}`);
  }
}

/**
 * Explicit admin-triggered helper to initialize default income/expense concepts in Firestore (<= 9 docs).
 * Never runs automatically on mount.
 */
export async function fsSeedDefaultConcepts(adminUid: string): Promise<void> {
  const batch = writeBatch(db);
  DEFAULT_INCOME_CONCEPTS.forEach((name, idx) => {
    batch.set(doc(db, 'concepts', `inc-default-${idx + 1}`), {
      name: clampString(name, BLUEPRINT_LIMITS.conceptMaxLength),
      type: 'income',
      createdBy: sanitizeId(adminUid, 'admin'),
      createdAt: serverTimestamp(),
    });
  });
  DEFAULT_EXPENSE_CONCEPTS.forEach((name, idx) => {
    batch.set(doc(db, 'concepts', `exp-default-${idx + 1}`), {
      name: clampString(name, BLUEPRINT_LIMITS.conceptMaxLength),
      type: 'expense',
      createdBy: sanitizeId(adminUid, 'admin'),
      createdAt: serverTimestamp(),
    });
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'concepts');
  }
}
