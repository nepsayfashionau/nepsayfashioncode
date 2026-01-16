import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { auth, db } from "../../backend/Firebase";
import { onAuthStateChanged, signOut, signInWithEmailAndPassword } from "firebase/auth";
import { doc, onSnapshot, getDoc } from "firebase/firestore";

const AdminContext = createContext();

/* =========================
   ADMIN PROVIDER
========================= */
export const AdminProvider = ({ children }) => {
  const [currentAdmin, setCurrentAdmin] = useState(null);
  const [adminProfile, setAdminProfile] = useState(null);
  const [isAdminLoading, setIsAdminLoading] = useState(true);
  const snapRef = useRef(null);

  // Admin Login
  const adminLogin = async (email, password) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const adminDoc = await getDoc(doc(db, "admin", userCredential.user.uid));

    if (!adminDoc.exists()) {
      await signOut(auth);
      throw new Error("Access Denied: You do not have staff privileges.");
    }
    return userCredential;
  };

  // Admin Logout
  const adminLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.error("Admin logout failed:", e);
    }
  };

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      // cleanup previous snapshot
      if (snapRef.current) {
        snapRef.current();
        snapRef.current = null;
      }

      if (!user) {
        setCurrentAdmin(null);
        setAdminProfile(null);
        setIsAdminLoading(false);
        return;
      }

      const adminDocRef = doc(db, "admin", user.uid);

      snapRef.current = onSnapshot(
        adminDocRef,
        async (docSnap) => {
          if (docSnap.exists()) {
            setCurrentAdmin(user);
            setAdminProfile({ id: docSnap.id, ...docSnap.data() });
          } else {
            // Admin revoked → force logout
            setCurrentAdmin(null);
            setAdminProfile(null);
            await signOut(auth);
          }
          setIsAdminLoading(false);
        },
        (err) => {
          console.error("Admin Security Sync Error:", err);
          setIsAdminLoading(false);
        }
      );
    });

    return () => {
      unsubscribeAuth();
      if (snapRef.current) snapRef.current();
    };
  }, []);

  return (
    <AdminContext.Provider
      value={{
        currentAdmin,
        adminProfile,
        adminLogin,
        adminLogout,
        isAdminLoading,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

/* =========================
   CUSTOM HOOK
========================= */
export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) throw new Error("useAdmin must be used within AdminProvider");
  return context;
};

/* =========================
   ROUTE GUARD
========================= */
const AdminAuth = ({ children }) => {
  const { currentAdmin, isAdminLoading } = useAdmin();
  const location = useLocation();

  if (isAdminLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-black">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-white font-bold tracking-widest uppercase text-xs">
            Verifying Credentials
          </p>
        </div>
      </div>
    );
  }

  if (!currentAdmin) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
};

export default AdminAuth;
