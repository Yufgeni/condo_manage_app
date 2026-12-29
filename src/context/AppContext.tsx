import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import {
  CarInfo,
  DEFAULT_EXPENSE_CONCEPTS,
  DEFAULT_INCOME_CONCEPTS,
  ExpenseModel,
  GuardModel,
  InvitationModel,
  PaymentModel,
  ReportModel,
  ResidentModel,
  RouteEntry,
  RouteName,
  UserModel,
  UserRole,
  VisitorModel,
} from '../types/models';
import {
  isSessionDisplaced,
  matchesResidentRecord,
  normalizeEmail,
} from '../utils/condominioLogic';
import { generateSessionId } from '../services/firestoreValidation';
import {
  bootstrapFirebaseUser,
  ConceptRecord,
  CreateProfileInput,
  fsAddConcept,
  fsAddReport,
  fsAddVisitor,
  fsApprovePayment,
  fsCreateInvitationProfile,
  fsDeleteConcept,
  fsDeleteExpense,
  fsDeletePayment,
  fsDeletePendingInvitation,
  fsMarkVisitorExit,
  fsRegisterExpense,
  fsRegisterPayment,
  fsRemoveVisitor,
  fsSaveTreasurerSignature,
  fsSeedDefaultConcepts,
  fsToggleGuardDuty,
  fsToggleReportStatus,
  fsUpdateInvitationProfile,
  fsUpdateResidentProfile,
  fsUpdateUserProfile,
  subscribeRoleCollections,
  TreasurySettingsModel,
  UpdateProfileInput,
} from '../services/firestoreRepository';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'error';
}

const SESSION_STORAGE_KEY = 'privada_acacias_tab_session_id';
const SESSION_BROADCAST_KEY = 'privada_acacias_session_lock';

const EMPTY_GUARD_FALLBACK: GuardModel = {
  id: 'none',
  userId: 'none',
  name: 'Sin vigilante en turno',
  email: '',
  phone: 'No asignado',
  shift: 'Por asignar',
  isOnDuty: false,
};

function getOrCreateTabSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing) return existing;
    const created = generateSessionId();
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, created);
    return created;
  } catch {
    return generateSessionId();
  }
}

function setTabSessionId(sessionId: string): void {
  try {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, sessionId);
  } catch {
    // Ignore storage restriction
  }
}

function broadcastActiveSession(uid: string, sessionId: string): void {
  try {
    window.localStorage.setItem(
      SESSION_BROADCAST_KEY,
      JSON.stringify({ uid, sessionId, at: Date.now() })
    );
  } catch {
    // Ignore storage restriction
  }
}

function getDefaultRouteForRole(role?: UserRole): RouteName {
  if (role === 'admin') return '/admin';
  if (role === 'resident') return '/resident';
  if (role === 'guard') return '/guard';
  return '/login';
}

function mapFirebaseAuthError(error: unknown, mode: 'google' | 'login' | 'activate'): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Inicio de sesión cancelado.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'El acceso con correo y contraseña aún no está habilitado en Firebase Authentication. Usa Google o actívalo en Firebase Console.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Correo o contraseña incorrectos. Si es tu primer acceso con un correo dado de alta, usa "Activar cuenta".';
  }
  if (code === 'auth/email-already-in-use') {
    return 'Este correo ya tiene contraseña registrada. Inicia sesión normalmente o entra con Google.';
  }
  if (code === 'auth/weak-password') {
    return 'La contraseña debe tener al menos 6 caracteres.';
  }
  if (code === 'auth/invalid-email') {
    return 'El formato del correo electrónico no es válido.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Demasiados intentos. Espera unos minutos antes de volver a intentarlo.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Error de conexión. Verifica tu internet e intenta nuevamente.';
  }

  if (mode === 'google') return 'No se pudo iniciar sesión con Google.';
  if (mode === 'activate') return 'No se pudo activar la cuenta con correo y contraseña.';
  return 'No se pudo iniciar sesión.';
}

interface AppContextValue {
  // Auth & Users
  currentUser: UserModel | null;
  treasurer: UserModel | null;
  users: UserModel[];
  invitations: InvitationModel[];
  isAuthenticated: boolean;
  isFirebaseSession: boolean;
  authReady: boolean;
  authNotice: string | null;
  clearAuthNotice: () => void;
  pendingVerificationEmail: string | null;
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  loginWithEmail: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  activateAccountWithEmail: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  resendVerificationEmail: () => Promise<{ success: boolean; error?: string }>;
  refreshEmailVerification: () => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  createUserProfile: (input: CreateProfileInput) => Promise<{ success: boolean; error?: string }>;
  updateUserProfile: (
    profileId: string,
    updates: UpdateProfileInput,
    isPendingInvitation?: boolean
  ) => Promise<{ success: boolean; error?: string }>;
  deletePendingInvitation: (invitationId: string) => Promise<{ success: boolean; error?: string }>;
  saveTreasurerSignature: (signatureDataUrl: string) => void;
  seedDefaultConceptsInCloud: () => Promise<void>;

  // Navigation
  route: RouteEntry;
  canGoBack: boolean;
  navigate: (name: RouteName, params?: RouteEntry['params']) => void;
  replace: (name: RouteName, params?: RouteEntry['params']) => void;
  goBack: () => void;

  // Data
  residents: ResidentModel[];
  guards: GuardModel[];
  guardOnDuty: GuardModel;
  payments: PaymentModel[];
  pendingPayments: PaymentModel[];
  expenses: ExpenseModel[];
  incomeConcepts: string[];
  expenseConcepts: string[];
  visitors: VisitorModel[];
  reports: ReportModel[];

  // Actions
  updateResidentProfile: (residentId: string, phone: string, cars: CarInfo[]) => void;
  toggleGuardDuty: (guardId: string) => void;

  registerPayment: (input: {
    residentId: string;
    residentEmail?: string;
    residentName: string;
    residentPhone?: string;
    amount: number;
    month: string;
    year: string;
    paymentMethod?: string;
    receiptUrl?: string;
    description?: string;
    isAdminRegistration?: boolean;
  }) => PaymentModel;
  approvePayment: (paymentId: string) => PaymentModel | null;
  deletePayment: (paymentId: string) => void;
  registerExpense: (expense: Omit<ExpenseModel, 'id' | 'createdAt'>) => void;
  deleteExpense: (expenseId: string) => void;
  addConcept: (name: string, type: 'income' | 'expense') => void;
  deleteConcept: (name: string, type: 'income' | 'expense') => void;
  getPaymentsByResident: (residentId: string) => PaymentModel[];

  addVisitor: (visitor: Omit<VisitorModel, 'id'>) => void;
  markVisitorExit: (visitorId: string) => void;
  removeVisitor: (visitorId: string) => void;

  addReport: (input: {
    title: string;
    description: string;
    imageUrl?: string;
    createdBy: string;
    authorRole: UserRole;
  }) => void;
  toggleReportStatus: (reportId: string) => void;

  // Toast
  toast: ToastMessage | null;
  showToast: (text: string, tone?: 'info' | 'success' | 'error') => void;
  dismissToast: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [history, setHistory] = useState<RouteEntry[]>([{ name: '/login' }]);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [fatalError, setFatalError] = useState<Error | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<string | null>(null);

  // Firebase Auth & Firestore live state (100% Cloud BD — zero local dummy data)
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [fbProfile, setFbProfile] = useState<UserModel | null>(null);
  const [fbUsers, setFbUsers] = useState<UserModel[]>([]);
  const [fbInvitations, setFbInvitations] = useState<InvitationModel[]>([]);
  const [fbResidents, setFbResidents] = useState<ResidentModel[]>([]);
  const [fbGuards, setFbGuards] = useState<GuardModel[]>([]);
  const [fbPayments, setFbPayments] = useState<PaymentModel[]>([]);
  const [fbExpenses, setFbExpenses] = useState<ExpenseModel[]>([]);
  const [fbConcepts, setFbConcepts] = useState<ConceptRecord[]>([]);
  const [fbVisitors, setFbVisitors] = useState<VisitorModel[]>([]);
  const [fbReports, setFbReports] = useState<ReportModel[]>([]);
  const [fbTreasury, setFbTreasury] = useState<TreasurySettingsModel | null>(null);

  const sessionIdRef = useRef<string>(getOrCreateTabSessionId());
  const signingOutDisplacementRef = useRef(false);

  if (fatalError) {
    throw fatalError;
  }

  const showToast = useCallback((text: string, tone: 'info' | 'success' | 'error' = 'info') => {
    const id = Date.now();
    setToast({ id, text, tone });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  const clearAuthNotice = useCallback(() => {
    setAuthNotice(null);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current));
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const clearCloudData = useCallback(() => {
    setFbProfile(null);
    setFbUsers([]);
    setFbInvitations([]);
    setFbResidents([]);
    setFbGuards([]);
    setFbPayments([]);
    setFbExpenses([]);
    setFbConcepts([]);
    setFbVisitors([]);
    setFbReports([]);
    setFbTreasury(null);
  }, []);

  const handleBootstrappedUser = useCallback(
    async (user: FirebaseUser, mintFreshSession: boolean) => {
      const sessionId = mintFreshSession ? generateSessionId() : getOrCreateTabSessionId();
      sessionIdRef.current = sessionId;
      setTabSessionId(sessionId);

      const result = await bootstrapFirebaseUser(user, sessionId);
      if (result.status === 'email_unverified') {
        clearCloudData();
        setPendingVerificationEmail(result.email);
        setHistory([{ name: '/login' }]);
        return { success: false, error: 'Verifica tu correo electrónico antes de continuar.' };
      }

      if (result.status === 'unregistered') {
        clearCloudData();
        setPendingVerificationEmail(null);
        const message = `El correo ${result.email} ya está verificado en Firebase, pero todavía no tiene un perfil asignado en Privada Acacias. Inicia sesión como Administrador → Perfiles → Nuevo perfil para darle de alta su rol y vuelve a intentar.`;
        setAuthNotice(message);
        await signOut(auth);
        setHistory([{ name: '/login' }]);
        return { success: false, error: message };
      }

      if (result.status === 'already_claimed') {
        clearCloudData();
        setPendingVerificationEmail(null);
        const message = `El perfil de ${result.email} ya fue activado con otra cuenta. Contacta al administrador.`;
        setAuthNotice(message);
        await signOut(auth);
        setHistory([{ name: '/login' }]);
        return { success: false, error: message };
      }

      setPendingVerificationEmail(null);
      setAuthNotice(null);
      signingOutDisplacementRef.current = false;
      broadcastActiveSession(result.profile.id, sessionId);
      setFbProfile(result.profile);
      setFbUsers([result.profile]);
      setHistory([{ name: getDefaultRouteForRole(result.profile.role) }]);
      return { success: true };
    },
    [clearCloudData]
  );

  // Auth Readiness Gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        clearCloudData();
        setPendingVerificationEmail(null);
        setHistory([{ name: '/login' }]);
        setAuthReady(true);
        return;
      }

      try {
        await handleBootstrappedUser(user, false);
      } catch (err) {
        setFatalError(err instanceof Error ? err : new Error(String(err)));
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, [clearCloudData, handleBootstrappedUser]);

  // Same-browser cross-tab single-session guard
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== SESSION_BROADCAST_KEY || !event.newValue || !fbProfile) return;
      try {
        const parsed = JSON.parse(event.newValue) as { uid?: string; sessionId?: string };
        if (
          parsed.uid === fbProfile.id &&
          isSessionDisplaced(sessionIdRef.current, parsed.sessionId)
        ) {
          if (signingOutDisplacementRef.current) return;
          signingOutDisplacementRef.current = true;
          clearCloudData();
          setAuthNotice(
            'Tu sesión en esta pestaña se cerró porque iniciaste sesión en otra pestaña o dispositivo.'
          );
          setHistory([{ name: '/login' }]);
        }
      } catch {
        // Ignore malformed payload
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [fbProfile, clearCloudData]);

  // Firestore role-scoped live subscriptions + remote single-session displacement detection
  const fbUid = fbProfile?.id;
  const fbRole = fbProfile?.role;
  const fbEmail = fbProfile?.email;
  useEffect(() => {
    if (!authReady || !firebaseUser || !fbUid || !fbRole || !fbProfile) return;

    let unsubscribe: (() => void) | undefined;
    try {
      unsubscribe = subscribeRoleCollections(fbProfile, {
        onSelfUser: (updatedSelf) => {
          if (isSessionDisplaced(sessionIdRef.current, updatedSelf.activeSessionId)) {
            if (signingOutDisplacementRef.current) return;
            signingOutDisplacementRef.current = true;
            const msg =
              'Tu sesión se cerró automáticamente porque se abrió una nueva sesión con tu cuenta en otro dispositivo o ventana.';
            setAuthNotice(msg);
            showToast(msg, 'error');
            clearCloudData();
            setHistory([{ name: '/login' }]);
            void signOut(auth);
            return;
          }

          setFbProfile((prev) => {
            if (prev && prev.role !== updatedSelf.role) {
              setHistory([{ name: getDefaultRouteForRole(updatedSelf.role) }]);
              showToast('Tu perfil fue actualizado por la administración.', 'info');
            }
            return updatedSelf;
          });
        },
        onUsers: setFbUsers,
        onInvitations: setFbInvitations,
        onResidents: setFbResidents,
        onGuards: setFbGuards,
        onPayments: setFbPayments,
        onExpenses: setFbExpenses,
        onConcepts: setFbConcepts,
        onVisitors: setFbVisitors,
        onReports: setFbReports,
        onTreasurySettings: setFbTreasury,
      });
    } catch (err) {
      setFatalError(err instanceof Error ? err : new Error(String(err)));
    }

    return () => {
      unsubscribe?.();
    };
  }, [authReady, firebaseUser, fbUid, fbRole, fbEmail, clearCloudData, showToast]);

  const runCloudMutation = useCallback(
    (promise: Promise<unknown>, fallbackMessage?: string) => {
      promise.catch((err) => {
        const errorObj = err instanceof Error ? err : new Error(String(err));
        if (/Missing or insufficient permissions|Quota exceeded/i.test(errorObj.message)) {
          setFatalError(errorObj);
        } else {
          showToast(fallbackMessage || errorObj.message, 'error');
        }
      });
    },
    [showToast]
  );

  const isFirebaseSession = Boolean(firebaseUser && fbProfile);

  const activeIncomeConcepts = useMemo(() => {
    const cloud = fbConcepts.filter((c) => c.type === 'income').map((c) => c.name);
    return cloud.length > 0 ? cloud : [...DEFAULT_INCOME_CONCEPTS];
  }, [fbConcepts]);

  const activeExpenseConcepts = useMemo(() => {
    const cloud = fbConcepts.filter((c) => c.type === 'expense').map((c) => c.name);
    return cloud.length > 0 ? cloud : [...DEFAULT_EXPENSE_CONCEPTS];
  }, [fbConcepts]);

  const currentUser = useMemo(() => {
    if (!fbProfile) return null;
    return fbUsers.find((u) => u.id === fbProfile.id) ?? fbProfile;
  }, [fbProfile, fbUsers]);

  const treasurer = useMemo<UserModel | null>(() => {
    if (fbTreasury) {
      return {
        id: fbTreasury.treasurerUserId,
        email: '',
        name: fbTreasury.treasurerName,
        lastName: '',
        role: 'admin',
        isOnDuty: false,
        livesInCondo: true,
        isTreasurer: true,
        signatureUrl: fbTreasury.signatureUrl,
      };
    }
    return fbUsers.find((u) => u.isTreasurer) ?? null;
  }, [fbTreasury, fbUsers]);

  const route = history[history.length - 1] ?? { name: '/login' };

  const navigate = useCallback((name: RouteName, params?: RouteEntry['params']) => {
    setHistory((prev) => [...prev, { name, params }]);
  }, []);

  const replace = useCallback((name: RouteName, params?: RouteEntry['params']) => {
    setHistory([{ name, params }]);
  }, []);

  const goBack = useCallback(() => {
    setHistory((prev) => (prev.length <= 1 ? prev : prev.slice(0, -1)));
  }, []);

  const loginWithGoogle = useCallback(async () => {
    setAuthNotice(null);
    const freshSession = generateSessionId();
    sessionIdRef.current = freshSession;
    setTabSessionId(freshSession);
    try {
      await signInWithPopup(auth, googleProvider);
      return { success: true };
    } catch (error) {
      return { success: false, error: mapFirebaseAuthError(error, 'google') };
    }
  }, []);

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    setAuthNotice(null);
    const freshSession = generateSessionId();
    sessionIdRef.current = freshSession;
    setTabSessionId(freshSession);
    try {
      await signInWithEmailAndPassword(auth, normalizeEmail(email), password);
      return { success: true };
    } catch (error) {
      return { success: false, error: mapFirebaseAuthError(error, 'login') };
    }
  }, []);

  const activateAccountWithEmail = useCallback(async (email: string, password: string) => {
    setAuthNotice(null);
    const freshSession = generateSessionId();
    sessionIdRef.current = freshSession;
    setTabSessionId(freshSession);
    try {
      const cred = await createUserWithEmailAndPassword(auth, normalizeEmail(email), password);
      await sendEmailVerification(cred.user);
      setPendingVerificationEmail(normalizeEmail(email));
      return { success: true };
    } catch (error) {
      return { success: false, error: mapFirebaseAuthError(error, 'activate') };
    }
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) {
      return { success: false, error: 'No hay una sesión pendiente de verificación.' };
    }
    try {
      await sendEmailVerification(auth.currentUser);
      showToast('Enlace de verificación reenviado a tu correo.', 'success');
      return { success: true };
    } catch (error) {
      return { success: false, error: mapFirebaseAuthError(error, 'activate') };
    }
  }, [showToast]);

  const refreshEmailVerification = useCallback(async () => {
    if (!auth.currentUser) {
      return { success: false, error: 'Vuelve a iniciar sesión para verificar tu cuenta.' };
    }
    try {
      await auth.currentUser.reload();
      if (!auth.currentUser.emailVerified) {
        return {
          success: false,
          error: 'Tu correo aún no aparece verificado. Revisa tu bandeja o carpeta de spam.',
        };
      }
      await auth.currentUser.getIdToken(true);
      return await handleBootstrappedUser(auth.currentUser, true);
    } catch (error) {
      return { success: false, error: mapFirebaseAuthError(error, 'login') };
    }
  }, [handleBootstrappedUser]);

  const logout = useCallback(() => {
    setPendingVerificationEmail(null);
    setAuthNotice(null);
    clearCloudData();
    setHistory([{ name: '/login' }]);
    setToast(null);
    if (auth.currentUser) {
      void signOut(auth);
    }
  }, [clearCloudData]);

  const createUserProfile = useCallback(
    async (input: CreateProfileInput): Promise<{ success: boolean; error?: string }> => {
      if (!currentUser || currentUser.role !== 'admin') {
        return { success: false, error: 'Solo un administrador puede dar de alta perfiles.' };
      }
      try {
        await fsCreateInvitationProfile(currentUser.id, input, fbUsers, fbInvitations);
        return { success: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'No se pudo crear el perfil.';
        return { success: false, error: msg };
      }
    },
    [currentUser, fbUsers, fbInvitations]
  );

  const updateUserProfile = useCallback(
    async (
      profileId: string,
      updates: UpdateProfileInput,
      isPendingInvitation = false
    ): Promise<{ success: boolean; error?: string }> => {
      if (!currentUser || currentUser.role !== 'admin') {
        return { success: false, error: 'Solo un administrador puede modificar perfiles.' };
      }
      try {
        if (isPendingInvitation) {
          await fsUpdateInvitationProfile(
            currentUser.id,
            profileId,
            updates,
            fbUsers,
            fbInvitations,
            fbResidents,
            fbGuards
          );
        } else {
          await fsUpdateUserProfile(
            currentUser.id,
            profileId,
            updates,
            fbUsers,
            fbInvitations,
            fbResidents,
            fbGuards
          );
        }
        return { success: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'No se pudo actualizar el perfil.';
        return { success: false, error: msg };
      }
    },
    [currentUser, fbUsers, fbInvitations, fbResidents, fbGuards]
  );

  const deletePendingInvitation = useCallback(
    async (invitationId: string): Promise<{ success: boolean; error?: string }> => {
      if (!currentUser || currentUser.role !== 'admin') {
        return { success: false, error: 'Solo un administrador puede eliminar invitaciones.' };
      }
      try {
        await fsDeletePendingInvitation(invitationId, fbResidents, fbGuards);
        return { success: true };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'No se pudo eliminar la invitación.';
        return { success: false, error: msg };
      }
    },
    [currentUser, fbResidents, fbGuards]
  );

  const saveTreasurerSignature = useCallback(
    (signatureDataUrl: string) => {
      if (!currentUser) return;
      runCloudMutation(
        fsSaveTreasurerSignature(currentUser, signatureDataUrl),
        'No se pudo guardar la firma digital'
      );
    },
    [currentUser, runCloudMutation]
  );

  const seedDefaultConceptsInCloud = useCallback(async () => {
    if (!currentUser || currentUser.role !== 'admin') return;
    await fsSeedDefaultConcepts(currentUser.id);
  }, [currentUser]);

  const updateResidentProfile = useCallback(
    (residentId: string, phone: string, cars: CarInfo[]) => {
      if (!currentUser) return;
      const targetRes = fbResidents.find(
        (r) =>
          r.id === residentId ||
          r.userId === residentId ||
          normalizeEmail(r.email) === normalizeEmail(currentUser.email)
      );
      const docId = targetRes?.id ?? residentId;
      const ownerUid =
        currentUser.id === residentId || currentUser.role === 'resident' ? currentUser.id : '';
      runCloudMutation(
        fsUpdateResidentProfile(docId, ownerUid, phone, cars),
        'No se pudo actualizar tu perfil'
      );
    },
    [currentUser, fbResidents, runCloudMutation]
  );

  const toggleGuardDuty = useCallback(
    (guardId: string) => {
      const target = fbGuards.find((g) => g.id === guardId);
      if (!target) return;
      runCloudMutation(
        fsToggleGuardDuty(guardId, !target.isOnDuty),
        'No se pudo actualizar el turno'
      );
    },
    [fbGuards, runCloudMutation]
  );

  const resolveResidentEmail = useCallback(
    (residentId: string, explicitEmail?: string): string => {
      if (explicitEmail && explicitEmail.trim()) return normalizeEmail(explicitEmail);
      const res = fbResidents.find((r) => r.userId === residentId || r.id === residentId);
      if (res?.email) return normalizeEmail(res.email);
      const usr = fbUsers.find((u) => u.id === residentId || u.profileDocId === residentId);
      if (usr?.email) return normalizeEmail(usr.email);
      if (currentUser && (currentUser.id === residentId || currentUser.profileDocId === residentId)) {
        return normalizeEmail(currentUser.email);
      }
      return '';
    },
    [fbResidents, fbUsers, currentUser]
  );

  const registerPayment = useCallback(
    (input: {
      residentId: string;
      residentEmail?: string;
      residentName: string;
      residentPhone?: string;
      amount: number;
      month: string;
      year: string;
      paymentMethod?: string;
      receiptUrl?: string;
      description?: string;
      isAdminRegistration?: boolean;
    }): PaymentModel => {
      const resolvedEmail = resolveResidentEmail(input.residentId, input.residentEmail);
      const payment: PaymentModel = {
        id: `p-${Date.now()}`,
        residentId: input.residentId,
        residentEmail: resolvedEmail,
        residentName: input.residentName,
        residentPhone: input.residentPhone,
        amount: input.amount,
        month: input.month,
        year: input.year,
        status: input.isAdminRegistration ? 'paid' : 'pending',
        paymentMethod: input.paymentMethod ?? 'Transferencia',
        receiptUrl: input.receiptUrl,
        createdAt: new Date().toISOString(),
        description: input.description,
      };

      runCloudMutation(
        fsRegisterPayment({
          id: payment.id,
          residentId: payment.residentId,
          residentEmail: resolvedEmail,
          residentName: payment.residentName ?? 'Residente',
          residentPhone: payment.residentPhone,
          amount: payment.amount,
          month: payment.month,
          year: payment.year,
          status: payment.status,
          paymentMethod: payment.paymentMethod,
          receiptUrl: payment.receiptUrl,
          description: payment.description,
        }),
        'No se pudo guardar el pago en Firestore'
      );
      return payment;
    },
    [resolveResidentEmail, runCloudMutation]
  );

  const approvePayment = useCallback(
    (paymentId: string): PaymentModel | null => {
      const target = fbPayments.find((p) => p.id === paymentId);
      if (!target) return null;
      const approved: PaymentModel = {
        ...target,
        status: 'paid',
        paymentMethod: target.paymentMethod || 'Transferencia',
      };
      runCloudMutation(
        fsApprovePayment(paymentId, approved.paymentMethod),
        'No se pudo aprobar el pago'
      );
      return approved;
    },
    [fbPayments, runCloudMutation]
  );

  const deletePayment = useCallback(
    (paymentId: string) => {
      runCloudMutation(fsDeletePayment(paymentId), 'No se pudo eliminar el pago');
    },
    [runCloudMutation]
  );

  const registerExpense = useCallback(
    (expense: Omit<ExpenseModel, 'id' | 'createdAt'>) => {
      if (!currentUser) return;
      runCloudMutation(
        fsRegisterExpense(currentUser.id, expense),
        'No se pudo registrar el egreso'
      );
    },
    [currentUser, runCloudMutation]
  );

  const deleteExpense = useCallback(
    (expenseId: string) => {
      runCloudMutation(fsDeleteExpense(expenseId), 'No se pudo eliminar el egreso');
    },
    [runCloudMutation]
  );

  const addConcept = useCallback(
    (name: string, type: 'income' | 'expense') => {
      const trimmed = name.trim();
      if (!trimmed || !currentUser) return;
      if (fbConcepts.some((c) => c.type === type && c.name === trimmed)) return;
      runCloudMutation(
        fsAddConcept(currentUser.id, trimmed, type),
        'No se pudo agregar el concepto'
      );
    },
    [currentUser, fbConcepts, runCloudMutation]
  );

  const deleteConcept = useCallback(
    (name: string, type: 'income' | 'expense') => {
      const match = fbConcepts.find((c) => c.type === type && c.name === name);
      if (match) {
        runCloudMutation(fsDeleteConcept(match.id), 'No se pudo eliminar el concepto');
      }
    },
    [fbConcepts, runCloudMutation]
  );

  const getPaymentsByResident = useCallback(
    (residentId: string) => {
      const targetResident = fbResidents.find(
        (r) => r.userId === residentId || r.id === residentId
      );
      const targetUser =
        currentUser && (currentUser.id === residentId || currentUser.profileDocId === residentId)
          ? currentUser
          : fbUsers.find((u) => u.id === residentId || u.profileDocId === residentId);

      const targetEmail = normalizeEmail(targetResident?.email || targetUser?.email || '');

      return fbPayments
        .filter((p) => {
          if (targetUser && matchesResidentRecord(p, targetUser)) return true;
          if (p.residentId === residentId) return true;
          if (targetResident && (p.residentId === targetResident.id || p.residentId === targetResident.userId)) {
            return true;
          }
          if (targetEmail && p.residentEmail && normalizeEmail(p.residentEmail) === targetEmail) {
            return true;
          }
          return false;
        })
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    [fbPayments, fbResidents, fbUsers, currentUser]
  );

  const addVisitor = useCallback(
    (visitor: Omit<VisitorModel, 'id'>) => {
      const resolvedEmail = resolveResidentEmail(visitor.residentId, visitor.residentEmail);
      runCloudMutation(
        fsAddVisitor({
          ...visitor,
          residentEmail: resolvedEmail,
        }),
        'No se pudo registrar la visita'
      );
    },
    [resolveResidentEmail, runCloudMutation]
  );

  const markVisitorExit = useCallback(
    (visitorId: string) => {
      runCloudMutation(fsMarkVisitorExit(visitorId), 'No se pudo registrar la salida');
    },
    [runCloudMutation]
  );

  const removeVisitor = useCallback(
    (visitorId: string) => {
      runCloudMutation(fsRemoveVisitor(visitorId), 'No se pudo eliminar la visita');
    },
    [runCloudMutation]
  );

  const addReport = useCallback(
    (input: {
      title: string;
      description: string;
      imageUrl?: string;
      createdBy: string;
      authorRole: UserRole;
    }) => {
      runCloudMutation(fsAddReport(input), 'No se pudo enviar el reporte');
    },
    [runCloudMutation]
  );

  const toggleReportStatus = useCallback(
    (reportId: string) => {
      const target = fbReports.find((r) => r.id === reportId);
      if (!target) return;
      const nextStatus = target.status === 'resolved' ? 'pending' : 'resolved';
      runCloudMutation(
        fsToggleReportStatus(reportId, nextStatus),
        'No se pudo actualizar el estado del reporte'
      );
    },
    [fbReports, runCloudMutation]
  );

  const guardOnDuty = fbGuards.find((g) => g.isOnDuty) ?? fbGuards[0] ?? EMPTY_GUARD_FALLBACK;
  const pendingPayments = fbPayments.filter((p) => p.status === 'pending');

  return (
    <AppContext.Provider
      value={{
        currentUser,
        treasurer,
        users: fbUsers,
        invitations: fbInvitations,
        isAuthenticated: currentUser !== null,
        isFirebaseSession,
        authReady,
        authNotice,
        clearAuthNotice,
        pendingVerificationEmail,
        loginWithGoogle,
        loginWithEmail,
        activateAccountWithEmail,
        resendVerificationEmail,
        refreshEmailVerification,
        logout,
        createUserProfile,
        updateUserProfile,
        deletePendingInvitation,
        saveTreasurerSignature,
        seedDefaultConceptsInCloud,
        route,
        canGoBack: history.length > 1,
        navigate,
        replace,
        goBack,
        residents: fbResidents,
        guards: fbGuards,
        guardOnDuty,
        payments: fbPayments,
        pendingPayments,
        expenses: fbExpenses,
        incomeConcepts: activeIncomeConcepts,
        expenseConcepts: activeExpenseConcepts,
        visitors: fbVisitors,
        reports: fbReports,
        updateResidentProfile,
        toggleGuardDuty,
        registerPayment,
        approvePayment,
        deletePayment,
        registerExpense,
        deleteExpense,
        addConcept,
        deleteConcept,
        getPaymentsByResident,
        addVisitor,
        markVisitorExit,
        removeVisitor,
        addReport,
        toggleReportStatus,
        toast,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
