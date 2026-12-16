import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  updatePassword,
  updateProfile,
  signOut,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  AdminAuditLog,
  AdminMember,
  ApplicationDocument,
  ApplicationStatus,
  CreditScoreRequest,
  EligibilityCheckRecord,
  EmiCalculationRecord,
  FinancialArticle,
  LenderPartner,
  LoanApplication,
  LoanCategory,
  LoanProduct,
  NotificationItem,
  PlatformSettings,
  StatusHistoryEntry,
  SupportTicket,
  UserProfile,
} from '../types/bank.ts';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const BOOTSTRAPPED_SUPER_ADMIN_EMAIL = 'csamrutha04@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Startup Firestore connectivity check
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  updatePassword,
  updateProfile,
  signOut,
};

export function createSafeId(prefix = 'id'): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '_');
}

export function computeProfileCompletion(p: Partial<UserProfile>): number {
  const fields: (keyof UserProfile)[] = [
    'fullName',
    'email',
    'mobile',
    'dob',
    'address',
    'city',
    'state',
    'pincode',
    'employmentType',
    'monthlyIncome',
  ];
  const filled = fields.filter((f) => {
    const val = p[f];
    return typeof val === 'number' ? val > 0 : Boolean(val && String(val).trim().length > 0);
  }).length;
  return Math.round((filled / fields.length) * 100);
}

export async function ensureUserProfileAndRole(
  uid: string,
  email: string,
  fullName: string,
  mobile?: string,
): Promise<UserProfile> {
  const profileRef = doc(db, 'profiles', uid);
  try {
    const snap = await getDoc(profileRef);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }

    const baseProfile: Omit<UserProfile, 'createdAt' | 'updatedAt'> = {
      uid,
      fullName: fullName.slice(0, 120) || '1BANK Customer',
      email: email.slice(0, 160),
      mobile: mobile?.slice(0, 20) || '',
      status: 'active',
      profileCompletion: computeProfileCompletion({ fullName, email, mobile }),
    };

    const batch = writeBatch(db);
    batch.set(profileRef, {
      ...baseProfile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'user_roles', uid), {
      uid,
      role: email.toLowerCase() === BOOTSTRAPPED_SUPER_ADMIN_EMAIL ? 'super_admin' : 'customer',
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return baseProfile as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `profiles/${uid}`);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: Partial<UserProfile>,
): Promise<void> {
  const path = `profiles/${uid}`;
  try {
    const currentSnap = await getDoc(doc(db, 'profiles', uid));
    const current = (currentSnap.data() ?? {}) as Partial<UserProfile>;
    const merged = { ...current, ...updates };
    const completion = computeProfileCompletion(merged);
    await updateDoc(doc(db, 'profiles', uid), {
      fullName: (updates.fullName ?? current.fullName ?? '1BANK User').slice(0, 120),
      mobile: (updates.mobile ?? current.mobile ?? '').slice(0, 20),
      dob: (updates.dob ?? current.dob ?? '').slice(0, 20),
      gender: (updates.gender ?? current.gender ?? '').slice(0, 30),
      address: (updates.address ?? current.address ?? '').slice(0, 300),
      city: (updates.city ?? current.city ?? '').slice(0, 80),
      state: (updates.state ?? current.state ?? '').slice(0, 80),
      pincode: (updates.pincode ?? current.pincode ?? '').slice(0, 12),
      employmentType: (updates.employmentType ?? current.employmentType ?? '').slice(0, 40),
      monthlyIncome: Number(updates.monthlyIncome ?? current.monthlyIncome ?? 0),
      profileCompletion: completion,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function checkAdminMembership(
  uid: string,
  email: string | null | undefined,
  emailVerified: boolean,
): Promise<AdminMember | null> {
  if (!emailVerified) return null;
  if (email?.toLowerCase() === BOOTSTRAPPED_SUPER_ADMIN_EMAIL) {
    return {
      uid,
      email,
      name: 'Super Admin',
      role: 'super_admin',
      isActive: true,
    };
  }
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    if (snap.exists()) {
      const data = snap.data() as AdminMember;
      return data.isActive ? data : null;
    }
    return null;
  } catch {
    return null;
  }
}

export async function fetchCustomerApplications(uid: string): Promise<LoanApplication[]> {
  const path = 'loan_applications';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(50),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LoanApplication, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createOrUpdateLoanApplication(
  uid: string,
  payload: Omit<LoanApplication, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
  previousStatus?: string,
): Promise<string> {
  const appId = existingId || createSafeId('app');
  const appRef = doc(db, 'loan_applications', appId);
  try {
    if (!existingId) {
      const batch = writeBatch(db);
      batch.set(appRef, {
        ...payload,
        userId: uid,
        isDemoMode: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      const histId = createSafeId('hist');
      batch.set(doc(db, 'loan_applications', appId, 'status_history', histId), {
        applicationId: appId,
        userId: uid,
        fromStatus: 'New',
        toStatus: payload.status,
        note:
          payload.status === 'Draft'
            ? 'Application saved as draft.'
            : 'Application submitted for review (Demo Mode).',
        changedByUid: uid,
        changedByRole: 'customer',
        createdAt: serverTimestamp(),
      });
      if (payload.status === 'Submitted') {
        const notifId = createSafeId('notif');
        batch.set(doc(db, 'notifications', notifId), {
          userId: uid,
          title: `Application ${payload.referenceNumber} Submitted`,
          message: `Your ${payload.loanType} request has been received and queued for review.`,
          category: 'application',
          isRead: false,
          relatedAppId: appId,
          createdAt: serverTimestamp(),
        });
      }
      await batch.commit();
    } else {
      const batch = writeBatch(db);
      batch.update(appRef, {
        applicantName: payload.applicantName,
        applicantEmail: payload.applicantEmail,
        applicantMobile: payload.applicantMobile,
        dob: payload.dob || '',
        gender: payload.gender || '',
        address: payload.address || '',
        city: payload.city || '',
        state: payload.state || '',
        pincode: payload.pincode || '',
        employmentType: payload.employmentType || '',
        employerName: payload.employerName || '',
        employmentDurationMonths: Number(payload.employmentDurationMonths || 0),
        monthlyIncome: Number(payload.monthlyIncome || 0),
        otherIncome: Number(payload.otherIncome || 0),
        existingEmis: Number(payload.existingEmis || 0),
        loanType: payload.loanType,
        productId: payload.productId || '',
        requestedAmount: Number(payload.requestedAmount),
        preferredTenureMonths: Number(payload.preferredTenureMonths),
        loanPurpose: payload.loanPurpose || '',
        status: payload.status,
        updatedAt: serverTimestamp(),
      });
      if (previousStatus !== payload.status) {
        const histId = createSafeId('hist');
        batch.set(doc(db, 'loan_applications', appId, 'status_history', histId), {
          applicationId: appId,
          userId: uid,
          fromStatus: previousStatus || 'Draft',
          toStatus: payload.status,
          note:
            payload.status === 'Submitted'
              ? 'Customer finalized and submitted application.'
              : `Status updated to ${payload.status}.`,
          changedByUid: uid,
          changedByRole: 'customer',
          createdAt: serverTimestamp(),
        });
      }
      await batch.commit();
    }
    return appId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `loan_applications/${appId}`);
  }
}

export async function cancelCustomerApplication(uid: string, appId: string, fromStatus: string) {
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'loan_applications', appId), {
      status: 'Cancelled',
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'loan_applications', appId, 'status_history', createSafeId('hist')), {
      applicationId: appId,
      userId: uid,
      fromStatus,
      toStatus: 'Cancelled',
      note: 'Cancelled by customer.',
      changedByUid: uid,
      changedByRole: 'customer',
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `loan_applications/${appId}`);
  }
}

export async function fetchApplicationStatusHistory(appId: string): Promise<StatusHistoryEntry[]> {
  const path = `loan_applications/${appId}/status_history`;
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'asc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<StatusHistoryEntry, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchUserDocuments(uid: string): Promise<ApplicationDocument[]> {
  const path = 'application_documents';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ApplicationDocument, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createDemoApplicationDocument(
  uid: string,
  applicationId: string,
  docType: string,
  fileName: string,
  fileSizeBytes: number,
  mimeType: string,
): Promise<string> {
  const docId = createSafeId('doc');
  try {
    await setDoc(doc(db, 'application_documents', docId), {
      applicationId,
      userId: uid,
      docType: docType.slice(0, 80),
      fileName: fileName.slice(0, 180),
      fileSizeBytes: Math.min(25000000, Math.max(0, fileSizeBytes)),
      mimeType: (mimeType || 'application/pdf').slice(0, 80),
      verificationStatus: 'Pending',
      isDemoData: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `application_documents/${docId}`);
  }
}

export async function saveEligibilityCheck(
  uid: string,
  data: Omit<EligibilityCheckRecord, 'id' | 'userId' | 'createdAt'>,
): Promise<string> {
  const id = createSafeId('elig');
  try {
    await setDoc(doc(db, 'eligibility_checks', id), {
      ...data,
      userId: uid,
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `eligibility_checks/${id}`);
  }
}

export async function fetchUserEligibilityChecks(uid: string): Promise<EligibilityCheckRecord[]> {
  const path = 'eligibility_checks';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(20),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EligibilityCheckRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveEmiCalculation(
  uid: string,
  data: Omit<EmiCalculationRecord, 'id' | 'userId' | 'createdAt'>,
): Promise<string> {
  const id = createSafeId('emi');
  try {
    await setDoc(doc(db, 'emi_calculations', id), {
      ...data,
      userId: uid,
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `emi_calculations/${id}`);
  }
}

export async function fetchUserNotifications(uid: string): Promise<NotificationItem[]> {
  const path = 'notifications';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<NotificationItem, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function markNotificationRead(notifId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'notifications', notifId), { isRead: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${notifId}`);
  }
}

export async function createSupportTicket(
  uid: string,
  data: { name: string; email: string; subject: string; category: string; message: string },
): Promise<string> {
  const id = createSafeId('tkt');
  try {
    await setDoc(doc(db, 'support_tickets', id), {
      userId: uid,
      name: data.name.slice(0, 120),
      email: data.email.slice(0, 160),
      subject: data.subject.slice(0, 180),
      category: data.category.slice(0, 60),
      message: data.message.slice(0, 1500),
      status: 'Open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `support_tickets/${id}`);
  }
}

export async function fetchUserTickets(uid: string): Promise<SupportTicket[]> {
  const path = 'support_tickets';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(25),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SupportTicket, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveDemoCreditScoreCheck(
  uid: string,
  demoScore: number,
  scoreBand: string,
): Promise<string> {
  const id = createSafeId('csr');
  try {
    await setDoc(doc(db, 'credit_score_requests', id), {
      userId: uid,
      demoScore,
      scoreBand,
      isDemoEstimate: true,
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `credit_score_requests/${id}`);
  }
}

export async function fetchUserCreditScoreHistory(uid: string): Promise<CreditScoreRequest[]> {
  const path = 'credit_score_requests';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(12),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CreditScoreRequest, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// --- Public Catalog Reads (with graceful fallback) ---
export async function fetchLiveCatalogOverrides(): Promise<{
  categories: LoanCategory[];
  lenders: LenderPartner[];
  products: LoanProduct[];
  articles: FinancialArticle[];
  settings: PlatformSettings | null;
}> {
  const [catSnap, lenSnap, prodSnap, artSnap, setSnap] = await Promise.all([
    getDocs(query(collection(db, 'loan_categories'), limit(30))).catch(() => null),
    getDocs(query(collection(db, 'lenders'), limit(30))).catch(() => null),
    getDocs(query(collection(db, 'loan_products'), limit(60))).catch(() => null),
    getDocs(
      query(collection(db, 'financial_articles'), where('isPublished', '==', true), limit(30)),
    ).catch(() => null),
    getDoc(doc(db, 'settings', 'platform')).catch(() => null),
  ]);

  return {
    categories: catSnap
      ? catSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LoanCategory, 'id'>) }))
      : [],
    lenders: lenSnap
      ? lenSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LenderPartner, 'id'>) }))
      : [],
    products: prodSnap
      ? prodSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LoanProduct, 'id'>) }))
      : [],
    articles: artSnap
      ? artSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FinancialArticle, 'id'>) }))
      : [],
    settings: setSnap?.exists() ? (setSnap.data() as PlatformSettings) : null,
  };
}

// --- Admin Queries & Mutations ---
export async function logAdminAction(
  adminUid: string,
  adminEmail: string,
  action: string,
  targetCollection: string,
  targetId: string,
  details: string,
) {
  const logId = createSafeId('log');
  try {
    await setDoc(doc(db, 'admin_audit_logs', logId), {
      adminUid,
      adminEmail: adminEmail.slice(0, 160),
      action: action.slice(0, 120),
      targetCollection: targetCollection.slice(0, 80),
      targetId: targetId.slice(0, 128),
      details: details.slice(0, 600),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `admin_audit_logs/${logId}`);
  }
}

export async function adminFetchAllData() {
  try {
    const [
      profilesSnap,
      appsSnap,
      docsSnap,
      ticketsSnap,
      eligSnap,
      creditSnap,
      logsSnap,
      adminsSnap,
      articlesSnap,
    ] = await Promise.all([
      getDocs(query(collection(db, 'profiles'), limit(100))),
      getDocs(query(collection(db, 'loan_applications'), orderBy('updatedAt', 'desc'), limit(150))),
      getDocs(query(collection(db, 'application_documents'), limit(150))),
      getDocs(query(collection(db, 'support_tickets'), orderBy('updatedAt', 'desc'), limit(100))),
      getDocs(query(collection(db, 'eligibility_checks'), orderBy('createdAt', 'desc'), limit(100))),
      getDocs(query(collection(db, 'credit_score_requests'), orderBy('createdAt', 'desc'), limit(100))),
      getDocs(query(collection(db, 'admin_audit_logs'), orderBy('createdAt', 'desc'), limit(100))),
      getDocs(query(collection(db, 'admins'), limit(50))),
      getDocs(query(collection(db, 'financial_articles'), limit(50))),
    ]);

    return {
      profiles: profilesSnap.docs.map((d) => d.data() as UserProfile),
      applications: appsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<LoanApplication, 'id'>),
      })),
      documents: docsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ApplicationDocument, 'id'>),
      })),
      tickets: ticketsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SupportTicket, 'id'>),
      })),
      eligibilityChecks: eligSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<EligibilityCheckRecord, 'id'>),
      })),
      creditRequests: creditSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<CreditScoreRequest, 'id'>),
      })),
      auditLogs: logsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AdminAuditLog, 'id'>),
      })),
      admins: adminsSnap.docs.map((d) => d.data() as AdminMember),
      allArticles: articlesSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<FinancialArticle, 'id'>),
      })),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin_dashboard');
  }
}

export async function adminUpdateApplicationStatus(
  adminUid: string,
  adminEmail: string,
  adminRole: 'staff' | 'admin' | 'super_admin',
  app: LoanApplication,
  newStatus: ApplicationStatus,
  adminComment: string,
  rejectionReason?: string,
) {
  try {
    const batch = writeBatch(db);
    const updateData: Record<string, unknown> = {
      status: newStatus,
      adminComment: adminComment.slice(0, 500),
      updatedAt: serverTimestamp(),
    };
    if (rejectionReason) {
      updateData.rejectionReason = rejectionReason.slice(0, 500);
    }
    batch.update(doc(db, 'loan_applications', app.id), updateData);
    batch.set(doc(db, 'loan_applications', app.id, 'status_history', createSafeId('hist')), {
      applicationId: app.id,
      userId: app.userId,
      fromStatus: app.status,
      toStatus: newStatus,
      note: (rejectionReason || adminComment || `Status changed to ${newStatus}`).slice(0, 500),
      changedByUid: adminUid,
      changedByRole: adminRole,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'notifications', createSafeId('notif')), {
      userId: app.userId,
      title: `Application ${app.referenceNumber}: ${newStatus}`,
      message:
        rejectionReason ||
        adminComment ||
        `Your ${app.loanType} application status is now ${newStatus}.`,
      category: 'application',
      isRead: false,
      relatedAppId: app.id,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'admin_audit_logs', createSafeId('log')), {
      adminUid,
      adminEmail,
      action: `UPDATE_APPLICATION_STATUS_${newStatus.toUpperCase().replace(/\s+/g, '_')}`,
      targetCollection: 'loan_applications',
      targetId: app.id,
      details: `${app.referenceNumber}: ${app.status} -> ${newStatus}. ${adminComment}`.slice(0, 600),
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `loan_applications/${app.id}`);
  }
}

export async function adminVerifyDocument(
  adminUid: string,
  adminEmail: string,
  docItem: ApplicationDocument,
  verificationStatus: 'Verified' | 'Reupload Required',
  reviewerNote: string,
) {
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'application_documents', docItem.id), {
      verificationStatus,
      reviewerNote: reviewerNote.slice(0, 300),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'notifications', createSafeId('notif')), {
      userId: docItem.userId,
      title: `Document ${verificationStatus}: ${docItem.docType}`,
      message: reviewerNote || `Your ${docItem.docType} upload was marked as ${verificationStatus}.`,
      category: 'document',
      isRead: false,
      relatedAppId: docItem.applicationId,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'admin_audit_logs', createSafeId('log')), {
      adminUid,
      adminEmail,
      action: `DOCUMENT_${verificationStatus.toUpperCase().replace(/\s+/g, '_')}`,
      targetCollection: 'application_documents',
      targetId: docItem.id,
      details: `${docItem.docType} (${docItem.fileName}) -> ${verificationStatus}`.slice(0, 600),
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `application_documents/${docItem.id}`);
  }
}

export async function adminToggleUserStatus(
  adminUid: string,
  adminEmail: string,
  targetUid: string,
  nextStatus: 'active' | 'deactivated',
) {
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'profiles', targetUid), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'admin_audit_logs', createSafeId('log')), {
      adminUid,
      adminEmail,
      action: nextStatus === 'active' ? 'ACTIVATE_USER' : 'DEACTIVATE_USER',
      targetCollection: 'profiles',
      targetId: targetUid,
      details: `User account ${targetUid} set to ${nextStatus}`,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `profiles/${targetUid}`);
  }
}

export async function adminSaveLoanProduct(
  adminUid: string,
  adminEmail: string,
  product: LoanProduct,
) {
  try {
    const batch = writeBatch(db);
    const id = product.id || createSafeId('prod');
    batch.set(doc(db, 'loan_products', id), {
      categorySlug: product.categorySlug,
      lenderId: product.lenderId,
      lenderName: product.lenderName,
      title: product.title,
      interestRateMin: Number(product.interestRateMin),
      interestRateMax: Number(product.interestRateMax),
      processingFeePct: Number(product.processingFeePct),
      minAmount: Number(product.minAmount),
      maxAmount: Number(product.maxAmount),
      minTenureMonths: Number(product.minTenureMonths),
      maxTenureMonths: Number(product.maxTenureMonths),
      minIncome: Number(product.minIncome),
      minCreditScore: Number(product.minCreditScore),
      isSampleOffer: product.isSampleOffer,
      isActive: product.isActive,
      features: product.features.slice(0, 10),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'admin_audit_logs', createSafeId('log')), {
      adminUid,
      adminEmail,
      action: 'UPSERT_LOAN_PRODUCT',
      targetCollection: 'loan_products',
      targetId: id,
      details: `Saved loan product ${product.title} (${product.interestRateMin}%–${product.interestRateMax}%)`,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `loan_products/${product.id}`);
  }
}

export async function adminDeleteLoanProduct(
  adminUid: string,
  adminEmail: string,
  productId: string,
) {
  try {
    await deleteDoc(doc(db, 'loan_products', productId));
    await logAdminAction(
      adminUid,
      adminEmail,
      'DELETE_LOAN_PRODUCT',
      'loan_products',
      productId,
      `Deleted loan product ${productId}`,
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `loan_products/${productId}`);
  }
}

export async function adminSaveLender(
  adminUid: string,
  adminEmail: string,
  lender: LenderPartner,
) {
  const id = lender.id || createSafeId('lender');
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'lenders', id), {
      name: lender.name,
      code: lender.code,
      lenderType: lender.lenderType,
      isSamplePartner: lender.isSamplePartner,
      rating: Number(lender.rating),
      avgDisbursalDays: Number(lender.avgDisbursalDays),
      isActive: lender.isActive,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'admin_audit_logs', createSafeId('log')), {
      adminUid,
      adminEmail,
      action: 'UPSERT_LENDER',
      targetCollection: 'lenders',
      targetId: id,
      details: `Saved lender ${lender.name}`,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `lenders/${id}`);
  }
}

export async function adminSaveArticle(
  adminUid: string,
  adminEmail: string,
  article: FinancialArticle,
) {
  const id = article.id || createSafeId('art');
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'financial_articles', id), {
      slug: article.slug,
      title: article.title,
      category: article.category,
      excerpt: article.excerpt,
      content: article.content,
      readTimeMinutes: Number(article.readTimeMinutes),
      imageUrl: article.imageUrl || '/src/assets/images/insight_credit_score_1797396417907.jpg',
      authorName: article.authorName || '1BANK Editorial Desk',
      isPublished: article.isPublished,
      publishedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'admin_audit_logs', createSafeId('log')), {
      adminUid,
      adminEmail,
      action: 'UPSERT_ARTICLE',
      targetCollection: 'financial_articles',
      targetId: id,
      details: `Published/updated article: ${article.title}`,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `financial_articles/${id}`);
  }
}

export async function adminSavePlatformSettings(
  adminUid: string,
  adminEmail: string,
  settings: PlatformSettings,
) {
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'settings', 'platform'), {
      maxFoirPct: Number(settings.maxFoirPct),
      minMonthlyIncome: Number(settings.minMonthlyIncome),
      demoModeEnabled: Boolean(settings.demoModeEnabled),
      updatedBy: adminEmail,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'admin_audit_logs', createSafeId('log')), {
      adminUid,
      adminEmail,
      action: 'UPDATE_PLATFORM_SETTINGS',
      targetCollection: 'settings',
      targetId: 'platform',
      details: `FOIR=${settings.maxFoirPct}%, minIncome=${settings.minMonthlyIncome}`,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/platform');
  }
}

export async function adminReplyTicket(
  adminUid: string,
  adminEmail: string,
  ticket: SupportTicket,
  status: 'Open' | 'In Progress' | 'Resolved',
  adminReply: string,
) {
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'support_tickets', ticket.id), {
      status,
      adminReply: adminReply.slice(0, 1000),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'notifications', createSafeId('notif')), {
      userId: ticket.userId,
      title: `Support Ticket Updated: ${ticket.subject}`,
      message: adminReply || `Your ticket status was updated to ${status}.`,
      category: 'support',
      isRead: false,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'admin_audit_logs', createSafeId('log')), {
      adminUid,
      adminEmail,
      action: 'UPDATE_SUPPORT_TICKET',
      targetCollection: 'support_tickets',
      targetId: ticket.id,
      details: `Ticket ${ticket.id} -> ${status}`,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `support_tickets/${ticket.id}`);
  }
}

export async function adminSendNotification(
  adminUid: string,
  adminEmail: string,
  targetUserId: string,
  title: string,
  message: string,
  category: string,
) {
  const notifId = createSafeId('notif');
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'notifications', notifId), {
      userId: targetUserId,
      title: title.slice(0, 140),
      message: message.slice(0, 500),
      category: category.slice(0, 40),
      isRead: false,
      createdAt: serverTimestamp(),
    });
    batch.set(doc(db, 'admin_audit_logs', createSafeId('log')), {
      adminUid,
      adminEmail,
      action: 'SEND_USER_NOTIFICATION',
      targetCollection: 'notifications',
      targetId: notifId,
      details: `Sent notification to ${targetUserId}: ${title}`,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `notifications/${notifId}`);
  }
}

export async function superAdminSaveAdminMember(
  actorUid: string,
  actorEmail: string,
  member: { uid: string; email: string; name: string; role: 'super_admin' | 'admin' | 'staff'; isActive: boolean },
) {
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'admins', member.uid), {
      uid: member.uid,
      email: member.email,
      name: member.name,
      role: member.role,
      isActive: member.isActive,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'user_roles', member.uid), {
      uid: member.uid,
      role: member.role,
      assignedBy: actorEmail,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'admin_audit_logs', createSafeId('log')), {
      adminUid: actorUid,
      adminEmail: actorEmail,
      action: 'GRANT_ADMIN_ROLE',
      targetCollection: 'admins',
      targetId: member.uid,
      details: `Assigned ${member.role} to ${member.email} (active=${member.isActive})`,
      createdAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `admins/${member.uid}`);
  }
}
