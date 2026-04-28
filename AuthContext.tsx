import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db, onAuthStateChanged, handleFirestoreError, OperationType } from '../lib/firebase';
import { onSnapshot, doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

interface UserContextType {
  user: any;
  profile: any;
  loading: boolean;
  logout: () => Promise<void>;
  updateProfile: (data: any) => void;
}

const AuthContext = createContext<UserContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribeProfile: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        // Use onSnapshot for real-time profile updates
        const userRef = doc(db, 'users', u.uid);
        
        // Initial check to create doc if it doesn't exist
        const userDoc = await getDoc(userRef);
        if (!userDoc.exists()) {
          const initial = { uid: u.uid, email: u.email, role: 'user', createdAt: serverTimestamp() };
          await setDoc(userRef, initial);
        }

        unsubscribeProfile = onSnapshot(userRef, (snapshot) => {
          if (snapshot.exists()) {
            setProfile(snapshot.data());
          }
          setLoading(false);
        }, (err) => {
          handleFirestoreError(err, OperationType.GET, `users/${u.uid}`);
          setLoading(false);
        });
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, []);

  const logout = async () => {
    await auth.signOut();
  };

  const updateProfile = (data: any) => {
    setProfile((prev: any) => ({ ...prev, ...data }));
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
