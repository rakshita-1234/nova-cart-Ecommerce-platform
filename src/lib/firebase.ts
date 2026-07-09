import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Firebase configuration from firebase-applet-config.json
const firebaseConfig = {
  apiKey: "AIzaSyARBUQ69dAoFsgYpYskV7OVnyuQrjno4k4",
  authDomain: "braided-influence-t7c1c.firebaseapp.com",
  projectId: "braided-influence-t7c1c",
  storageBucket: "braided-influence-t7c1c.firebasestorage.app",
  messagingSenderId: "554632597907",
  appId: "1:554632597907:web:bde11c7e1685b087035866"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
