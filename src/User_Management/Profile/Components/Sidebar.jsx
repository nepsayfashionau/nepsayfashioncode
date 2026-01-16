import { useState } from "react";
import { User, MapPinned, LogOut, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const items = [
  { id: "profile", label: "Profile", icon: User },
  { id: "address", label: "Addresses", icon: MapPinned },
];

export default function Sidebar({ activeTab, setActiveTab, onLogout }) {
  const [isOpen, setIsOpen] = useState(false);

  // Helper to handle navigation on mobile
  const handleNav = (id) => {
    setActiveTab(id);
    setIsOpen(false);
  };

  return (
    <>
      {/* --- Mobile Header / Toggle --- */}
      <div className="md:hidden fixed top-14 left-0 w-full p-4 bg-transparent z-[10] flex items-center justify-between">
        <button 
          onClick={() => setIsOpen(true)}
          className="p-2 bg-[var(--color-bg)] rounded-lg shadow-md text-[var(--color-primary)]"
        >
          <Menu size={24} />
        </button>
        <div className="w-10" /> {/* Spacer for balance */}
      </div>

      {/* --- Backdrop Overlay (Mobile Only) --- */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* --- Sidebar Content --- */}
      <aside 
        className={`
          fixed inset-y-0 left-0 z-50 w-72 p-6 bg-[var(--color-bg)] shadow-xl transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          md:relative md:translate-x-0 md:block
        `}
      >
        {/* Close Button (Mobile Only) */}
        <button 
          onClick={() => setIsOpen(false)}
          className="md:hidden absolute top-4 right-4 p-2 text-[var(--color-text-muted)]"
        >
          <X size={20} />
        </button>

        <div className="mb-10 mt-4 md:mt-0">
          <h1 className="text-xl font-black tracking-tighter uppercase text-[var(--color-primary)]">
            Settings
          </h1>
        </div>

        <nav className="space-y-2">
          {items.map((i) => (
            <button
              key={i.id}
              onClick={() => handleNav(i.id)}
              className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl font-bold transition-all ${
                activeTab === i.id
                  ? "bg-[var(--color-primary)] text-[var(--color-surface)] shadow-lg shadow-[var(--color-primary)]/20"
                  : "text-[var(--color-text-muted)] hover:bg-[var(--color-primary)]/10"
              }`}
            >
              <i.icon size={20} /> {i.label}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-8 left-6 right-6">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-4 px-4 py-3.5 text-red-500 font-bold hover:bg-red-50 rounded-2xl transition-all"
          >
            <LogOut size={20} /> Logout
          </button>
        </div>
      </aside>
    </>
  );
}