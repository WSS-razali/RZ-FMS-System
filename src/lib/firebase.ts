import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getAuth, type Auth } from 'firebase/auth';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

function getFirebaseConfig() {
  return {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };
}

// Lazy singletons — only initialized when first accessed (never during build/prerender)
let _app: FirebaseApp | undefined;
let _secondaryApp: FirebaseApp | undefined;
let _db: Firestore | undefined;
let _auth: Auth | undefined;
let _secondaryAuth: Auth | undefined;
let _storage: FirebaseStorage | undefined;

function ensureApp(): FirebaseApp {
  if (!_app) {
    const config = getFirebaseConfig();
    if (!config.apiKey) {
      throw new Error(
        'Firebase API key is missing. Make sure NEXT_PUBLIC_FIREBASE_API_KEY is set in your environment variables.'
      );
    }
    _app = getApps().length === 0 ? initializeApp(config) : getApps()[0];
  }
  return _app;
}

function ensureSecondaryApp(): FirebaseApp {
  if (!_secondaryApp) {
    const config = getFirebaseConfig();
    _secondaryApp = getApps().find((a) => a.name === 'SecondaryApp')
      ?? initializeApp(config, 'SecondaryApp');
  }
  return _secondaryApp;
}

// Public accessors — these are getters so Firebase is never touched at import time
const app: FirebaseApp = new Proxy({} as FirebaseApp, {
  get(_, prop) {
    if (!process.env.NEXT_PUBLIC_FIREBASE_API_KEY) {
      return typeof prop === 'symbol' ? undefined : () => undefined;
    }
    return (ensureApp() as unknown as Record<string, unknown>)[prop as string];
  },
});

const db: Firestore = new Proxy({} as Firestore, {
  get(_, prop) {
    if (!process.env.NEXT_PUBLIC_FIREBASE_API_KEY) {
      return typeof prop === 'symbol' ? undefined : () => undefined;
    }
    if (!_db) _db = getFirestore(ensureApp());
    return (_db as unknown as Record<string, unknown>)[prop as string];
  },
});

const auth: Auth = new Proxy({} as Auth, {
  get(_, prop) {
    if (!process.env.NEXT_PUBLIC_FIREBASE_API_KEY) {
      return typeof prop === 'symbol' ? undefined : () => undefined;
    }
    if (!_auth) _auth = getAuth(ensureApp());
    return (_auth as unknown as Record<string, unknown>)[prop as string];
  },
});

const secondaryAuth: Auth = new Proxy({} as Auth, {
  get(_, prop) {
    if (!process.env.NEXT_PUBLIC_FIREBASE_API_KEY) {
      return typeof prop === 'symbol' ? undefined : () => undefined;
    }
    if (!_secondaryAuth) _secondaryAuth = getAuth(ensureSecondaryApp());
    return (_secondaryAuth as unknown as Record<string, unknown>)[prop as string];
  },
});

const storage: FirebaseStorage = new Proxy({} as FirebaseStorage, {
  get(_, prop) {
    if (!process.env.NEXT_PUBLIC_FIREBASE_API_KEY) {
      return typeof prop === 'symbol' ? undefined : () => undefined;
    }
    if (!_storage) _storage = getStorage(ensureApp());
    return (_storage as unknown as Record<string, unknown>)[prop as string];
  },
});

export { app, db, auth, secondaryAuth, storage };


