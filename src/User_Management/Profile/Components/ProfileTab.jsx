import React from "react";
import { Edit2, Save, X, Camera, User, Phone, Info } from "lucide-react";

/**
 * ProfileTab Component
 * * Props:
 * - profile: The user profile object from AuthContext/Firestore
 * - formData: The local state for inputs
 * - setFormData: State setter for inputs
 * - isEditing: Boolean to toggle input disabled state
 * - setIsEditing: State setter for edit mode
 * - onUpdate: Function to save text data to Firestore
 * - onPhotoUpload: Function to handle image processing/upload
 * - fileInputRef: React ref for the hidden file input
 */
export default function ProfileTab({ 
  profile, 
  formData, 
  setFormData, 
  isEditing, 
  setIsEditing, 
  onUpdate, 
  onPhotoUpload, 
  fileInputRef 
}) {
  const DEFAULT_PP = "https://cdn-icons-png.flaticon.com/512/149/149071.png";

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight text-[var(--color-text)]">
            Account Settings
          </h2>
          <p className="text-sm text-[var(--color-text-muted)] font-medium">
            Manage your public profile and contact details.
          </p>
        </div>
        
        <button 
          onClick={() => isEditing ? onUpdate() : setIsEditing(true)}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all shadow-sm ${
            isEditing 
              ? "bg-green-500 text-white hover:bg-green-600" 
              : "bg-[var(--color-primary)] text-white hover:opacity-90"
          }`}
        >
          {isEditing ? (
            <><Save size={18} /> Save Changes</>
          ) : (
            <><Edit2 size={18} /> Edit Profile</>
          )}
        </button>
      </div>

      {/* Main Form Card */}
      <div className="bg-[var(--color-surface)] p-8 rounded-[2rem] border border-[var(--color-text-muted)]/10 shadow-sm">
        
        {/* Profile Picture Section */}
        <div className="flex flex-col sm:flex-row items-center gap-8 pb-8 border-b border-[var(--color-text-muted)]/10 mb-8">
          <div className="relative group">
            <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-[var(--color-primary)]/10 shadow-inner bg-[var(--color-bg)]">
              <img 
                src={profile?.photoURL || DEFAULT_PP} 
                className="w-full h-full object-cover" 
                alt="User Profile" 
              />
            </div>
            
            {/* Camera Overlay */}
            <button 
              onClick={() => fileInputRef.current.click()}
              className="absolute bottom-1 right-1 p-2.5 bg-[var(--color-primary)] text-white rounded-full shadow-xl hover:scale-110 transition-transform border-4 border-[var(--color-surface)]"
              title="Change Profile Picture"
            >
              <Camera size={16} />
            </button>
            
            {/* Hidden Input */}
            <input 
              type="file" 
              ref={fileInputRef} 
              hidden 
              onChange={onPhotoUpload} 
              accept="image/*" 
            />
          </div>

          <div className="text-center sm:text-left">
            <h4 className="font-black text-lg text-[var(--color-text)] uppercase tracking-tight">
              Profile Photo
            </h4>
            <p className="text-sm text-[var(--color-text-muted)] max-w-xs mt-1">
              Upload a high-quality avatar. Name format: <span className="font-mono text-[var(--color-primary)] text-xs">name_uid_image.ext</span>
            </p>
            <p className="text-[10px] font-bold text-red-400 mt-2 uppercase tracking-widest">
              Max Size: 2MB
            </p>
          </div>
        </div>

        {/* Form Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Full Name */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[var(--color-text-muted)] ml-1">
              <User size={12} /> Full Name
            </label>
            <input 
              type="text"
              disabled={!isEditing}
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              placeholder="e.g. John Doe"
              className="w-full p-4 rounded-2xl bg-[var(--color-bg)] border border-[var(--color-text-muted)]/20 outline-none focus:ring-2 ring-[var(--color-primary)]/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            />
          </div>

          {/* Phone Number */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-[var(--color-text-muted)] ml-1">
              <Phone size={12} /> Phone Number
            </label>
            <input 
              type="tel"
              disabled={!isEditing}
              value={formData.primaryPhone}
              onChange={(e) => setFormData({ ...formData, primaryPhone: e.target.value })}
              placeholder="+977 98XXXXXXXX"
              className="w-full p-4 rounded-2xl bg-[var(--color-bg)] border border-[var(--color-text-muted)]/20 outline-none focus:ring-2 ring-[var(--color-primary)]/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            />
          </div>

          {/* Gender / Info (Optional Addition) */}
          <div className="md:col-span-2 p-4 rounded-2xl bg-blue-50/50 border border-blue-100 flex items-start gap-3">
            <Info size={18} className="text-blue-500 mt-0.5 shrink-0" />
            <p className="text-xs text-blue-700 leading-relaxed">
              Your contact information is used for delivery purposes and order updates. 
              Ensure your phone number is active for verification.
            </p>
          </div>
        </div>

        {/* Cancel Button in Edit Mode */}
        {isEditing && (
          <div className="mt-8 pt-6 border-t border-[var(--color-text-muted)]/10 flex justify-end">
            <button 
              onClick={() => setIsEditing(false)}
              className="px-6 py-2 text-sm font-bold text-[var(--color-text-muted)] hover:text-red-500 transition-colors uppercase tracking-widest"
            >
              Cancel Changes
            </button>
          </div>
        )}
      </div>
    </div>
  );
}