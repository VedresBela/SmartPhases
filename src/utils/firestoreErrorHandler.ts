import { auth } from '../firebase/firebase';
import { toast } from 'react-hot-toast';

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
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

// Keep track of shown quota toasts to avoid spamming
let lastQuotaToastTime = 0;
const QUOTA_TOAST_COOLDOWN = 60000; // 1 minute

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errorMessage = error instanceof Error ? error.message : String(error);
  const isQuotaError = errorMessage.includes('Quota exceeded') || errorMessage.includes('Quota limit exceeded');

  const errInfo: FirestoreErrorInfo = {
    error: errorMessage,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  };

  if (isQuotaError) {
    const now = Date.now();
    console.error('Firestore QUOTA EXCEEDED:', path);
    if (now - lastQuotaToastTime > QUOTA_TOAST_COOLDOWN) {
      toast.error('A rendszer napi lekérdezési korlátja (kvóta) elfogyott. Kérjük próbáld újra később!', {
        duration: 10000,
        position: 'top-center'
      });
      lastQuotaToastTime = now;
    }
    return;
  }

  const isPermissionError = errorMessage.includes('PERMISSION_DENIED') || errorMessage.includes('permission-denied') || errorMessage.includes('Missing or insufficient permissions');
  
  if (isPermissionError) {
    console.error('Firestore PERMISSION DENIED:', path, errInfo);
    toast.error('Nincs jogosultságod ehhez a művelethez. Kérjük jelentkezz be újra, vagy ellenőrizd a jogosultságaidat!', {
      duration: 5000,
      position: 'top-right'
    });
  } else {
    console.error('Firestore Error: ', JSON.stringify(errInfo));
  }
  
  throw new Error(JSON.stringify(errInfo));
}
