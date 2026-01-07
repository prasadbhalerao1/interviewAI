/**
 * Authentication Context Provider
 * Provides authentication state and functions throughout the app
 */

"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { onAuthChange } from "@/lib/firebase/auth";
import {
  getDocument,
  setDocument,
  COLLECTIONS,
} from "@/lib/firebase/firestore";

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthChange(async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);

        // Fetch or create user document in Firestore
        const { data, error } = await getDocument(
          COLLECTIONS.USERS,
          firebaseUser.uid
        );

        if (error || !data) {
          // Create user document if it doesn't exist
          await setDocument(COLLECTIONS.USERS, firebaseUser.uid, {
            email: firebaseUser.email,
            displayName: firebaseUser.displayName || "",
            photoURL: firebaseUser.photoURL || "",
            createdAt: new Date().toISOString(),
          });

          // Fetch again
          const { data: newData } = await getDocument(
            COLLECTIONS.USERS,
            firebaseUser.uid
          );
          setUserData(newData);
        } else {
          setUserData(data);
        }
      } else {
        setUser(null);
        setUserData(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const value = {
    user,
    userData,
    loading,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
