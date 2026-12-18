import { useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import type { AuthUser, LoginPayload, RegisterPayload } from '../types/auth';

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);

  // Subscribe once on mount (empty dependency array kills keystroke auth storms)
  useEffect(() => {
    if (!isFirebaseConfigured) {
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const signIn = async (payload: LoginPayload): Promise<void> => {
    if (!isFirebaseConfigured) {
      throw new Error(
        'Firebase is not configured yet. Add your VITE_FIREBASE_* keys to .env.'
      );
    }
    await signInWithEmailAndPassword(auth, payload.email, payload.password);
  };

  const signUp = async (payload: RegisterPayload): Promise<void> => {
    if (!isFirebaseConfigured) {
      throw new Error(
        'Firebase is not configured yet. Add your VITE_FIREBASE_* keys to .env.'
      );
    }
    const credential = await createUserWithEmailAndPassword(
      auth,
      payload.email,
      payload.password
    );
    await updateProfile(credential.user, { displayName: payload.username });
    setUser({
      uid: credential.user.uid,
      email: credential.user.email,
      displayName: payload.username,
    });
  };

  const logOut = async (): Promise<void> => {
    if (!isFirebaseConfigured) {
      setUser(null);
      return;
    }
    await signOut(auth);
  };

  return { user, loading, isFirebaseConfigured, signIn, signUp, logOut };
}
