import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Facebook, Globe, ShieldCheck, ArrowUpRight } from 'lucide-react';

function Footer() {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[var(--color-bg)] border-t border-[var(--color-text-muted)]/10 pt-20 pb-10 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-16 mb-20">
          
          {/* Brand Block */}
          <div className="md:col-span-5 space-y-6">
            <Link 
              to="/" 
              onClick={scrollToTop} 
              className="text-3xl font-black tracking-tighter uppercase italic text-[var(--color-text)]"
            >
              NEPSEY<span className="text-[var(--color-primary)]">.</span>
            </Link>
            <p className="max-w-xs text-xs font-bold text-[var(--color-text-muted)] leading-relaxed uppercase tracking-[0.15em]">
              The bridge between Australian design and Nepalese street culture. 
              Delivering premium essentials globally since 2024.
            </p>
            <div className="flex gap-4">
              <SocialLink href="#" icon={<Instagram size={18} />} />
              <SocialLink href="#" icon={<Facebook size={18} />} />
            </div>
          </div>

          {/* Navigation Block */}
          <div className="md:col-span-3">
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] mb-8 text-[var(--color-text-muted)] opacity-50">Menu</h4>
            <ul className="space-y-4">
              {['Home', 'Shop', 'About', 'Contact'].map((item) => (
                <li key={item}>
                  <Link 
                    to={item === 'Home' ? '/' : `/${item.toLowerCase()}`}
                    onClick={scrollToTop}
                    className="group flex items-center gap-2 text-sm font-black uppercase italic tracking-wider text-[var(--color-text)] hover:text-[var(--color-primary)] transition-colors"
                  >
                    {item}
                    <ArrowUpRight size={14} className="opacity-0 group-hover:opacity-100 transition-all -translate-y-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Logistics / Trust Block */}
          <div className="md:col-span-4">
            <h4 className="text-[10px] font-black uppercase tracking-[0.3em] mb-8 text-[var(--color-text-muted)] opacity-50">Dispatch</h4>
            <div className="space-y-6">
              <TrustItem 
                icon={<ShieldCheck size={20} />} 
                title="Guaranteed Authentic" 
                desc="Direct from Sydney Hub" 
              />
              <TrustItem 
                icon={<Globe size={20} />} 
                title="Worldwide Logistics" 
                desc="Nepal Customs Pre-Cleared" 
              />
            </div>
          </div>

        </div>

        {/* Legal & Copyright */}
        <div className="pt-10 border-t border-[var(--color-text-muted)]/10 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-[9px] font-black text-[var(--color-text-muted)] uppercase tracking-[0.4em]">
            © {currentYear} NEPSEY CLOTHING CO.
          </p>
          <div className="flex gap-8">
            <Link to="/privacy" className="text-[9px] font-black text-[var(--color-text-muted)] hover:text-[var(--color-text)] uppercase tracking-[0.2em] transition-colors">Privacy</Link>
            <Link to="/terms" className="text-[9px] font-black text-[var(--color-text-muted)] hover:text-[var(--color-text)] uppercase tracking-[0.2em] transition-colors">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* Helper Components for cleaner code */
const SocialLink = ({ href, icon }) => (
  <a href={href} className="w-10 h-10 rounded-full bg-[var(--color-text-muted)]/5 flex items-center justify-center text-[var(--color-text)] hover:bg-[var(--color-text)] hover:text-[var(--color-bg)] transition-all">
    {icon}
  </a>
);

const TrustItem = ({ icon, title, desc }) => (
  <div className="flex gap-4 items-start">
    <div className="p-2 bg-[var(--color-text-muted)]/5 rounded-lg text-[var(--color-primary)]">
      {icon}
    </div>
    <div>
      <p className="text-xs font-black uppercase tracking-tight text-[var(--color-text)]">{title}</p>
      <p className="text-[10px] text-[var(--color-text-muted)] font-bold uppercase">{desc}</p>
    </div>
  </div>
);

export default Footer;