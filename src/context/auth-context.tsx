'use client';

import type { User } from '@/lib/types';
import { auth, db, studentNumberToAuthEmail } from '@/lib/firebase';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile as updateFirebaseAuthProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AuthContextType {
  user: User | null;
  login: (credentials: { studentNumber: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  register: (userInfo: { name: string; surname: string; studentNumber: string; contactInfo: string; password: string }) => Promise<void>;
  updateProfile: (updatedInfo: Partial<User>) => Promise<void>;
  isAuthenticated: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Firebase error codes -> friendly, student-facing messages.
function friendlyAuthError(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'That student number is already registered. Try logging in instead.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect student number or password.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    default:
      return 'Something went wrong. Please try again.';
  }
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const loadProfile = async (uid: string): Promise<User | null> => {
    const profileSnap = await getDoc(doc(db, 'users', uid));
    if (!profileSnap.exists()) {
      // Auth account exists but no Firestore profile (shouldn't normally
      // happen, but fail gracefully instead of leaving the user stuck).
      return null;
    }
    const profile = profileSnap.data() as Omit<User, 'id'>;
    return { id: uid, ...profile };
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const profile = await loadProfile(firebaseUser.uid);
        setUser(profile);
      } catch (error) {
        console.error('Failed to load user profile', error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const login = async (credentials: { studentNumber: string; password: string }) => {
    try {
      const credential = await signInWithEmailAndPassword(
        auth,
        studentNumberToAuthEmail(credentials.studentNumber),
        credentials.password
      );
      // Load the profile ourselves and set it before navigating, rather than
      // relying on the separate onAuthStateChanged listener to have finished
      // by the time we push — otherwise AuthGuard sees isAuthenticated=false
      // for a moment and bounces straight back to /login.
      const profile = await loadProfile(credential.user.uid);
      setUser(profile);
      router.push('/dashboard');
    } catch (error) {
      throw new Error(friendlyAuthError(error));
    }
  };

  const logout = async () => {
    await signOut(auth);
    router.push('/');
  };

  const register = async (userInfo: { name: string; surname: string; studentNumber: string; contactInfo: string; password: string }) => {
    try {
      const credential = await createUserWithEmailAndPassword(
        auth,
        studentNumberToAuthEmail(userInfo.studentNumber),
        userInfo.password
      );

      await updateFirebaseAuthProfile(credential.user, {
        displayName: `${userInfo.name} ${userInfo.surname}`,
      });

      const newUser: Omit<User, 'id'> = {
        name: userInfo.name,
        surname: userInfo.surname,
        studentNumber: userInfo.studentNumber,
        contactInfo: userInfo.contactInfo,
      };
      await setDoc(doc(db, 'users', credential.user.uid), newUser);

      // Same reasoning as login(): set the user locally right away instead
      // of waiting on the listener, so the dashboard doesn't bounce us back.
      setUser({ id: credential.user.uid, ...newUser });
      router.push('/dashboard');
    } catch (error) {
      throw new Error(friendlyAuthError(error));
    }
  };

  const updateProfile = async (updatedInfo: Partial<User>) => {
    if (!user) return;
    const updatedUser = { ...user, ...updatedInfo };
    await updateDoc(doc(db, 'users', user.id), updatedInfo);
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register, updateProfile, isAuthenticated: !!user, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};