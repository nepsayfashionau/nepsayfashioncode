import { useState,useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth,db } from "../backend/Firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { toast } from "react-toastify";
import { Check } from "lucide-react";
import { useUserAuth, UserAuthProvider } from "../contexts/UserAuth";
// Components
import Login from "./Auth/Login";
import Register from "./Auth/Register";
import SetupProfile from "./Profile/SetupProfile";
import Address from "./Address/Address";

function RootAuth() {
  const navigate = useNavigate();

  const { user, isOnboardingComplete, isLoading } = useUserAuth();

useEffect(() => {
  // Wait until the AuthContext has finished checking the database
  if (isLoading) return;

  if (user) {
    if (isOnboardingComplete) {
      // User is fully registered with address -> Send to Home
      navigate("/");
    } else {
      // User is logged in but MISSING details -> Stay here
      // This allows them to resume from where they left off
      console.log("User must complete setup before entering app.");
    }
  }
}, [user, isOnboardingComplete, isLoading, navigate]);
  
  // 1. UI State
  const [step, setStep] = useState("auth"); // 'auth', 'profile', 'address'
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [loading, setLoading] = useState(false);

  // 2. Master Data State (Holding data locally until the final click)
  const [masterData, setMasterData] = useState({
    email: "",
    password: "",
    profile: null,   // { fullName, primaryPhone, altPhone, gender }
    addresses: []    // [{ type, street, city, zip }, ...]
  });

  // --- NAVIGATION LOGIC ---

  const handleRegisterData = (authData) => {
    setMasterData(prev => ({ ...prev, ...authData }));
    setStep("profile");
  };

  const handleProfileData = (profileData) => {
    setMasterData(prev => ({ ...prev, profile: profileData }));
    setStep("address");
  };

  // --- FINAL FIREBASE PROCESSING ---

  const handleFinalSubmit = async (addressData) => {
    setLoading(true);
    try {
      // A. Create the User Account
      const userCredential = await createUserWithEmailAndPassword(
        auth, 
        masterData.email, 
        masterData.password
      );
      const uid = userCredential.user.uid;

      // B. Post Profile Details: users/{uid}/profiledetails/info
      const profileRef = doc(db, "users", uid, "profiledetails", "info");
      await setDoc(profileRef, {
        ...masterData.profile,
        email: masterData.email,
        uid: uid,
        setupCompleted: true,
        role: "user",
        createdAt: new Date().toISOString()
      });

      // C. Post Addresses: users/{uid}/addresses/{type} (home, work, etc.)
      for (const addr of addressData) {
        // We use the address type (e.g., 'home') as the document ID
        const addrRef = doc(db, "users", uid, "addresses", addr.type.toLowerCase());
        await setDoc(addrRef, {
          ...addr,
          uid: uid
        });
      }

      toast.success("Account created successfully!");
      navigate("/"); // Only now do we allow them into the app
    } catch (error) {
      console.error("Registration Error:", error);
      toast.error(error.message || "Something went wrong during setup.");
    } finally {
      setLoading(false);
    }
  };

  // --- STEPPER UI ---

  const renderStepper = () => {
    if (isLoginMode && step === "auth") return null;
    const steps = [
      { id: "auth", label: "Account" },
      { id: "profile", label: "Profile" },
      { id: "address", label: "Address" }
    ];

    return (
      <div className="flex items-center justify-between mb-10 px-2">
        {steps.map((s, index) => {
          const isActive = step === s.id;
          const isDone = (step === "profile" && index < 1) || (step === "address" && index < 2);
          return (
            <div key={s.id} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center relative">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-500 ${
                  isActive ? "bg-[var(--color-primary)] text-[var(--color-bg)]" : 
                  isDone ? "bg-green-500 text-white" : "bg-[var(--color-surface-anti)]/10 text-[var(--color-text-muted)]"
                }`}>
                  {isDone ? <Check size={14} /> : index + 1}
                </div>
                <span className="absolute -bottom-6 text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">
                  {s.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className={`h-[2px] mx-2 flex-1 transition-all duration-500 ${isDone ? "bg-green-500" : "bg-[var(--color-surface-anti)]/10"}`} />
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)] p-4">
      <div className="w-full max-w-md p-8 bg-[var(--color-surface)] shadow-2xl rounded-3xl border border-[var(--color-text-muted)]/5">
        
        {renderStepper()}

        <div className="mt-4">
          {step === "auth" && (
            <>
              {isLoginMode ? (
                <Login /> 
              ) : (
                <Register onContinue={handleRegisterData} />
              )}
              
              <button 
                onClick={() => setIsLoginMode(!isLoginMode)}
                className="mt-6 text-sm font-medium text-[var(--color-text-muted)] hover:text-[var(--color-primary)] w-full text-center"
              >
                {isLoginMode ? "Need an account? Register" : "Already have an account? Login"}
              </button>
            </>
          )}

          {step === "profile" && (
            <SetupProfile onContinue={handleProfileData} />
          )}

          {step === "address" && (
            <Address onFinish={handleFinalSubmit} loading={loading} />
          )}
        </div>
      </div>
    </div>
  );
}

export default RootAuth;