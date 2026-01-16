import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useUserAuth } from "../../contexts/UserAuth";
import { db, storage } from "../../backend/Firebase";
import { doc, updateDoc, collection, getDocs, deleteDoc, addDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { toast } from "react-toastify";

// Modular Component Imports
// Note: Use { } if you exported them as 'export function Name'
import Sidebar from "./Components/Sidebar";
import ProfileTab from "./Components/ProfileTab";
import AddressTab from "./Components/AddressTab";
import LogoutModal from "./Components/LogoutModal";

function Profile() {
  const { user, profile, logout } = useUserAuth();
  
  // UI States
  const [activeTab, setActiveTab] = useState("profile");
  const [showLogout, setShowLogout] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showAddrForm, setShowAddrForm] = useState(false);

  // Data States
  const [addresses, setAddresses] = useState([]);
  const [formData, setFormData] = useState({ fullName: "", primaryPhone: "", gender: "" });
  const [newAddr, setNewAddr] = useState({ street: "", city: "", state: "", zip: "", type: "Home" });
  
  const fileInputRef = useRef(null);

  // Initialize form data when profile loads
  useEffect(() => {
    if (profile) {
      setFormData({
        fullName: profile.fullName || "",
        primaryPhone: profile.primaryPhone || "",
        gender: profile.gender || "",
      });
      fetchAddresses();
    }
  }, [profile]);

  // ================= DATA ACTIONS =================

  const fetchAddresses = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "users", user.uid, "addresses"));
      setAddresses(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (err) { console.error(err); }
  };

  const handleUpdateInfo = async () => {
    try {
      const userRef = doc(db, "users", user.uid, "profiledetails", "info");
      await updateDoc(userRef, formData);
      setIsEditing(false);
      toast.success("Profile updated!");
    } catch (err) { toast.error("Update failed"); }
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    try {
      const addrRef = collection(db, "users", user.uid, "addresses");
      await addDoc(addrRef, newAddr);
      setShowAddrForm(false);
      setNewAddr({ street: "", city: "", state: "", zip: "", type: "Home" });
      fetchAddresses();
      toast.success("Address added!");
    } catch (err) { toast.error("Error saving address"); }
  };

  const handleDeleteAddress = async (id) => {
    if (addresses.length <= 1) {
      toast.error("You must have at least one address.");
      return;
    }
    await deleteDoc(doc(db, "users", user.uid, "addresses", id));
    fetchAddresses();
    toast.info("Address removed");
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || file.size > 2 * 1024 * 1024) return toast.error("Max size 2MB");

    try {
      if (profile.photoPath) {
        await deleteObject(ref(storage, profile.photoPath)).catch(() => {});
      }
      const ext = file.name.split('.').pop();
      const path = `user/userProfiles/${profile.fullName}_${user.uid}/profile/${Date.now()}.${ext}`;
      const imgRef = ref(storage, path);
      
      await uploadBytes(imgRef, file);
      const url = await getDownloadURL(imgRef);
      
      await updateDoc(doc(db, "users", user.uid, "profiledetails", "info"), {
        photoURL: url,
        photoPath: path
      });
      toast.success("Photo updated!");
    } catch (err) { toast.error("Upload failed"); }
  };

  return (
    <>
    <div className="min-h-screen flex bg-[var(--color-bg)]">
      {/* Sidebar handles tab switching and logout trigger */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={() => setShowLogout(true)}
        profile={profile}
      />

      <main className="flex-1 p-4 md:p-8 max-w-5xl mx-auto">

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="mt-8"
          >
            {activeTab === "profile" && (
              <ProfileTab 
                profile={profile}
                formData={formData}
                setFormData={setFormData}
                isEditing={isEditing}
                setIsEditing={setIsEditing}
                onUpdate={handleUpdateInfo}
                onPhotoUpload={handleImageUpload}
                fileInputRef={fileInputRef}
              />
            )}

            {activeTab === "address" && (
              <AddressTab 
                addresses={addresses}
                showAddrForm={showAddrForm}
                setShowAddrForm={setShowAddrForm}
                newAddr={newAddr}
                setNewAddr={setNewAddr}
                onSave={handleSaveAddress}
                onDelete={handleDeleteAddress}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Modals */}
      <AnimatePresence>
        {showLogout && (
          <LogoutModal 
            onClose={() => setShowLogout(false)} 
            onConfirm={logout} 
          />
        )}
      </AnimatePresence>
    </div>
    </>
  );
}

export default Profile;