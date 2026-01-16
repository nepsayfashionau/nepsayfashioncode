import { Handbag, Heart, Search as SearchIcon, Menu, X, User, LogOut, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import ThemeToggleButton from "../../helpers/ThemeToggleButton";
import { useUserAuth } from "../../contexts/UserAuth";
import SearchOverlay from "../products/helpers/SearchOverlay";

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false); // New state for search
  const { user, profile, logout, isAuthenticated } = useUserAuth();

  return (
    <>
      {/* 1. The Power Search Overlay */}
      <SearchOverlay 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
      />

      <header className="sticky top-0 z-[999] bg-[var(--color-bg)] shadow-md border-b border-[var(--color-text-muted)]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            
            {/* Left: Logo & Desktop Nav */}
            <div className="flex items-center gap-8">
              <Link to="/" className="text-2xl font-black text-[var(--color-primary)] tracking-tighter">
                NEPSEY<span className="text-[var(--color-text)]">.</span>
              </Link>

              <nav className="hidden md:flex items-center gap-6">
                {["Home", "Shop", "About", "Contact"].map((item) => (
                  <Link 
                    key={item} 
                    to={item === "Home" ? "/" : `/${item.toLowerCase()}`} 
                    className="text-sm font-semibold text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition-colors"
                  >
                    {item}
                  </Link>
                ))}
              </nav>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2 sm:gap-4">
              
              {/* Search Trigger */}
              <button 
                onClick={() => setIsSearchOpen(true)}
                className="p-2 text-[var(--color-text-muted)] hover:bg-[var(--color-hover)] rounded-full transition-all group"
              >
                <SearchIcon size={20} className="group-hover:scale-110 transition-transform" />
              </button>

              {/* Wishlist */}
              <IconBadge to="/wishlist">
                <Heart size={22} />
              </IconBadge>

              {/* Cart */}
              <IconBadge to="/cart" count={0}>
                <Handbag size={22} />
              </IconBadge>

              <div className="h-6 w-[1px] bg-[var(--color-text-muted)]/20 mx-1 hidden sm:block" />

              {/* Auth Toggle: Login vs Profile */}
              {!isAuthenticated ? (
                <Link
                  to="/auth"
                  className="hidden sm:flex items-center gap-2 text-sm font-bold px-5 py-2.5 rounded-xl bg-[var(--color-text)] text-[var(--color-bg)] hover:opacity-90 transition-all"
                >
                  Login
                </Link>
              ) : (
                <div className="relative">
                  <button 
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 p-1 pr-2 rounded-full hover:bg-[var(--color-hover)] transition-all border border-[var(--color-text-muted)]/10"
                  >
                    <div className="w-8 h-8 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center font-bold text-xs capitalize">
                      {profile?.fullName?.charAt(0) || <User size={16} />}
                    </div>
                    <span className="hidden lg:block text-xs font-bold text-[var(--color-text)] truncate max-w-[80px]">
                      {profile?.fullName?.split(' ')[0]}
                    </span>
                  </button>

                  {/* Profile Dropdown */}
                  {profileOpen && (
                    <div className="absolute right-0 mt-3 w-48 bg-[var(--color-surface)] border border-[var(--color-text-muted)]/10 rounded-2xl shadow-xl py-2 animate-in fade-in zoom-in duration-200">
                      <div className="px-4 py-2 border-b border-[var(--color-text-muted)]/10 mb-2">
                        <p className="text-xs font-bold text-[var(--color-text)] truncate">{profile?.fullName}</p>
                        <p className="text-[10px] text-[var(--color-text-muted)] truncate">{user?.email}</p>
                      </div>
                      <Link to="/profile" className="flex items-center gap-3 px-4 py-2 text-sm text-[var(--color-text-muted)] hover:bg-[var(--color-hover)] hover:text-[var(--color-primary)]">
                        <User size={16} /> My Profile
                      </Link>
                      <Link to="/settings" className="flex items-center gap-3 px-4 py-2 text-sm text-[var(--color-text-muted)] hover:bg-[var(--color-hover)]">
                        <Settings size={16} /> Settings
                      </Link>
                      <button 
                        onClick={logout}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors mt-2 border-t border-[var(--color-text-muted)]/5"
                      >
                        <LogOut size={16} /> Logout
                      </button>
                    </div>
                  )}
                </div>
              )}

              <ThemeToggleButton />

              {/* Mobile Menu Toggle */}
              <button 
                onClick={() => setMenuOpen(!menuOpen)} 
                className="md:hidden p-2 text-[var(--color-text)] hover:bg-[var(--color-hover)] rounded-xl transition-colors"
              >
                {menuOpen ? <X size={26} /> : <Menu size={26} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        {menuOpen && (
          <div className="md:hidden absolute top-16 left-0 w-full bg-[var(--color-bg)] border-b border-[var(--color-text-muted)]/10 p-6 space-y-4 animate-in slide-in-from-top duration-300 shadow-2xl">
            {/* Added Search to Mobile Menu */}
            <button 
              onClick={() => { setIsSearchOpen(true); setMenuOpen(false); }}
              className="w-full flex items-center gap-3 p-4 rounded-2xl bg-[var(--color-hover)] text-[var(--color-text)] font-bold text-lg"
            >
              <SearchIcon size={20} /> Search Anything...
            </button>

            <nav className="flex flex-col gap-4">
              {["Home", "Shop", "About", "Contact"].map((item) => (
                <Link 
                  key={item} 
                  to={item === "Home" ? "/" : `/${item.toLowerCase()}`} 
                  onClick={() => setMenuOpen(false)}
                  className="text-lg font-bold text-[var(--color-text)] active:text-[var(--color-primary)] px-4 py-2"
                >
                  {item}
                </Link>
              ))}
            </nav>
            {!isAuthenticated && (
               <Link
               to="/auth"
               onClick={() => setMenuOpen(false)}
               className="w-full flex items-center justify-center py-4 rounded-2xl bg-[var(--color-primary)] text-white font-bold"
             >
               Login / Register
             </Link>
            )}
          </div>
        )}
      </header>
    </>
  );
}

const IconBadge = ({ to, children, count }) => (
  <Link to={to} className="relative p-2 text-[var(--color-text-muted)] hover:text-[var(--color-primary)] hover:bg-[var(--color-hover)] rounded-full transition-all group">
    <span className="group-hover:scale-110 transition-transform block">
      {children}
    </span>
    {count > 0 && (
      <span className="absolute top-1 right-1 h-4 w-4 bg-[var(--color-primary)] rounded-full flex items-center justify-center text-[10px] font-bold text-white ring-2 ring-[var(--color-bg)]">
        {count}
      </span>
    )}
  </Link>
);

export default Header;