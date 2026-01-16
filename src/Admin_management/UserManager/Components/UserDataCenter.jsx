import React, { createContext, useContext, useState, useEffect } from "react";
import { db } from "../../../backend/Firebase";
import {
  collection,
  collectionGroup,
  query,
  onSnapshot,
  getDocs,
} from "firebase/firestore";

const UserContext = createContext();

export function UserDataCenter({ children }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log("🚀 UserDataCenter mounted");

    console.log("🔍 Creating collectionGroup query on 'profileDetails'");
    const q = query(collectionGroup(db, "profileDetails"));

    const unsubscribe = onSnapshot(
      q,
      async (snapshot) => {
        console.log("📡 Snapshot received");
        console.log("📄 Total docs from collectionGroup:", snapshot.docs.length);

        try {
          const infoDocs = snapshot.docs.filter((doc) => doc.id === "info");
          console.log("🧩 Filtered 'info' docs count:", infoDocs.length);

          const userList = await Promise.all(
            infoDocs.map(async (infoDoc, index) => {
              console.log(`➡️ Processing infoDoc #${index + 1}`);
              console.log("   Path:", infoDoc.ref.path);

              const uid = infoDoc.ref.parent.parent.id;
              console.log("   Extracted UID:", uid);

              const profileData = infoDoc.data();
              console.log("   Profile Data:", profileData);

              console.log("   Fetching addresses for UID:", uid);
              const addrRef = collection(db, "users", uid, "addresses");

              let addrSnap;
              try {
                addrSnap = await getDocs(addrRef);
                console.log("   Addresses fetched:", addrSnap.docs.length);
              } catch (addrErr) {
                console.error("   ❌ Address fetch failed for", uid, addrErr);
                throw addrErr;
              }

              const addresses = addrSnap.docs.map((d) => ({
                id: d.id,
                ...d.data(),
              }));
              console.log("   Address Data:", addresses);

              return {
                uid,
                profileDetails: { info: profileData },
                addresses,
                isRestricted: addresses.length === 0,
              };
            })
          );

          console.log("✅ Final user list built:", userList);
          setUsers(userList);
        } catch (err) {
          console.error("🔥 Error building user list:", err);
        } finally {
          setLoading(false);
          console.log("⏹️ Loading set to false");
        }
      },
      (error) => {
        console.error("🚨 Firestore Listener Error:");
        console.error("   Code:", error.code);
        console.error("   Message:", error.message);
        setLoading(false);
      }
    );

    return () => {
      console.log("🧹 Unsubscribing Firestore listener");
      unsubscribe();
    };
  }, []);

  console.log("🖨️ Render -> Users Data Center:", users, "Loading:", loading);

  return (
    <UserContext.Provider value={{ users, loading }}>
      {children}
    </UserContext.Provider>
  );
}

export const useUser = () => useContext(UserContext);
