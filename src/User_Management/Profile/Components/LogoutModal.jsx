import { motion } from "framer-motion";

export default function LogoutModal({ onClose }) {
  return (
    <motion.div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.9 }}
        className="bg-white p-8 rounded-2xl text-center"
      >
        <h3 className="font-black text-xl mb-4">Logout?</h3>
        <p className="text-sm mb-6">Are you sure you want to logout?</p>

        <div className="flex gap-4 justify-center">
          <button onClick={onClose} className="px-6 py-2 rounded-lg border">
            Cancel
          </button>
          <button className="px-6 py-2 rounded-lg bg-red-500 text-white">
            Logout
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
