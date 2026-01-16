import React, { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../backend/Firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, onSnapshot, getDoc } from "firebase/firestore";
import { toast } from 'react-toastify';

const UserAuthContext = createContext();

export const UserAuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let unsubscribeProfile = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      // 1. Clear previous profile listener if it exists
      if (unsubscribeProfile) unsubscribeProfile();

      if (firebaseUser) {
        // 2. PRODUCTION SAFETY: Check if this is actually an Admin
        // This prevents the User Context from trying to force an Admin 
        // to complete a customer profile.
        const adminCheck = await getDoc(doc(db, "admin", firebaseUser.uid));
        
        if (adminCheck.exists()) {
          setUser(null);
          setProfile(null);
          setIsLoading(false);
          return; // Stop here; the AdminProvider will handle this session
        }

        // 3. REAL-TIME PROFILE SYNC
        const docRef = doc(db, "users", firebaseUser.uid, "profiledetails", "info");
        
        unsubscribeProfile = onSnapshot(docRef, (docSnap) => {
          if (docSnap.exists()) {
            setUser(firebaseUser);
            setProfile(docSnap.data());
          } else {
            // User is authenticated but hasn't created a Firestore doc yet
            setUser(firebaseUser);
            setProfile(null);
          }
          setIsLoading(false);
        }, (err) => {
          console.error("User Profile Sync Error:", err);
          setIsLoading(false);
        });

      } else {
        // No user logged in
        setUser(null);
        setProfile(null);
        setIsLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, []);

  const logout = async () => {
    try {
      await signOut(auth);
      toast.success("Signed out of Store");
    } catch (err) {
      toast.error("Logout failed");
    }
  };

  const value = {
    user,
    profile,
    isLoading,
    logout,
    isAuthenticated: !!user,
    // The strict onboarding check [cite: 2026-01-06]
    isOnboardingComplete: !!profile && profile.setupCompleted === true
  };

  return (
    <UserAuthContext.Provider value={value}>
      {children}
    </UserAuthContext.Provider>
  );
};

export const useUserAuth = () => {
  const context = useContext(UserAuthContext);
  if (!context) throw new Error("useUserAuth must be used within UserAuthProvider");
  return context;
};